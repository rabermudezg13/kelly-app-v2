"""
Exclusion List API endpoints
For managing the exclusion list (PC/RR list)
"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import date, datetime
from math import isfinite
from numbers import Real
import pandas as pd
import io
from dateutil import parser
from openpyxl.utils.datetime import MAC_EPOCH, WINDOWS_EPOCH, from_excel

from app.database import get_db
from app.models.exclusion_list import ExclusionList
from app.models.user import User
from app.api.auth import get_current_admin, get_current_user

router = APIRouter()

class ExclusionListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    name: str
    code: Optional[str] = None
    dob: Optional[date] = None
    ssn: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime

class ExclusionListResponse(BaseModel):
    items: List[ExclusionListItem]
    total: int

class PCListSearchResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    found: bool
    matches: List[ExclusionListItem]

class PCListBulkSearchRequest(BaseModel):
    names: List[str]

class PCListBulkSearchItem(BaseModel):
    name: str
    found: bool
    matches: List[ExclusionListItem]

class PCListBulkSearchResult(BaseModel):
    results: List[PCListBulkSearchItem]

@router.get("/search", response_model=PCListSearchResult)
async def search_pc_list(
    first_name: str,
    last_name: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Search for a person by name in the PC list (exclusion list). Available to all authenticated users."""
    full_name = f"{first_name.strip()} {last_name.strip()}".upper()
    matches = db.query(ExclusionList).filter(
        ExclusionList.name == full_name
    ).all()
    return {"found": len(matches) > 0, "matches": matches}

@router.post("/search-bulk", response_model=PCListBulkSearchResult)
def search_pc_list_bulk(
    request: PCListBulkSearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Search up to 500 full names in the PC list with one database query."""
    normalized_names = list(dict.fromkeys(
        " ".join(name.strip().upper().split())
        for name in request.names
        if name and name.strip()
    ))
    if not normalized_names:
        raise HTTPException(status_code=400, detail="Provide at least one name")
    if len(normalized_names) > 500:
        raise HTTPException(status_code=400, detail="A maximum of 500 names can be checked at once")

    matches = db.query(ExclusionList).filter(
        func.upper(func.trim(ExclusionList.name)).in_(normalized_names)
    ).all()
    matches_by_name = {}
    for match in matches:
        key = " ".join(match.name.strip().upper().split())
        matches_by_name.setdefault(key, []).append(match)

    return {
        "results": [
            {
                "name": name,
                "found": name in matches_by_name,
                "matches": matches_by_name.get(name, []),
            }
            for name in normalized_names
        ]
    }

def parse_excel_dob(value: object, epoch: datetime) -> date | None:
    """Read a calendar date, a compact YYYYMMDD value, or an Excel day serial."""
    if pd.isna(value) or isinstance(value, bool):
        return None
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    try:
        if isinstance(value, str):
            value = value.strip()
            if value.isascii() and value.isdigit() and len(value) == 8:
                return datetime.strptime(value, "%Y%m%d").date()
            try:
                value = float(value)
            except ValueError:
                # A partial date must not inherit today's month, day, or year.
                first = parser.parse(value, default=datetime(2000, 1, 1)).date()
                second = parser.parse(value, default=datetime(2004, 2, 2)).date()
                return first if first == second else None
        if isinstance(value, Real) and isfinite(value) and value >= 1:
            # Pandas can turn eight-digit text into numbers, or integers into
            # floats when another row is blank. Both represent the same date.
            if 10_000_000 <= value <= 99_999_999 and int(value) == value:
                return datetime.strptime(str(int(value)), "%Y%m%d").date()
            if epoch == WINDOWS_EPOCH and 60 <= value < 61:
                return None  # Excel reserves this serial for the nonexistent February 29, 1900.
            converted = from_excel(float(value), epoch=epoch)
            return converted.date() if isinstance(converted, datetime) else None
    except (ValueError, OverflowError):
        return None
    return None


@router.post("/upload", status_code=status.HTTP_200_OK)
async def upload_exclusion_list(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """
    Upload Excel file with exclusion list
    Expected columns: name, Code, DOB, SSN
    """
    filename = (file.filename or '').lower()
    if not filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an Excel file (.xlsx or .xls)"
        )
    
    try:
        # Read Excel file
        contents = await file.read()
        with pd.ExcelFile(io.BytesIO(contents)) as workbook:
            if workbook.engine == 'xlrd':
                epoch = MAC_EPOCH if workbook.book.datemode == 1 else WINDOWS_EPOCH
            else:
                epoch = workbook.book.epoch
            df = workbook.parse()
        
        # Normalize column names (case-insensitive)
        df.columns = df.columns.str.strip().str.lower()
        
        # Check required columns
        required_columns = ['name']
        missing_columns = [col for col in required_columns if col not in df.columns]
        if missing_columns:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Missing required columns: {', '.join(missing_columns)}"
            )
        
        # Replace the existing list only if the new rows can be committed.
        db.query(ExclusionList).delete()
        
        # Process and insert rows
        added_count = 0
        errors = []
        
        for index, row in df.iterrows():
            try:
                # Get name (required)
                name = str(row.get('name', '')).strip()
                if not name or name == 'nan':
                    continue
                
                # Convert name to uppercase for storage (as specified)
                name_upper = name.upper()
                
                # Get optional fields
                code = str(row.get('code', '')).strip() if pd.notna(row.get('code')) else None
                code = code if code and code != 'nan' else None
                
                ssn = str(row.get('ssn', '')).strip() if pd.notna(row.get('ssn')) else None
                ssn = ssn if ssn and ssn != 'nan' else None
                
                dob = parse_excel_dob(row.get('dob'), epoch)

                # Create exclusion list item
                exclusion_item = ExclusionList(
                    name=name_upper,
                    code=code,
                    dob=dob,
                    ssn=ssn
                )
                db.add(exclusion_item)
                added_count += 1
                
            except Exception as e:
                errors.append(f"Row {index + 2}: {str(e)}")
        
        db.commit()
        
        return {
            "message": f"Exclusion list uploaded successfully",
            "added": added_count,
            "errors": errors if errors else None
        }
        
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing file: {str(e)}"
        )

@router.get("/list", response_model=ExclusionListResponse)
async def list_exclusion_items(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """List all exclusion list items (admin only)"""
    items = db.query(ExclusionList).offset(skip).limit(limit).all()
    total = db.query(ExclusionList).count()
    
    return {
        "items": items,
        "total": total
    }

@router.delete("/clear")
async def clear_exclusion_list(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Clear all exclusion list items (admin only)"""
    count = db.query(ExclusionList).delete()
    db.commit()
    
    return {
        "message": f"Exclusion list cleared. {count} items removed."
    }

