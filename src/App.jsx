import { useCallback, useEffect, useRef, useState } from 'react'
import manifest from './content/manifest.json'
import notesFile from './content/notes.json'
import affirmations from './content/affirmations.json'
import { buildPages } from './lib/pages.js'
import { setPinOnly } from './lib/active.js'
import { burst } from './lib/hearts.js'
import { isViewerOpen } from './lib/viewer.js'
import Backdrop from './components/Backdrop.jsx'
import Doodles from './components/Doodles.jsx'
import Book from './components/Book.jsx'
import Chrome from './components/Chrome.jsx'
import Viewer from './components/Viewer.jsx'

// Draft notes show while developing (npm run dev) and are left out of the real site.
const showDrafts = import.meta.env.DEV || import.meta.env.VITE_SHOW_DRAFTS === 'true'

// Everything below is worked out once, when the page loads.
const items = manifest.items.filter((item) => !item.hidden)
const notes = notesFile.notes.filter((note) => note.text && (showDrafts || !note.draft))
const pages = buildPages(items, notes, affirmations.cards)

// In the book, a piece becomes "the one playing" only when it is opened.
setPinOnly(true)

export default function App() {
  const book = useRef(null)
  const [index, setIndex] = useState(0)
  const onPage = useCallback((i) => setIndex(i), [])

  // Keyboard and mouse wheel / trackpad turn one page per gesture.
  useEffect(() => {
    let lastWheel = 0
    const go = (dir) => {
      if (isViewerOpen() || !book.current || book.current.isBusy()) return
      if (dir > 0) book.current.next()
      else book.current.prev()
    }
    const onKey = (e) => {
      if (e.target.closest?.('button, [role="button"]') && (e.key === ' ' || e.key === 'Enter')) return
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault()
        go(1)
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        go(-1)
      }
    }
    const onWheel = (e) => {
      e.preventDefault()
      const now = performance.now()
      const fresh = now - lastWheel > 220 // a new gesture, not the tail of the last one
      lastWheel = now
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (fresh && Math.abs(d) > 4) go(Math.sign(d))
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', onWheel)
    }
  }, [])

  // Closing the book: a little shower of hearts.
  useEffect(() => {
    if (index !== pages.length - 1) return
    const t = setTimeout(() => burst(window.innerWidth / 2, window.innerHeight * 0.45, 18), 700)
    return () => clearTimeout(t)
  }, [index])

  return (
    <>
      <Backdrop />
      <Doodles />
      <Chrome
        index={index}
        count={pages.length}
        onPrev={() => book.current?.prev()}
        onNext={() => book.current?.next()}
      />
      <main className="stage">
        <Book ref={book} pages={pages} onPage={onPage} />
      </main>
      <Viewer />
    </>
  )
}
