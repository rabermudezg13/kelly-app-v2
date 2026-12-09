import assert from 'node:assert/strict'
import test from 'node:test'
import { formatContact, readLayout } from './core.ts'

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
  const input = tsv([[10,22,[[55,'12345678']]], [55,12,headings], [77,13,values]])
  assert.deepEqual(parseContact(input), {
    bhNumber:'12345678', firstName:'Maia Rose', lastName:'Ruiz', phone:'+12025550148', email:'maia@example.test',
  })
})

test('uses profile ID and home phone when the preferred values are missing', () => {
  const input = tsv([[40,12,headings], [62,13,values.filter(([x]) => x < 430 || x >= 580)]])
  const result = parseContact(input)
  assert.equal(result.bhNumber, '23456789')
  assert.equal(result.phone, '2025550180')
  assert.equal(parseContact('').bhNumber, '')
})

test('creates plain text and an escaped table including the contact reason', () => {
  const result = formatContact(parseContact(''), 'Follow up <today>\nCall & confirm')
  assert.match(result.text, /Contact reason: Follow up <today>\nCall & confirm$/)
  assert.match(result.html, /<table.*Contact reason.*Follow up &lt;today&gt;<br>Call &amp; confirm.*<\/table>/)
})
