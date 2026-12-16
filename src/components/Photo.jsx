import { useState } from 'react'
import { driveSrcSet, driveThumb, isDemo } from '../lib/media.js'
import Placeholder from './Placeholder.jsx'

export default function Photo({ item, index, total, sizes, onShape }) {
  const [failed, setFailed] = useState(false)
  if (isDemo(item.driveId) || failed) return <Placeholder kind="photo" index={index} />

  return (
    <img
      src={driveThumb(item.driveId, 1600)}
      srcSet={driveSrcSet(item.driveId)}
      sizes={sizes}
      alt={item.alt ?? `Photograph, ${index} of ${total}`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={(e) => onShape?.(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
      onError={() => setFailed(true)}
    />
  )
}
