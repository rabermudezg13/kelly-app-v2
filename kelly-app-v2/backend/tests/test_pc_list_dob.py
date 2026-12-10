from datetime import date, datetime
from io import BytesIO

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from openpyxl import Workbook
from openpyxl.utils.datetime import MAC_EPOCH, WINDOWS_EPOCH, to_excel
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.auth import get_current_admin, get_current_user
from app.api.exclusion_list import router
from app.database import get_db
from app.models.exclusion_list import ExclusionList


@pytest.fixture
def pc_list():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    ExclusionList.__table__.create(engine)
    app = FastAPI()
    app.include_router(router, prefix="/pc-list")
    app.dependency_overrides[get_current_admin] = lambda: object()
    app.dependency_overrides[get_current_user] = lambda: object()
    with Session(engine) as session:
        app.dependency_overrides[get_db] = lambda: session
        with TestClient(app) as client:
            yield client, session
    engine.dispose()


def upload(client, rows, epoch=WINDOWS_EPOCH, headers=("Name", "DOB")):
    workbook = Workbook()
    workbook.epoch = epoch
    sheet = workbook.active
    sheet.append(headers)
    for row in rows:
        sheet.append(row)
    buffer = BytesIO()
    workbook.save(buffer)
    return client.post("/pc-list/upload", files={"file": ("fictional.xlsx", buffer.getvalue())})


@pytest.mark.parametrize("epoch", [WINDOWS_EPOCH, MAC_EPOCH])
def test_import_preserves_distinct_birth_dates_and_reports_missing_values(pc_list, epoch):
    client, _ = pc_list
    rows = [
        ("Avery Reed", to_excel(date(1985, 2, 18), epoch)),
        ("Taylor Moss", str(to_excel(date(1992, 9, 3), epoch))),
        ("Cameron Lake", datetime(2000, 2, 29, 12)),
        ("Robin Brook", "06/17/1988"),
        ("Jamie Stone", "19700101"),
        ("Casey Finch", "March 1991"),
        ("Parker Hall", "2/30/1990"),
        ("Skyler Birch", None),
        ("Drew Sands", 0),
    ]
    expected = ["1985-02-18", "1992-09-03", "2000-02-29", "1988-06-17", "1970-01-01",
                None, None, None, None]

    response = upload(client, rows, epoch)
    assert response.status_code == 200
    assert response.json()["added"] == len(rows)

    listing = client.get("/pc-list/list")
    assert listing.status_code == 200
    assert {item["name"]: item["dob"] for item in listing.json()["items"]} == {
        row[0].upper(): dob for row, dob in zip(rows, expected)
    }
    search = client.get("/pc-list/search", params={"first_name": "Avery", "last_name": "Reed"})
    assert search.json()["matches"][0]["dob"] == expected[0]
    bulk = client.post("/pc-list/search-bulk", json={"names": ["Avery Reed", "Taylor Moss"]})
    assert [item["matches"][0]["dob"] for item in bulk.json()["results"]] == expected[:2]


def test_invalid_workbook_and_failed_commit_keep_existing_list(pc_list, monkeypatch):
    client, db = pc_list
    db.add(ExclusionList(name="EXISTING TEST", dob=date(1982, 5, 22)))
    db.commit()

    assert upload(client, [("No name header",)], headers=("Bad header",)).status_code == 400
    with monkeypatch.context() as patch:
        def fail_commit():
            raise RuntimeError("simulated database failure")
        patch.setattr(db, "commit", fail_commit)
        assert upload(client, [("New Test", "12/31/1999")]).status_code == 500

    assert [(row.name, row.dob) for row in db.query(ExclusionList)] == [
        ("EXISTING TEST", date(1982, 5, 22))
    ]


@pytest.mark.parametrize("epoch", [WINDOWS_EPOCH, MAC_EPOCH])
def test_import_compact_dob_in_numeric_excel_column(pc_list, epoch):
    client, _ = pc_list
    rows = [
        ("Avery Reed", 19850218),
        ("Taylor Moss", 20000229),
        ("Cameron Lake", 19930229),
        ("Robin Brook", None),
        ("Jamie Stone", to_excel(date(1979, 8, 22), epoch)),
    ]
    response = upload(client, rows, epoch)
    assert response.status_code == 200
    assert response.json()["added"] == len(rows)
    query = client.post("/pc-list/search-bulk", json={"names": [name for name, _ in rows]})
    assert [item["matches"][0]["dob"] for item in query.json()["results"]] == [
        "1985-02-18", "2000-02-29", None, None, "1979-08-22",
    ]
