// Turns the flat manifest into the pages of a book:
//
//   front cover · endpaper · media pages (4 pieces each) and note pages · [endpaper] · back cover
//
// Pieces keep the manifest's order: 1–4 on the first page, 5–8 on the next, and so on.
// Every second or third page (pages 2, 4, 7, 9, 12, 14…) one space holds a "little
// reminder" card instead; the piece that would have sat there moves on to the next
// page, so nothing is left out.
// A note appears as its own page right after the page holding the piece it follows.
// Every page is a grid of four 9:16 spaces; three arrangements of it rotate so
// neighbouring pages differ, and the same manifest always gives the same book.

const LAYOUTS = ['four', 'four-b', 'four-c']
const CARD_STYLES = ['rose', 'sky', 'cream']
const CARD_SPOTS = [1, 2, 0, 3] // which space on the page the card takes, in turn
const CARD_TILTS = [1.6, -1.4, 2.1, -1.8, 1.1]

export function buildPages(items, notes, affirmations = [], perPage = 4) {
  const total = items.length
  const entries = items.map((item, i) => ({ item, index: i + 1, total }))

  const notesAfter = new Map()
  for (const note of notes) {
    const key = note.after ?? '__start'
    if (!notesAfter.has(key)) notesAfter.set(key, [])
    notesAfter.get(key).push(note)
  }

  const pages = [
    { kind: 'cover', key: 'cover', total },
    { kind: 'endpaper', key: 'endpaper-front', side: 'front' },
  ]
  let number = 0
  const pushNotes = (key) => {
    for (const note of notesAfter.get(key) ?? []) {
      pages.push({ kind: 'note', key: `note-${note.id}`, note, number: ++number })
    }
  }

  pushNotes('__start')
  let layoutTurn = 0
  let mediaPage = 0
  let nextCardPage = 2
  let cards = 0
  let i = 0
  while (i < entries.length) {
    mediaPage++
    const withCard = affirmations.length > 0 && mediaPage === nextCardPage && entries.length - i > 1
    const group = entries.slice(i, i + (withCard ? perPage - 1 : perPage))
    i += group.length

    const slots = group.map((entry) => ({ kind: 'media', key: entry.item.id, entry }))
    if (withCard) {
      const spot = Math.min(CARD_SPOTS[cards % CARD_SPOTS.length], slots.length)
      slots.splice(spot, 0, {
        kind: 'card',
        key: `card-${cards}`,
        text: affirmations[cards % affirmations.length],
        style: CARD_STYLES[cards % CARD_STYLES.length],
        tilt: CARD_TILTS[cards % CARD_TILTS.length],
      })
      nextCardPage += cards % 2 ? 3 : 2 // every 2nd, then 3rd, then 2nd page…
      cards++
    }

    const layout = slots.length === perPage ? LAYOUTS[layoutTurn++ % LAYOUTS.length] : `n${slots.length}`
    pages.push({ kind: 'media', key: `page-${group[0].item.id}`, slots, layout, number: ++number })
    for (const e of group) pushNotes(e.item.id)
  }

  // A closed book needs an even number of pages so the back cover sits on its own.
  if ((pages.length + 1) % 2) pages.push({ kind: 'endpaper', key: 'endpaper-back', side: 'back' })
  pages.push({ kind: 'back', key: 'back', total })
  return pages
}
