/** Browser-side community poster artwork using the desktop device preview model. */
import qrcode from 'qrcode-generator'
import { drawDesktopBadge, loadDesktopBadge } from './desktop-poster-badge.js'

const posterWidth = 1080
const posterHeight = 1440

/** Create the public URL used by the poster, QR code and copy action.
 * @param id - Published bot product ID, also used by the website community.
 * @returns The HTTPS URL for the play's public details.
 */
export function playShareUrl(id: number): string {
  return `https://www.sugarat.ai/playground/community.html?play=${id}`
}

/** Device imagery and localized text to embed in the portable PNG. */
export interface PlayShareArtwork {
  title: string
  summary: string
  hardware: string
  coverUrl: string | null
  fallbackCoverUrl?: string | null
  url: string
  communityLabel: string
  scanLabel: string
  coverNote: string
  coverUnavailable: string
}

const margin = 80
const textWidth = posterWidth - 2 * margin
const fonts = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'

function font(ctx: CanvasRenderingContext2D, size: number, weight = 400): void {
  ctx.font = `${weight} ${size}px ${fonts}`
}

function textLines(ctx: CanvasRenderingContext2D, text: string, width: number, limit: number): string[] {
  const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  const lines: string[] = []
  let line = ''
  for (const { segment } of segments.segment(text.trim().replace(/\s+/gu, ' '))) {
    if (ctx.measureText(line + segment).width <= width) {
      line += segment
      continue
    }
    if (lines.length === limit - 1) {
      const visible = Array.from(segments.segment(line), part => part.segment)
      while (ctx.measureText(visible.join('') + '…').width > width) visible.pop()
      return [...lines, visible.join('').trimEnd() + '…']
    }
    const space = line.lastIndexOf(' ')
    if (/^[a-z\d]+$/iu.test(segment) && space > 0 && space >= line.length * .65) {
      lines.push(line.slice(0, space))
      line = line.slice(space + 1) + segment
    } else {
      lines.push(line.trimEnd())
      line = segment.trimStart()
    }
  }
  return line ? [...lines, line] : lines
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
}

async function loadCover(url: string | null, signal: AbortSignal): Promise<HTMLImageElement | null> {
  if (url === null) return null
  const request = AbortSignal.any([signal, AbortSignal.timeout(5000)])
  let objectUrl: string | undefined
  try {
    // Card images may have cached an ordinary GET without the CORS response headers needed for export.
    const response = await fetch(url, { mode: 'cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: request })
    if (!response.ok) return null
    objectUrl = URL.createObjectURL(await response.blob())
    const image = new Image()
    image.src = objectUrl
    await image.decode()
    request.throwIfAborted()
    return image
  } catch (_coverError) {
    signal.throwIfAborted()
    return null
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  }
}

function drawQr(ctx: CanvasRenderingContext2D, url: string): void {
  const qr = qrcode(0, 'M')
  qr.addData(url)
  qr.make()
  const count = qr.getModuleCount()
  const pixels = Math.floor(172 / (count + 8))
  const side = (count + 8) * pixels
  const x = 976 - side, y = 1164 + Math.floor((207 - side) / 2)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(x, y, side, side)
  ctx.fillStyle = '#110d0b'
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) ctx.fillRect(x + (col + 4) * pixels, y + (row + 4) * pixels, pixels, pixels)
    }
  }
}

/** Render one print-quality poster using the current play's cover. Missing or inaccessible covers get a labelled screen.
 * @param artwork - Published play information, public URL and localized labels.
 * @param signal - Cancels cover loading and discards a superseded PNG.
 * @returns A 1080 × 1440 PNG or a rejected promise if generation cannot finish.
 */
export async function renderPlaySharePoster(artwork: PlayShareArtwork, signal: AbortSignal): Promise<Blob> {
  const [cover, shell] = await Promise.all([
    loadCover(artwork.coverUrl, signal).then(image => image ?? loadCover(artwork.fallbackCoverUrl ?? null, signal)),
    loadDesktopBadge(),
  ])
  signal.throwIfAborted()
  const canvas = document.createElement('canvas')
  canvas.width = posterWidth
  canvas.height = posterHeight
  const ctx = canvas.getContext('2d')
  if (ctx === null) throw new Error('Poster needs a 2D canvas')

  const glow = ctx.createRadialGradient(550, 676, 20, 550, 676, 840)
  glow.addColorStop(0, '#69401e')
  glow.addColorStop(1, '#17100f')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, posterWidth, posterHeight)

  ctx.strokeStyle = '#795439'
  ctx.lineWidth = 2
  ctx.fillStyle = '#795439'
  ctx.fillRect(margin, 154, textWidth, 2)
  for (const [rx, ry] of [[366, 300], [400, 329]] as const) {
    ellipse(ctx, 540, 774, rx, ry)
    ctx.stroke()
  }
  ctx.fillStyle = '#ffd081'
  for (const [x, y, arm] of [[203, 596, 15], [902, 536, 21], [884, 982, 10]] as const) {
    ctx.fillRect(x - arm, y - 4, arm * 2, 8)
    ctx.fillRect(x - 4, y - arm, 8, arm * 2)
  }

  ctx.textBaseline = 'top'
  ctx.fillStyle = '#fbf0e1'
  font(ctx, 54, 700)
  ctx.fillText('Sugarat', margin, 75)
  ctx.fillStyle = '#ffd081'
  ctx.textAlign = 'right'
  font(ctx, 33, 600)
  ctx.fillText(artwork.communityLabel, posterWidth - margin, 87, 380)
  ctx.textAlign = 'left'

  ctx.fillStyle = '#fbf0e1'
  font(ctx, 112, 700)
  const titleFits = ctx.measureText(artwork.title).width <= textWidth
  if (!titleFits) font(ctx, 74, 700)
  const title = textLines(ctx, artwork.title, textWidth, 2)
  title.forEach((line, index) => { ctx.fillText(line, margin, 207 + index * 81) })
  ctx.fillStyle = '#e5c8a7'
  font(ctx, 35)
  textLines(ctx, artwork.summary, textWidth, 2).forEach((line, index) => { ctx.fillText(line, margin, 374 + 43 * index) })

  drawDesktopBadge(ctx, shell, cover, artwork.coverUnavailable)
  font(ctx, 30, 500)
  ctx.fillText(artwork.hardware, margin, 1104, 470)
  font(ctx, 26)
  ctx.textAlign = 'right'
  ctx.fillText(cover ? artwork.coverNote : '', posterWidth - margin, 1108, 425)
  ctx.textAlign = 'left'

  ctx.fillStyle = '#fbf2e3'
  ctx.beginPath()
  ctx.roundRect(72, 1164, 936, 207, 31)
  ctx.fill()
  ctx.fillStyle = '#291b13'
  font(ctx, 46, 700)
  ctx.fillText(artwork.scanLabel, 107, 1199, 665)
  ctx.fillStyle = '#644930'
  font(ctx, 29)
  const address = new URL(artwork.url)
  ctx.fillText(address.origin, 109, 1261, 665)
  ctx.fillText(address.pathname + address.search, 109, 1300, 665)
  drawQr(ctx, artwork.url)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(result => { if (result) resolve(result); else reject(new Error('PNG encoding failed')) }, 'image/png')
  })
  signal.throwIfAborted()
  return blob
}
