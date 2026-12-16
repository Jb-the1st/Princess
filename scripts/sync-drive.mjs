#!/usr/bin/env node
// Builds src/content/manifest.json from your Google Drive folder.
//
//   npm run sync                      list the folder with the Drive API (needs .env.local)
//   npm run sync -- --links links.txt use a text file of Drive share links instead (no API key)
//   add --shuffle to either           mix the order of the whole collection (same mix every run)
//
// Runs on your computer only. The API key is never bundled into the website.
// Existing entries keep their id, position and any layout, alt, src or poster you added.
// New files are added at the end, and files no longer in the folder are removed.

import { readFile, writeFile } from 'node:fs/promises'

const args = process.argv.slice(2)
const linksFile = args.includes('--links') ? args[args.indexOf('--links') + 1] : null
const shuffle = args.includes('--shuffle')
const MANIFEST = new URL('../src/content/manifest.json', import.meta.url)

try {
  process.loadEnvFile(new URL('../.env.local', import.meta.url))
} catch {
  // no .env.local; fine for --links
}

const pad = (n) => String(n).padStart(2, '0')
const gcd = (a, b) => (b ? gcd(b, a % b) : a)

function aspectOf(file) {
  const meta = file.videoMediaMetadata ?? file.imageMediaMetadata
  if (!meta?.width || !meta?.height) return null
  let { width: w, height: h } = meta
  if (meta.rotation === 1 || meta.rotation === 3) [w, h] = [h, w]
  const g = gcd(w, h)
  return `${w / g}:${h / g}`
}

async function listFolder() {
  const key = process.env.DRIVE_API_KEY
  const folder = process.env.DRIVE_FOLDER_ID
  if (!key || !folder) {
    console.error('Missing DRIVE_API_KEY or DRIVE_FOLDER_ID. Copy .env.example to .env.local and fill it in,')
    console.error('or run: npm run sync -- --links links.txt')
    process.exit(1)
  }
  const files = []
  let pageToken
  do {
    const url = new URL('https://www.googleapis.com/drive/v3/files')
    url.search = new URLSearchParams({
      q: `'${folder}' in parents and trashed = false`,
      fields:
        'nextPageToken,files(id,name,mimeType,imageMediaMetadata(width,height,rotation),videoMediaMetadata(width,height))',
      pageSize: '1000',
      orderBy: 'name',
      key,
      ...(pageToken ? { pageToken } : {}),
    })
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Drive API ${res.status}: ${await res.text()}`)
    const json = await res.json()
    files.push(...json.files)
    pageToken = json.nextPageToken
  } while (pageToken)
  return files
}

async function readLinks(path) {
  const text = await readFile(path, 'utf8')
  const seen = new Set()
  const files = []
  // Links can be one per line or comma-separated (as Drive's "Copy links" gives them).
  // Without the API the file type is unknown, so links on a line that also contains the
  // word "photo" are treated as photos; everything else is a video.
  for (const line of text.split('\n')) {
    const photo = /photo/i.test(line)
    for (const m of line.matchAll(/(?:\/d\/|[?&]id=)([\w-]{20,})/g)) {
      const id = m[1]
      if (seen.has(id)) continue
      seen.add(id)
      files.push({ id, mimeType: photo ? 'image/unknown' : 'video/unknown' })
    }
  }
  return files
}

function seededShuffle(list) {
  let seed = 54
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const files = linksFile ? await readLinks(linksFile) : await listFolder()
const byDriveId = new Map(files.map((f) => [f.id, f]))
const current = JSON.parse(await readFile(MANIFEST, 'utf8'))
const kept = current.items.filter((it) => it.driveId && !it.driveId.startsWith('demo-'))

let nv = 0
let np = 0
for (const it of kept) {
  const n = Number(it.id.slice(1)) || 0
  if (it.id.startsWith('v')) nv = Math.max(nv, n)
  if (it.id.startsWith('p')) np = Math.max(np, n)
}

const items = []
const removed = []
const noShape = []

for (const it of kept) {
  const file = byDriveId.get(it.driveId)
  if (!file) {
    removed.push(it.id)
    continue
  }
  if (!it.aspectLocked) it.aspect = aspectOf(file) ?? it.aspect
  items.push(it)
}

const known = new Set(kept.map((it) => it.driveId))
for (const file of files) {
  if (known.has(file.id)) continue
  const type = file.mimeType.startsWith('video/') ? 'video' : file.mimeType.startsWith('image/') ? 'photo' : null
  if (!type) continue
  const aspect = aspectOf(file)
  const id = type === 'video' ? `v${pad(++nv)}` : `p${pad(++np)}`
  if (!aspect) noShape.push(id)
  items.push({ id, type, driveId: file.id, aspect: aspect ?? (type === 'video' ? '9:16' : '4:5') })
}

const result = { version: 1, items: shuffle ? seededShuffle(items) : items }
await writeFile(MANIFEST, JSON.stringify(result, null, 2) + '\n')

const videos = items.filter((i) => i.type === 'video').length
console.log(`manifest.json: ${items.length} items (${videos} videos, ${items.length - videos} photos)`)
if (removed.length) console.log(`removed (no longer in Drive): ${removed.join(', ')}`)
if (noShape.length) {
  console.log(`no size information yet, so a default shape was used: ${noShape.join(', ')}`)
  console.log('Set "aspect" by hand for these (e.g. "9:16") and add "aspectLocked": true.')
}
