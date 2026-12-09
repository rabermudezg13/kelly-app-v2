import { createWorker, OEM, PSM } from 'tesseract.js'
import { parseEmail, parseName, parsePhone, readLayout, type Contact } from './core'

export async function recognizeContact(file: File, signal: AbortSignal) {
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined
  const base = new URL('/capture-assets/', location.origin).href
  const task = new AbortController()
  const cancel = () => task.abort(signal.reason)
  signal.addEventListener('abort', cancel, {once: true})
  if (signal.aborted) cancel()
  const timer = setTimeout(() => task.abort(), 45_000)

  try {
    return await new Promise<Contact>((resolve, reject) => {
      const fail = () => reject(new Error('OCR stopped'))
      task.signal.addEventListener('abort', fail, {once: true})
      if (task.signal.aborted) { fail(); return }

      void (async () => {
        const image = await createImageBitmap(file)
        const source = document.createElement('canvas')
        try {
          const scale = Math.min(2, 2400 / image.width, Math.sqrt(3_000_000 / (image.width * image.height)))
          source.width = Math.max(1, Math.round(image.width * scale))
          source.height = Math.max(1, Math.round(image.height * scale))
          const context = source.getContext('2d')!
          context.fillStyle = 'white'
          context.fillRect(0, 0, source.width, source.height)
          context.drawImage(image, 0, 0, source.width, source.height)
        } finally { image.close() }
        const canvas = document.createElement('canvas')
        canvas.width = source.width
        canvas.height = source.height
        const context = canvas.getContext('2d')!
        context.filter = 'grayscale(1) contrast(1.6)'
        context.drawImage(source, 0, 0)
        task.signal.throwIfAborted()

        const created = await createWorker('eng', OEM.TESSERACT_ONLY, {
          workerPath: base + 'worker.min.js',
          corePath: base + 'core',
          langPath: base + 'legacy-lang',
          cacheMethod: 'none',
          workerBlobURL: false,
          errorHandler: reject,
        })
        if (task.signal.aborted) {
          await created.terminate()
          return
        }
        worker = created
        await worker.setParameters({tessedit_pageseg_mode: PSM.SPARSE_TEXT})
        const {data} = await worker.recognize(canvas, {}, {tsv: true, text: false})
        const {contact, nameBounds, emailBounds, phoneBounds} = readLayout(data.tsv ?? '')
        async function recognizeLine(
          {left, top, right, bottom}: NonNullable<typeof emailBounds>,
          whitelist = '',
        ) {
          const crop = document.createElement('canvas')
          crop.width = right - left + 24
          crop.height = bottom - top + 24
          const cropContext = crop.getContext('2d')!
          cropContext.fillStyle = 'white'
          cropContext.fillRect(0, 0, crop.width, crop.height)
          cropContext.drawImage(source, left - 2, top - 2, right - left + 4, bottom - top + 4,
            10, 10, right - left + 4, bottom - top + 4)
          await created.setParameters({
            tessedit_pageseg_mode: PSM.SINGLE_LINE,
            tessedit_char_whitelist: whitelist,
          })
          return (await created.recognize(crop)).data.text
        }
        if (nameBounds) {
          const name = await recognizeLine(nameBounds)
          contact.fullName = parseName(name) || contact.fullName
        }
        if (emailBounds) {
          const email = await recognizeLine(emailBounds, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@._%+-')
          contact.email = parseEmail(email) || contact.email
        }
        if (!contact.phone && phoneBounds) {
          contact.phone = parsePhone(await recognizeLine(phoneBounds, '+0123456789().-'))
        }
        resolve(contact)
      })().catch(reject)
    })
  } finally {
    clearTimeout(timer)
    task.abort()
    signal.removeEventListener('abort', cancel)
    await worker?.terminate()
  }
}
