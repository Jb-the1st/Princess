import { useEffect, useRef, useState } from 'react'
import { closeViewer, useViewer } from '../lib/viewer.js'
import { drivePreview, driveThumb, isDemo, pad, ratio } from '../lib/media.js'
import { site } from '../site.config.js'
import { Heart } from './Heart.jsx'
import Placeholder from './Placeholder.jsx'

// A tapped piece, lifted off the page and shown large as a single print in the middle
// of the screen. Videos play here, at a proper size; photos are shown in full.
// Close with the button, Escape, or a tap outside the print.
export default function Viewer() {
  const entry = useViewer()
  const closeRef = useRef(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!entry) return
    setLoaded(false)
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') closeViewer()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [entry])

  if (!entry) return null
  const { item, index, total } = entry
  const demo = isDemo(item.driveId)
  const label = `${item.type === 'photo' ? 'Photograph' : 'Video'} ${index} of ${total}`

  let media
  if (demo) {
    media = (
      <>
        <Placeholder kind={item.type} index={index} />
        {item.type === 'video' && <div className="drive-demo hand">drive player</div>}
      </>
    )
  } else if (item.type === 'photo') {
    media = <img src={driveThumb(item.driveId, 2000)} alt={item.alt ?? label} referrerPolicy="no-referrer" />
  } else if (item.src) {
    media = <video src={item.src} poster={item.poster} controls autoPlay playsInline aria-label={label} />
  } else {
    media = (
      <>
        <img src={driveThumb(item.driveId, 1200)} alt="" referrerPolicy="no-referrer" />
        {!loaded && <p className="viewer-loading hand">loading…</p>}
        <iframe
          className="drive-player"
          data-loaded={loaded}
          src={drivePreview(item.driveId)}
          title={label}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          onLoad={() => setLoaded(true)}
        />
      </>
    )
  }

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={label} onClick={closeViewer}>
      <figure
        className="viewer-print"
        style={{ '--ar': ratio(site.aspect ?? item.aspect) }}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="tape tape-pink" aria-hidden="true" />
        <div className="viewer-media">{media}</div>
        <figcaption className="viewer-cap hand">
          no. {pad(index)}
          <Heart className="viewer-heart" />
        </figcaption>
      </figure>
      <button ref={closeRef} type="button" className="viewer-close pill hand" onClick={closeViewer}>
        close
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6 L18 18 M18 6 L6 18" />
        </svg>
      </button>
    </div>
  )
}
