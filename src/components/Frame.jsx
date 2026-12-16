import { useCallback, useEffect, useRef, useState } from 'react'
import { useIsActive, watchActive } from '../lib/active.js'
import { watchReveal } from '../lib/reveal.js'
import { burst } from '../lib/hearts.js'
import { openViewer } from '../lib/viewer.js'
import { pad, ratio } from '../lib/media.js'
import { site } from '../site.config.js'
import { Heart } from './Heart.jsx'
import Photo from './Photo.jsx'
import Video from './Video.jsx'

// Each piece is a print: a cream mat, a slight tilt, sometimes a strip of tape and a
// handwritten number. Tapping it sends up hearts and opens it large in the viewer;
// while it's open, its print on the page straightens and lifts.
const TILTS = [-1.6, 1.2, -0.7, 1.8, -1.2, 0.6, -2, 1.4, -0.4, 1]

export default function Frame({ entry, delay = 0, sizes, className = '' }) {
  const { item, index, total } = entry
  const ref = useRef(null)
  const active = useIsActive(item.id)
  const fixed = site.aspect ? ratio(site.aspect) : null
  const listed = ratio(item.aspect)
  const [measured, setMeasured] = useState(null)

  // With site.aspect set, every piece is that shape. Otherwise the manifest's shape is a
  // first guess, corrected when the real still loads.
  const onShape = useCallback(
    (w, h) => {
      if (fixed || !w || !h) return
      const r = w / h
      setMeasured(Math.abs(r - listed) / listed > 0.04 ? r : null)
    },
    [fixed, listed],
  )

  useEffect(() => {
    const el = ref.current
    const stopActive = watchActive(el)
    const stopReveal = watchReveal(el)
    // Mouse presses on a print belong to the print, not to the page underneath: without
    // this, a click near a page corner would turn the page. Touches still pass through,
    // so swiping across a print turns the page on phones.
    const keep = (e) => e.stopPropagation()
    el.addEventListener('mousedown', keep)
    return () => {
      stopActive()
      stopReveal()
      el.removeEventListener('mousedown', keep)
    }
  }, [])

  const open = (x, y) => {
    burst(x, y, 9)
    openViewer(entry)
  }

  const tape = index % 3 === 2 ? null : index % 2 ? 'blue' : 'pink'
  const sparkle = index % 4 === 1
  const label = `${item.type === 'photo' ? 'Open photograph' : 'Play video'} ${index} of ${total}`

  return (
    <figure
      ref={ref}
      className={`frame ${className}`}
      data-media-id={item.id}
      data-active={active}
      style={{
        '--ar': fixed ?? measured ?? listed,
        '--delay': `${delay}ms`,
        '--tilt': `${TILTS[index % TILTS.length]}deg`,
      }}
    >
      {tape && <span className={`tape tape-${tape}`} aria-hidden="true" />}
      <div className="frame-clip">
        <div className="frame-media">
          {item.type === 'photo' ? (
            <Photo item={item} index={index} total={total} sizes={sizes} onShape={onShape} />
          ) : (
            <Video item={item} index={index} sizes={sizes} onShape={onShape} />
          )}
        </div>
        {/* Not a <button>: the page-turning engine ignores touches that start on buttons,
            and a swipe that starts on a print should still turn the page. */}
        <div
          className="open"
          role="button"
          tabIndex={0}
          aria-label={label}
          onClick={(e) => open(e.clientX, e.clientY)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              e.stopPropagation()
              const r = e.currentTarget.getBoundingClientRect()
              open(r.left + r.width / 2, r.top + r.height / 2)
            }
          }}
        />
      </div>
      <figcaption className="cap hand" aria-hidden="true">
        no. {pad(index)}
        <Heart className="cap-heart" />
      </figcaption>
      {sparkle && (
        <>
          <span className="sparkle s1" aria-hidden="true" />
          <span className="sparkle s2" aria-hidden="true" />
        </>
      )}
    </figure>
  )
}
