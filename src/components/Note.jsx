import { memo, useEffect, useRef } from 'react'
import { watchReveal } from '../lib/reveal.js'
import { Heart } from './Heart.jsx'

// A written interlude. "light" is a letter on lined paper, taped down with a heart
// seal; "quiet" is a handwritten aside in blue ink, off to one side.
// Blank lines in the text start new paragraphs.
function Note({ note }) {
  const ref = useRef(null)
  useEffect(() => watchReveal(ref.current), [])

  const quiet = note.tone === 'quiet'
  const paragraphs = String(note.text).split(/\n\s*\n/)

  return (
    <section className={`note note-${quiet ? 'quiet' : 'light'}`}>
      <div ref={ref} className="note-body" data-reveal="text">
        {!quiet && <span className="tape tape-pink" aria-hidden="true" />}
        {paragraphs.map((p, i) => (
          <p key={i} className="note-text">
            {p}
          </p>
        ))}
        {!quiet && <Heart className="note-seal" />}
      </div>
    </section>
  )
}

export default memo(Note)
