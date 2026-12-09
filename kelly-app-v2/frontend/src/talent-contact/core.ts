export const fields = [
  ['bhNumber', 'BH Number'],
  ['fullName', 'Name'],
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
  const labels = ['id', 'ksn id', 'first name', 'last name', 'cell phone', 'mobile phone', 'mobile', 'home phone', 'personal email']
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
    word.height > firstHeader.height * 1.2).sort((a, b) => b.height - a.height)[0]
  const nameWords: Word[] = []
  if (headerId) {
    const line = words.filter(word => word.x >= headerId.x + headerId.width &&
      Math.abs(word.y + word.height / 2 - headerId.y - headerId.height / 2) < headerId.height * .45 &&
      word.height >= headerId.height * .6)
    for (const word of line) {
      const previous = nameWords[nameWords.length - 1] ?? headerId
      const gap = word.x - previous.x - previous.width
      if (gap > headerId.height * (nameWords.length ? 1 : 5)) break
      if (word.text === 'in' && nameWords.length >= 2) break
      if (!isNameWord(word.text)) {
        if (nameWords.length) break
        continue
      }
      nameWords.push(word)
    }
    // Bullhorn places single-letter social icons immediately after the name.
    while (nameWords.length > 2 && /^[A-Z]$/.test(nameWords[nameWords.length - 1].text)) nameWords.pop()
  }
  const mobileLabel = row.find(word => ['cell phone', 'mobile phone', 'mobile'].includes(word.label))?.label ?? 'cell phone'
  const contact: Contact = {
    bhNumber: headerId?.text || id,
    fullName: parseName(nameWords.map(word => word.text).join(' ')),
    phone: parsePhone(value(mobileLabel)),
    email: parseEmail(value('personal email')),
  }
  function bounds(column: Word[]) {
    if (!column.length) return undefined
    return {
      left: Math.min(...column.map(word => word.x)),
      top: Math.min(...column.map(word => word.y)),
      right: Math.max(...column.map(word => word.x + word.width)),
      bottom: Math.max(...column.map(word => word.y + word.height)),
    }
  }
  function fieldBounds(label: string) {
    const header = row.find(word => word.label === label)
    if (!header || row.length < 2) return undefined
    const next = row.find(word => word.x > header.x)
    const detected = bounds(columnWords(label))
    return {
      left: header.x - Math.ceil(header.height / 3),
      top: detected ? detected.top - Math.ceil(header.height / 3) : Math.floor(header.y + header.height * 1.3),
      right: next ? next.x - Math.ceil(header.height / 3) : undefined,
      bottom: detected ? detected.bottom + Math.ceil(header.height / 3) : Math.ceil(header.y + header.height * 3.8),
    }
  }
  return {
    contact,
    nameBounds: bounds(nameWords),
    emailBounds: fieldBounds('personal email'),
    emailTextBounds: bounds(columnWords('personal email')),
    mobileBounds: fieldBounds(mobileLabel),
  }
}

function isNameWord(word: string) {
  return /^\p{L}[\p{L}\p{M}.'’\p{Pd}]*$/u.test(word)
}

export function parseName(text: string) {
  const words = text.trim().split(/\s+/)
  return words.length >= 2 && words.every(isNameWord) ? words.join(' ') : ''
}

export function parsePhone(text: string) {
  const raw = text.replace(/[\s().\p{Pd}]/gu, '')
  return /^\+?\d{7,15}$/.test(raw) ? raw : ''
}

export function parseEmail(text: string) {
  return text.replace(/\s/g, '').match(/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i)?.[0] ?? ''
}

const miamiDateTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: true,
})

export function formatContact(contact: Contact, reason: string, copiedAt: Date) {
  const timestamp = `${miamiDateTime.format(copiedAt).replace(/\s+/g, ' ')} Miami time`
  const rows = [...fields.map(([field, label]) => [label, contact[field].trim()]), ['Reason', reason.trim()]]
  const escape = (value: string) => value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]!).replace(/\r?\n/g, '<br>')
  const cellStyle = 'padding:3px 8px;border:1px solid #d5ddd9;vertical-align:top;'
  const title = escape(contact.fullName.trim() || 'Talent Contact')
  const details = [rows[0], ...rows.slice(2)].map(([label, value]) => {
    const background = label === 'Reason' ? '#eaf5ef' : '#ffffff'
    return `<tr><th scope="row" align="left" bgcolor="#f1f4f2" style="${cellStyle}background-color:#f1f4f2;color:#29443a;">${label}</th><td bgcolor="${background}" style="${cellStyle}background-color:${background};color:#182722;overflow-wrap:anywhere;">${escape(value)}</td></tr>`
  }).join('')
  const header = `<tr><th colspan="2" align="left" bgcolor="#17604b" style="${cellStyle}background-color:#17604b;color:#ffffff;font-weight:bold;">${title}<br><span style="font-weight:normal;">${timestamp}</span></th></tr>`
  return {
    text: [timestamp, ...rows.map(([label, value]) => `${label}: ${value}`)].join('\n'),
    html: `<table cellpadding="3" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:12px;line-height:1.25"><tbody>${header}${details}</tbody></table>`,
  }
}
