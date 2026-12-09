export const fields = [
  ['bhNumber', 'BH Number'],
  ['firstName', 'First Name'],
  ['lastName', 'Last Name'],
  ['phone', 'Phone'],
  ['email', 'Email'],
] as const

export type Contact = Record<typeof fields[number][0], string>

type Word = {x: number; y: number; width: number; height: number; text: string}

export function readLayout(tsv: string) {
  const words: Word[] = tsv.split(/\r?\n/).flatMap(line => {
    const [level, , , , , , left, top, width, height, , text] = line.split('\t')
    return level === '5' && text?.trim()
      ? [{x: Number(left), y: Number(top), width: Number(width), height: Number(height), text: text.trim()}]
      : []
  }).sort((a, b) => a.x - b.x)
  const labels = ['id', 'ksn id', 'first name', 'last name', 'preferred name', 'cell phone', 'home phone', 'personal email']
  const headers = words.flatMap(word => {
    const suffix = words.find(other => other.x >= word.x + word.width - 1 &&
      other.x - word.x - word.width < word.height && Math.abs(word.y - other.y) < word.height * .55)
    const first = word.text.toLowerCase()
    const phrase = `${first} ${suffix?.text.toLowerCase() ?? ''}`.replace('flrst name','first name').replace('personal emall','personal email')
    const label = labels.includes(phrase) ? phrase : first
    if (!labels.includes(label)) return []
    if (label === 'id' && words.some(other => other.text.toLowerCase() === 'ksn' &&
      word.x >= other.x + other.width - 1 && word.x - other.x - other.width < other.height &&
      Math.abs(word.y - other.y) < other.height * .55)) return []
    return [{...word, label}]
  })
  // Select the profile row by the field labels grouped along a common baseline.
  const row = headers.map(header => headers.filter(other => Math.abs(header.y - other.y) < header.height))
    .sort((a, b) => b.length - a.length)[0] ?? []
  const columnWords = (label: string) => {
    const header = row.find(header => header.label === label)
    if (!header || row.length < 2) return []
    const next = row.find(other => other.x > header.x)
    const column = words.filter(word => word.x >= header.x - header.height &&
      (!next || word.x < next.x - header.height) &&
      word.y >= header.y + header.height * .8 && word.y <= header.y + header.height * 4)
    const top = Math.min(...column.map(word => word.y))
    return column.filter(word => word.y < top + header.height)
  }
  const value = (label: string) => columnWords(label).map(word => word.text).join(' ')
  const id = value('id').match(/^\d{5,12}$/)?.[0] ?? ''
  const firstHeader = row[0]
  const headerId = firstHeader && words.filter(word => /^\d{5,12}$/.test(word.text) &&
    word.y + word.height <= firstHeader.y && firstHeader.y - word.y < firstHeader.height * 7 &&
    word.height > firstHeader.height * 1.2).sort((a, b) => b.height - a.height)[0]?.text
  const contact: Contact = {
    bhNumber: headerId || id,
    firstName: value('first name'),
    lastName: value('last name'),
    phone: parsePhone(value('cell phone')) || parsePhone(value('home phone')),
    email: parseEmail(value('personal email')),
  }
  function bounds(label: string) {
    const column = columnWords(label)
    if (!column.length) return undefined
    return {
      left: Math.min(...column.map(word => word.x)),
      top: Math.min(...column.map(word => word.y)),
      right: Math.max(...column.map(word => word.x + word.width)),
      bottom: Math.max(...column.map(word => word.y + word.height)),
    }
  }
  return {contact, emailBounds: bounds('personal email'), phoneBounds: bounds('home phone') ?? bounds('cell phone')}
}

export function parsePhone(text: string) {
  const raw = text.replace(/[\s().-]/g, '')
  return /^\+?\d{7,15}$/.test(raw) ? raw : ''
}

export function parseEmail(text: string) {
  return text.replace(/\s/g, '').match(/^[\w.%+-]+@[\w.-]+\.[a-z]{2,}$/i)?.[0] ?? ''
}

export function formatContact(contact: Contact, reason: string) {
  const rows = [...fields.map(([field, label]) => [label, contact[field].trim()]), ['Contact reason', reason.trim()]]
  const escape = (value: string) => value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]!).replace(/\r?\n/g, '<br>')
  return {
    text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
    html: `<table border="1" cellpadding="6"><tbody>${rows.map(([label, value]) =>
      `<tr><th scope="row">${label}</th><td>${escape(value)}</td></tr>`).join('')}</tbody></table>`,
  }
}
