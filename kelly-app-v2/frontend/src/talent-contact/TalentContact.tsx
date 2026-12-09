import { useCallback, useEffect, useRef, useState } from 'react'
import { fields, formatContact, type Contact } from './core'

const blankContact: Contact = {bhNumber: '', fullName: '', phone: '', email: ''}

export default function TalentContact() {
  const [contact, setContact] = useState(blankContact)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [manualCopyTime, setManualCopyTime] = useState<Date | null>(null)
  const request = useRef<AbortController>()

  const readImage = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/') || file.size > 15 * 1024 * 1024) {
      setStatus('Choose an image under 15 MB.')
      return
    }
    request.current?.abort()
    const job = new AbortController()
    request.current = job
    setContact(blankContact)
    setReason('')
    setManualCopyTime(null)
    setBusy(true)
    setStatus('Reading the screenshot…')
    try {
      const { recognizeContact } = await import('./recognize')
      const {contact, review} = await recognizeContact(file, job.signal)
      if (job.signal.aborted) return
      setContact(contact)
      if (review.length) {
        setStatus(`Review the ${review.join(' and ')} against the screenshot before copying. The readings differed.`)
      } else {
        setStatus(fields.every(([key]) => contact[key])
          ? 'Review the extracted information before copying.'
          : 'Some fields could not be read. Complete them below or paste a closer crop of the profile header.')
      }
    } catch {
      if (!job.signal.aborted) setStatus('This screenshot could not be read. Try a closer crop or enter the details below.')
    } finally {
      if (!job.signal.aborted) setBusy(false)
    }
  }, [])

  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const data = event.clipboardData
      const file = Array.from(data?.items ?? []).find(item => item.kind === 'file' && item.type.startsWith('image/'))?.getAsFile()
        ?? Array.from(data?.files ?? []).find(file => file.type.startsWith('image/'))
      if (!file) return
      event.preventDefault()
      void readImage(file)
    }
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('paste', onPaste)
      request.current?.abort()
    }
  }, [readImage])

  function clear() {
    request.current?.abort()
    setContact(blankContact)
    setReason('')
    setBusy(false)
    setStatus('')
    setManualCopyTime(null)
  }

  async function copy() {
    const copiedAt = new Date()
    const {text, html} = formatContact(contact, reason, copiedAt)
    try {
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([html], {type: 'text/html'}),
        'text/plain': new Blob([text], {type: 'text/plain'}),
      })])
      setManualCopyTime(null)
      setStatus('Copied. Paste into your Teams chat.')
    } catch {
      try {
        await navigator.clipboard.writeText(text)
        setManualCopyTime(null)
        setStatus('Copied as plain text. Paste into your Teams chat.')
      } catch {
        setManualCopyTime(copiedAt)
        setStatus('Clipboard access is unavailable. Select and copy the text below.')
      }
    }
  }

  return <div className="mx-auto max-w-3xl space-y-5 rounded-lg bg-white p-4 shadow-lg sm:p-6">
    <h2 className="text-xl font-semibold text-gray-900">Talent Contact</h2>
    <div className="rounded-lg border border-dashed border-emerald-500 bg-emerald-50 p-4">
      <p className="mb-2">Paste a screenshot of the talent profile header using Ctrl+V or ⌘V.</p>
      <label className="block text-sm font-medium">
        Or choose an image
        <input type="file" accept="image/*" className="mt-2 block w-full text-sm" onChange={event => {
          const file = event.currentTarget.files?.[0]
          if (file) void readImage(file)
          event.currentTarget.value = ''
        }} />
      </label>
    </div>
    <p role="status" aria-live="polite" className="text-sm text-gray-700">{status}</p>
    <table className="w-full table-fixed text-left text-sm" aria-label="Talent details">
      <tbody>{fields.map(([key, label]) => <tr key={key} className="border-b border-gray-200">
        <th scope="row" className="w-1/3 py-2 pr-2 font-medium"><label htmlFor={`talent-contact-${key}`}>{label}</label></th>
        <td className="py-2">
          <input id={`talent-contact-${key}`} type="text" disabled={busy}
            className="w-full rounded border border-gray-300 px-2 py-1"
            inputMode={key === 'phone' ? 'tel' : key === 'email' ? 'email' : key === 'bhNumber' ? 'numeric' : undefined}
            value={contact[key]} onChange={event => setContact({...contact, [key]: event.target.value})} />
        </td>
      </tr>)}</tbody>
    </table>
    <label className="block font-medium">Contact reason
      <textarea rows={3} className="mt-2 block w-full rounded border border-gray-300 p-2"
        value={reason} onChange={event => setReason(event.target.value)} />
    </label>
    <div className="flex flex-wrap gap-3">
      <button type="button" disabled={busy || !reason.trim() || !fields.some(([key]) => contact[key].trim())}
        className="rounded bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
        onClick={() => void copy()}>Copy for Teams</button>
      <button type="button" onClick={clear} className="rounded border border-gray-300 px-4 py-2">Clear</button>
    </div>
    {manualCopyTime && <label className="block font-medium">Text to copy
      <textarea readOnly rows={7} className="mt-2 block w-full rounded border p-2"
        value={formatContact(contact, reason, manualCopyTime).text} onFocus={event => event.target.select()} />
    </label>}
  </div>
}
