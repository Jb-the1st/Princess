// Helpers for turning manifest entries into sizes and Google Drive URLs.

export function ratio(aspect) {
  if (typeof aspect === 'number' && aspect > 0) return aspect
  const [w, h] = String(aspect ?? '9:16').split(/[:/x]/).map(Number)
  return w > 0 && h > 0 ? w / h : 9 / 16
}

export const isPortrait = (item) => ratio(item.aspect) < 0.95
export const isLandscape = (item) => ratio(item.aspect) > 1.15

// Demo entries ("demo-07") render as plain toned frames so the layout can be judged
// before any real file IDs are added.
export const isDemo = (driveId) => !driveId || driveId.startsWith('demo-')

export const pad = (n) => String(n).padStart(2, '0')

// Drive serves a resized still for any file shared as "Anyone with the link".
// For videos this is a frame from the video, which doubles as the poster.
// This endpoint is widely used but not formally documented, so Photo/Poster fall back
// to a plain frame if it ever fails.
export const driveThumb = (id, w) =>
  `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w}`

const WIDTHS = [480, 800, 1200, 1600, 2400]
export const driveSrcSet = (id) => WIDTHS.map((w) => `${driveThumb(id, w)} ${w}w`).join(', ')

export const drivePreview = (id) =>
  `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`
