import assert from 'node:assert/strict'
import test from 'node:test'
import { formatContact, parseEmail, parsePhone, readLayout } from './core.ts'

const parseContact = input => readLayout(input).contact

function tsv(rows) {
  return rows.flatMap(([y, height, words]) => words.map(([x, text]) =>
    [5, 1, 1, 1, 1, 1, x, y, text.length * 7, height, 95, text].join('\t'),
  )).join('\n')
}

const headings = [[0,'ID'], [90,'KSN'], [116,'ID'], [180,'First'], [219,'Name'],
  [290,'Last'], [322,'Name'], [430,'Cell'], [463,'Phone'], [580,'Home'], [613,'Phone'],
  [730,'Personal'], [791,'Email']]
const values = [[0,'23456789'], [90,'87654321'], [180,'Maia'], [218,'Rose'], [290,'Ruiz'],
  [430,'+1'], [452,'(202)'], [490,'555-0148'], [580,'2025550180'], [730,'maia@example.test']]

test('matches headings by position and prefers the large BH number and cell phone', () => {
  const input = tsv([[10,22,[[55,'12345678'],[132,'Jillian'],[184,'Ibarra'],[237,'G'],[258,'in']]], [55,12,headings], [77,13,values]])
  assert.deepEqual(parseContact(input), {
    bhNumber:'12345678', fullName:'Jillian Ibarra', phone:'+12025550148', email:'maia@example.test',
  })
})

test('keeps compound names from the large header together', () => {
  const input = tsv([[10,22,[[55,'12345678'],[130,'Ana'],[160,'María'],[205,'de'],[228,'la'],[251,'Cruz']]],
    [55,12,headings], [77,13,values]])
  assert.equal(parseContact(input).fullName, 'Ana María de la Cruz')
})

test('uses profile ID and leaves phone blank when the mobile number is missing', () => {
  const input = tsv([[40,12,headings], [62,13,values.filter(([x]) => x < 430 || x >= 580)]])
  const result = parseContact(input)
  assert.equal(result.bhNumber, '23456789')
  assert.equal(result.fullName, '')
  assert.equal(result.phone, '')
  assert.equal(parseContact('').bhNumber, '')
})

test('creates plain text and an escaped table including the contact reason', () => {
  const result = formatContact({...parseContact(''), fullName: 'Avery & Reed'}, 'Follow up <today>\nCall & confirm', new Date('2026-12-10T01:45:00Z'))
  assert.match(result.text, /Reason: Follow up <today>\nCall & confirm$/)
  assert.equal(result.html.match(/<tr>/g).length, 5)
  assert.match(result.html, /<th colspan="2"[^>]*bgcolor="#17604b"[^>]*>Avery &amp; Reed<br>.*12\/09\/2026, 08:45 PM Miami time<\/span><\/th>/)
  assert.match(result.html, />Reason<\/th><td bgcolor="#eaf5ef"/)
  assert.match(result.html, /<table cellpadding="3".*Reason.*Follow up &lt;today&gt;<br>Call &amp; confirm.*<\/table>/)
})

test('keeps separate crop bounds when a highlighted cell is absent from the OCR words', () => {
  const result = readLayout(tsv([[40,12,headings], [62,13,values.filter(([x]) => x < 430 || x >= 580)]]))
  assert.equal(result.contact.phone, '')
  assert.ok(result.mobileBounds.right < 580)
  assert.ok(result.mobileBounds.top < 62 && result.mobileBounds.bottom > 75)
})

test('preserves phone prefixes and valid email punctuation in both clipboard formats', () => {
  const phone = parsePhone('+1 (202) 555–0148')
  const email = parseEmail("j.o'neill+pc@EXAMPLE.test")
  assert.equal(phone, '+12025550148')
  assert.equal(email, "j.o'neill+pc@EXAMPLE.test")
  const result = formatContact({...parseContact(''), phone, email}, 'Test', new Date('2026-07-01T13:05:00Z'))
  assert.match(result.text, /Phone: \+12025550148\nEmail: j\.o'neill\+pc@EXAMPLE\.test/)
  assert.ok(result.html.includes('>+12025550148</td>'))
  assert.ok(result.html.includes('>j.o&#39;neill+pc@EXAMPLE.test</td>'))
})

test('reads columns labeled Mobile Phone as the mobile number', () => {
  const mobile = headings.map(([x, text]) => x === 430 ? [x, 'Mobile'] : x === 463 ? [478, text] : [x, text])
  assert.equal(parseContact(tsv([[40,12,mobile], [62,13,values]])).phone, '+12025550148')
})

test('copies the Miami date and 12-hour time in both formats across DST', () => {
  for (const [utc, expected] of [
    ['2026-07-01T04:05:00Z', '07/01/2026, 12:05 AM Miami time'],
    ['2026-07-01T13:05:00Z', '07/01/2026, 09:05 AM Miami time'],
    ['2026-12-10T01:45:00Z', '12/09/2026, 08:45 PM Miami time'],
  ]) {
    const {text, html} = formatContact(parseContact(''), 'Test', new Date(utc))
    assert.equal(text.split('\n')[0], expected)
    assert.ok(html.includes(expected))
    assert.equal(html.match(/<tr>/g).length, 5)
  }
})
