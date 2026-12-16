import { memo } from 'react'

// Hand-drawn things around the book: flowers, hearts, stars and scribbles in the margins
// of the desk. They draw themselves in when the page opens, then keep moving gently.
// They sit behind the book and ignore the pointer, so they never get in the way.

const HEART =
  'M12 21.2s-7.6-4.7-9.7-9.4C.8 8.4 3 4.4 6.9 4.4c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.9 0 6.1 4 4.6 7.4-2.1 4.7-9.7 9.4-9.7 9.4z'

function Tulip({ className }) {
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 80 170" aria-hidden="true">
      <g className="sway">
        <path className="ink ink-green" pathLength="1" d="M40 168 C 37 132, 45 100, 40 64" />
        <path
          className="ink ink-green leaf"
          pathLength="1"
          d="M40 128 C 22 120, 13 104, 15 90 C 30 96, 38 110, 40 126"
        />
        <path
          className="ink ink-green leaf"
          pathLength="1"
          d="M41 110 C 58 104, 67 90, 65 77 C 52 83, 44 94, 41 108"
        />
        <path
          className="ink ink-pink bloom"
          pathLength="1"
          d="M25 36 C 22 56, 31 67, 40 67 C 49 67, 58 56, 55 36 L 47.5 47 L 40 30 L 32.5 47 Z"
        />
      </g>
    </svg>
  )
}

function Daisy({ className }) {
  const petals = Array.from({ length: 9 }, (_, i) => i * 40)
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 120 180" aria-hidden="true">
      <g className="sway sway-slow">
        <path className="ink ink-green" pathLength="1" d="M60 70 C 64 100, 54 130, 60 178" />
        <path className="ink ink-green leaf" pathLength="1" d="M59 132 C 44 126, 36 114, 38 104 C 50 108, 57 118, 59 130" />
        <g className="petals">
          {petals.map((deg) => (
            <ellipse
              key={deg}
              className="petal"
              cx="60"
              cy="34"
              rx="8.5"
              ry="20"
              transform={`rotate(${deg} 60 56)`}
            />
          ))}
        </g>
        <circle className="daisy-heart" cx="60" cy="56" r="10" />
      </g>
    </svg>
  )
}

function Rose({ className }) {
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 110 170" aria-hidden="true">
      <g className="sway sway-alt">
        <path className="ink ink-green" pathLength="1" d="M55 84 C 52 112, 60 136, 54 168" />
        <path className="ink ink-green leaf" pathLength="1" d="M56 126 C 72 118, 82 104, 80 92 C 66 98, 58 110, 56 124" />
        <path
          className="rose-cup"
          d="M22 50 C 18 72, 34 88, 55 87 C 76 88, 92 72, 88 50 C 78 60, 66 62, 55 58 C 44 62, 32 60, 22 50 Z"
        />
        <path
          className="ink ink-pink"
          pathLength="1"
          d="M56 44 c -6 0 -8 -6 -3 -9 c 7 -4 15 2 13 9 c -2 9 -15 12 -22 6 c -10 -7 -7 -22 4 -26 c 14 -5 29 3 29 18 c 0 17 -18 27 -34 21"
        />
        <path
          className="ink ink-pink"
          pathLength="1"
          d="M22 50 C 18 72, 34 88, 55 87 C 76 88, 92 72, 88 50"
        />
      </g>
    </svg>
  )
}

function Sprig({ className }) {
  const leaves = [
    [26, 44, -30],
    [44, 34, -28],
    [62, 26, -24],
    [80, 19, -20],
    [34, 30, 40],
    [53, 21, 42],
    [72, 13, 44],
  ]
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 130 64" aria-hidden="true">
      <g className="bob">
        <path className="ink ink-blue" pathLength="1" d="M4 58 C 40 46, 76 30, 124 8" />
        {leaves.map(([x, y, r], i) => (
          <ellipse key={i} className="sprig-leaf" cx={x} cy={y} rx="9" ry="4" transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </g>
    </svg>
  )
}

function Star({ className }) {
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      <path
        className="ink"
        pathLength="1"
        d="M20 3 L24.5 15 L37 15.5 L27 23.5 L30.5 36 L20 28.5 L9.5 36 L13 23.5 L3 15.5 L15.5 15 Z"
      />
    </svg>
  )
}

function Squiggle({ className }) {
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 120 24" aria-hidden="true">
      <path className="ink" pathLength="1" d="M4 14 q 10 -12 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 12 -2" />
    </svg>
  )
}

function HeartDoodle({ className }) {
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 26 26" aria-hidden="true">
      <path className="ink" pathLength="1" d={HEART} />
    </svg>
  )
}

function Swirl({ className }) {
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 60 60" aria-hidden="true">
      <path
        className="ink dotted"
        d="M30 30 c 4 0 5 -5 1 -7 c -6 -3 -12 3 -10 9 c 3 9 16 10 22 3 c 8 -9 2 -24 -10 -26 c -16 -3 -28 12 -24 26"
      />
    </svg>
  )
}

function Doodles() {
  return (
    <div className="doodles" aria-hidden="true">
      <Daisy className="d-daisy" />
      <Tulip className="d-tulip" />
      <Rose className="d-rose" />
      <Sprig className="d-sprig" />
      <Star className="d-star d-star-1" />
      <Star className="d-star d-star-2" />
      <Squiggle className="d-squiggle" />
      <HeartDoodle className="d-heart-1" />
      <HeartDoodle className="d-heart-2" />
      <Swirl className="d-swirl" />
      <span className="d-xo hand">xo</span>
      <span className="sparkle-dot d-sp-1" />
      <span className="sparkle-dot d-sp-2" />
      <span className="sparkle-dot d-sp-3" />
      {Array.from({ length: 7 }, (_, i) => (
        <svg key={i} className={`float-heart fh-${i}`} viewBox="0 0 24 24">
          <path d={HEART} />
        </svg>
      ))}
    </div>
  )
}

export default memo(Doodles)
