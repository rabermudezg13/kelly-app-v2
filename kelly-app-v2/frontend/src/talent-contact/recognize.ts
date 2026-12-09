import { createWorker, OEM, PSM } from 'tesseract.js'
import { parseEmail, parseName, parsePhone, readLayout, type Contact } from './core'

function normalizeBlueSelection(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const {width, height} = canvas
  const pixels = ctx.getImageData(0, 0, width, height)
  const blue = (i: number) => pixels.data[i + 2] > pixels.data[i] + 35 &&
    pixels.data[i + 1] > pixels.data[i] + 12
  let left = 0, right = 0, band = 0
  for (let y = 0; y < height; y++) {
    let start = 0
    for (let x = 0; x <= width; x++) {
      if (x < width && blue((y * width + x) * 4)) continue
      if (x - start > right - left) {
        left = start
        right = x
        band = y
      }
      start = x + 1
    }
  }
  // The selection bar has a continuous blue span far wider than a single glyph.
  if (right - left < Math.max(height, 36)) return canvas
  function inside(y: number) {
    let colored = 0
    for (let x = left; x < right; x++) {
      if (blue((y * width + x) * 4)) colored++
    }
    return colored > (right - left) * .4
  }
  let top = band, bottom = band + 1
  while (top > 0 && inside(top - 1)) top--
  while (bottom < height && inside(bottom)) bottom++
  if (bottom - top < 8) return canvas
  const clean = document.createElement('canvas')
  clean.width = right - left + 20
  clean.height = bottom - top + 20
  const cleanCtx = clean.getContext('2d')!
  cleanCtx.fillStyle = 'white'
  cleanCtx.fillRect(0, 0, clean.width, clean.height)
  const selection = ctx.getImageData(left, top, right - left, bottom - top)
  for (let i = 0; i < selection.data.length; i += 4) {
    const light = Math.min(selection.data[i], selection.data[i + 1], selection.data[i + 2])
    selection.data[i] = selection.data[i + 1] = selection.data[i + 2] = light > 170 ? 0 : 255
  }
  cleanCtx.putImageData(selection, 10, 10)
  return clean
}

export async function recognizeContact(file: File, signal: AbortSignal) {
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined
  const base = new URL('/capture-assets/', location.origin).href
  const task = new AbortController()
  const cancel = () => task.abort(signal.reason)
  signal.addEventListener('abort', cancel, {once: true})
  if (signal.aborted) cancel()
  const timer = setTimeout(() => task.abort(), 45_000)

  try {
    return await new Promise<{contact: Contact; review: string[]}>((resolve, reject) => {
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
        const {contact, nameBounds, emailBounds, emailTextBounds, mobileBounds} = readLayout(data.tsv ?? '')
        async function recognizeLine(
          {left, top, right, bottom}: NonNullable<typeof emailBounds>,
          whitelist = '',
          scale = 1,
          normalizeSelection = false,
        ) {
          const x = Math.max(0, left - 2)
          const y = Math.max(0, top - 2)
          const width = Math.min(source.width, (right ?? source.width) + 2) - x
          const height = Math.min(source.height, bottom + 2) - y
          if (width <= 0 || height <= 0) return {text: '', confidence: 0}
          const crop = document.createElement('canvas')
          crop.width = Math.ceil(width * scale) + 20
          crop.height = Math.ceil(height * scale) + 20
          const cropContext = crop.getContext('2d')!
          cropContext.fillStyle = 'white'
          cropContext.fillRect(0, 0, crop.width, crop.height)
          cropContext.drawImage(source, x, y, width, height, 10, 10, width * scale, height * scale)
          await created.setParameters({
            tessedit_pageseg_mode: PSM.SINGLE_LINE,
            tessedit_char_whitelist: whitelist,
          })
          const input = normalizeSelection ? normalizeBlueSelection(crop) : crop
          const {text, confidence} = (await created.recognize(input)).data
          return {text, confidence}
        }
        if (nameBounds) {
          const name = await recognizeLine(nameBounds)
          contact.fullName = parseName(name.text) || contact.fullName
        }
        const review: string[] = []
        if (emailBounds) {
          const emailChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@._%+'-"
          const close = emailTextBounds ? await recognizeLine(emailTextBounds, emailChars) : undefined
          const wide = await recognizeLine(emailBounds, emailChars, 1.5)
          const closeEmail = parseEmail(close?.text ?? '')
          const wideEmail = parseEmail(wide.text)
          const focused = closeEmail && (!wideEmail || (close?.confidence ?? 0) >= wide.confidence)
            ? closeEmail : wideEmail
          const validEmails = new Set([contact.email, closeEmail, wideEmail].filter(Boolean))
          if (validEmails.size > 1) review.push('email')
          contact.email = focused || contact.email
        }
        if (mobileBounds) {
          const mobile = parsePhone((await recognizeLine(mobileBounds, '+0123456789().-', 1, true)).text)
          if (mobile && contact.phone && mobile !== contact.phone) review.push('phone')
          contact.phone = mobile || contact.phone
        }
        resolve({contact, review})
      })().catch(reject)
    })
  } finally {
    clearTimeout(timer)
    task.abort()
    signal.removeEventListener('abort', cancel)
    await worker?.terminate()
  }
}
