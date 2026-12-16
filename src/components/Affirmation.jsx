import { useEffect, useRef } from 'react'
import { watchReveal } from '../lib/reveal.js'
import { burst } from '../lib/hearts.js'
import affirmations from '../content/affirmations.json'
import { Heart } from './Heart.jsx'

// A "little reminder" card that takes one space in the grid on some pages: rose paper,
// sky-blue lined paper, or a cream card with a fine border. Taped and tilted like the
// prints; a tap sends up hearts.
export default function Affirmation({ card, delay = 0 }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const stop = watchReveal(el)
    // As with the prints, a mouse press here mustn't start turning the page.
    const keep = (e) => e.stopPropagation()
    el.addEventListener('mousedown', keep)
    return () => {
      stop()
      el.removeEventListener('mousedown', keep)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={`affirm affirm-${card.style}`}
      style={{ '--tilt': `${card.tilt}deg`, '--delay': `${delay}ms` }}
      onClick={(e) => burst(e.clientX, e.clientY, 8)}
    >
      <span className={`tape tape-${card.style === 'sky' ? 'pink' : 'blue'}`} aria-hidden="true" />
      {affirmations.label && <p className="affirm-label hand">{affirmations.label}</p>}
      <p className="affirm-text">{card.text}</p>
      <Heart className="affirm-heart" />
    </div>
  )
}
