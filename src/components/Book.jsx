import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js'
import { release } from '../lib/active.js'
import Page from './Page.jsx'

// The book. Page turning (the paper curl, shadows, dragging a corner, swiping) is done
// by StPageFlip. It needs to own and move the page elements, so React does not render
// them directly: the pages are plain divs handed to StPageFlip, and React fills each
// one through a portal. That keeps React and the library out of each other's way.

const PAGE_W = 500
const RATIO = 0.62 // page shape: narrow enough that four 9:16 prints fill it

// On touch screens the library's own touch handling blocks taps (it cancels every touch
// so the browser never produces a click), so there we turn it off and handle touches
// ourselves: a tap opens a print, a quick sideways swipe turns the page.
const TOUCH =
  typeof window !== 'undefined' &&
  (navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches)

// Size the book to the window: an open book (two pages) on anything 760px wide or more,
// otherwise a single page, made taller on phones so it fills the screen. The book always
// fits the space it's given, however short the window (laptops with display scaling
// turned up have surprisingly little height).
function measure() {
  const w = Math.min(window.innerWidth * 0.94, window.innerWidth - 24)
  const h = Math.max(240, window.innerHeight - (window.innerWidth < 600 ? 118 : 150))
  if (window.innerWidth >= 760) {
    return { mode: 'spread', ratio: RATIO, width: Math.floor(Math.min(w, h * RATIO * 2)) }
  }
  const ratio = Math.round(Math.min(RATIO, Math.max(0.56, w / h)) * 100) / 100
  return { mode: 'single', ratio, width: Math.floor(Math.min(w, h * ratio)) }
}

const Book = forwardRef(function Book({ pages, onPage }, ref) {
  const hostRef = useRef(null)
  const flipRef = useRef(null)
  const currentRef = useRef(0)
  const [nodes, setNodes] = useState([])
  const [size, setSize] = useState(() => measure())
  const [index, setIndex] = useState(0)
  const { mode, ratio, width } = size

  // Turning from the buttons, keys or wheel. The library checks every turn against its
  // "only from the corners" rule (which stops taps on prints from turning the page), and
  // on a single-page layout it wrongly rejects its own "previous page" turn. So that rule
  // is lifted for the instant of a deliberate turn.
  const turn = (dir) => {
    const flip = flipRef.current
    if (!flip) return
    const settings = flip.getSettings()
    settings.disableFlipByClick = false
    try {
      if (dir > 0) flip.flipNext('bottom')
      else flip.flipPrev('bottom')
    } finally {
      settings.disableFlipByClick = true
    }
  }

  useImperativeHandle(ref, () => ({
    next: () => turn(1),
    prev: () => turn(-1),
    isBusy: () => (flipRef.current ? flipRef.current.getState() === 'flipping' : true),
  }))

  useEffect(() => {
    const onResize = () => setSize(measure())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useLayoutEffect(() => {
    flipRef.current?.update()
  }, [width])

  // Touch screens: a quick sideways swipe anywhere on the book turns the page.
  useEffect(() => {
    if (!TOUCH) return
    const host = hostRef.current
    let start = null
    const onStart = (e) => {
      const t = e.changedTouches[0]
      start = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, time: Date.now() } : null
    }
    const onEnd = (e) => {
      if (!start) return
      const t = e.changedTouches[0]
      const dx = t.clientX - start.x
      const dy = t.clientY - start.y
      const quick = Date.now() - start.time < 700
      start = null
      if (!quick || Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx) * 0.7) return
      if (flipRef.current?.getState() === 'flipping') return
      turn(dx < 0 ? 1 : -1)
    }
    host.addEventListener('touchstart', onStart, { passive: true })
    host.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      host.removeEventListener('touchstart', onStart)
      host.removeEventListener('touchend', onEnd)
    }
  }, [])

  useEffect(() => {
    const host = hostRef.current
    const book = document.createElement('div')
    host.appendChild(book)

    const els = pages.map((p) => {
      const el = document.createElement('div')
      el.className = `page page-${p.kind}`
      if (p.kind === 'cover' || p.kind === 'back') el.dataset.density = 'hard'
      book.appendChild(el)
      return el
    })

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const flip = new PageFlip(book, {
      width: PAGE_W,
      height: Math.round(PAGE_W / ratio),
      startPage: currentRef.current,
      size: 'stretch',
      // The library picks one page or two by comparing the book's width with minWidth.
      // We have already decided (see measure), so these values just force that choice.
      minWidth: mode === 'single' ? 100000 : 1,
      maxWidth: 1200,
      minHeight: 1,
      maxHeight: 1700,
      showCover: true,
      usePortrait: true,
      drawShadow: true,
      maxShadowOpacity: 0.45,
      flippingTime: calm ? 350 : 1100,
      mobileScrollSupport: false,
      disableFlipByClick: true, // taps on the page are for the media; corners still turn
      clickEventForward: true,
      showPageCorners: true,
      swipeDistance: 30,
      useMouseEvents: !TOUCH, // mouse: drag corners; touch: our own swipe below
      autoSize: true,
    })
    flip.loadFromHTML(els)
    // The library also sets minWidth as a CSS minimum on the book, which would push it
    // out of its space; the book's width is ours to set.
    book.style.minWidth = '0'
    book.style.minHeight = '0'
    const turned = (i) => {
      currentRef.current = i
      setIndex(i)
      onPage(i)
    }
    flip.on('flip', (e) => turned(e.data))
    flip.on('changeState', (e) => {
      // A page starting to turn stops whatever was playing (just hovering a corner doesn't).
      if (e.data === 'flipping' || e.data === 'user_fold') release()
    })
    flip.on('changeOrientation', () => turned(flip.getCurrentPageIndex()))
    flipRef.current = flip
    setNodes(els)

    return () => {
      release()
      flipRef.current = null
      flip.destroy()
      host.replaceChildren()
      setNodes([])
    }
    // A different shape of book (open book vs single page) is built afresh, on the same page.
  }, [pages, onPage, mode, ratio])

  // A closed book shows only one cover, which sits on one half of the open-book area:
  // slide it to the centre while closed, and back as it opens.
  const shift = mode === 'spread' ? (index === 0 ? -0.25 : index >= pages.length - 1 ? 0.25 : 0) : 0

  return (
    <div ref={hostRef} className="book-host" style={{ width, translate: `${shift * width}px 0` }}>
      {nodes.map((el, i) => createPortal(<Page page={pages[i]} />, el, pages[i].key))}
    </div>
  )
})

export default Book