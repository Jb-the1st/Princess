import { useState } from 'react'
import { driveSrcSet, driveThumb, isDemo } from '../lib/media.js'
import Placeholder from './Placeholder.jsx'

// On the page a video is a still frame with a play label; it plays in the viewer when
// tapped. For self-hosted videos with no Drive copy, the poster is used if there is one.
export default function Video({ item, index, sizes, onShape }) {
  const [failed, setFailed] = useState(false)
  const still = item.driveId && !isDemo(item.driveId) ? driveThumb(item.driveId, 1200) : item.poster

  return (
    <>
      {!still || failed ? (
        <Placeholder kind="video" index={index} />
      ) : (
        <img
          src={still}
          srcSet={item.driveId && !isDemo(item.driveId) ? driveSrcSet(item.driveId) : undefined}
          sizes={sizes}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={(e) => onShape?.(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
          onError={() => setFailed(true)}
        />
      )}
      <span className="play" aria-hidden="true">
        <span className="play-pill hand">
          <svg viewBox="0 0 24 24">
            <path d="M8 5.2v13.6L19.2 12z" />
          </svg>
          play
        </span>
      </span>
    </>
  )
}
