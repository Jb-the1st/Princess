// A classic engraved ornament: two fine swashes curling out from a small heart.
// The lines draw themselves in once the ornament is on screen.

const SWASH =
  'M182 32 C 160 32, 142 31, 126 28 C 106 24, 96 12, 80 16 C 66 20, 68 38, 82 37 C 94 36, 92 21, 77 20 C 56 19, 40 36, 14 31'

export default function Flourish({ className = '' }) {
  return (
    <svg className={`flourish ${className}`} viewBox="0 0 400 64" aria-hidden="true">
      <g className="flourish-lines">
        <path pathLength="1" d={SWASH} />
        <path pathLength="1" d={SWASH} transform="translate(400 0) scale(-1 1)" />
      </g>
      <circle className="flourish-dot" cx="10" cy="31" r="2.4" />
      <circle className="flourish-dot" cx="390" cy="31" r="2.4" />
      <path
        className="flourish-heart"
        d="M200 45 C 190 38, 184 32, 186 25.5 C 188 19.5, 196 19, 200 25 C 204 19, 212 19.5, 214 25.5 C 216 32, 210 38, 200 45 Z"
      />
    </svg>
  )
}
