import { site } from '../site.config.js'
import { Heart } from './Heart.jsx'

// The fixed interface around the book: a pink-to-blue thread along the top showing how
// far through you are, the title inside the book, page controls with a counter whose
// heart beats on every turn.
export default function Chrome({ index, count, onPrev, onNext }) {
  const atCover = index === 0
  const atEnd = index >= count - 1
  const label = atCover ? 'open me' : atEnd ? 'the end' : `page ${index + 1} of ${count}`

  return (
    <>
      <div className="progress" style={{ '--p': count > 1 ? index / (count - 1) : 0 }} aria-hidden="true" />
      <p className="chrome chrome-title pill" data-show={!atCover && !atEnd} aria-hidden={atCover || atEnd}>
        {site.title}
      </p>
      <nav className="chrome chrome-nav pill" data-cover={atCover} aria-label="Turn pages">
        <button type="button" className="nav-btn" onClick={onPrev} disabled={atCover} aria-label="Previous page">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5 L8 12 L15 19" />
          </svg>
        </button>
        <span className="nav-count hand" aria-live="polite">
          <Heart key={index} className="count-heart" />
          {label}
        </span>
        <button type="button" className="nav-btn nav-next" onClick={onNext} disabled={atEnd} aria-label="Next page">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5 L16 12 L9 19" />
          </svg>
        </button>
      </nav>
    </>
  )
}
