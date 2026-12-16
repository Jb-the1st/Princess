// A small filled heart, and a loose hand-drawn one that draws itself in.

export function Heart({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12 21.2s-7.6-4.7-9.7-9.4C.8 8.4 3 4.4 6.9 4.4c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.9 0 6.1 4 4.6 7.4-2.1 4.7-9.7 9.4-9.7 9.4z" />
    </svg>
  )
}

export function DrawnHeart({ className = '' }) {
  return (
    <svg className={`drawn ${className}`} viewBox="0 0 130 120" aria-hidden="true">
      <path
        pathLength="1"
        d="M64 104 C 30 82, 8 60, 14 36 C 19 15, 46 10, 61 34 C 70 12, 100 4, 112 26 C 124 50, 102 76, 66 101 C 74 110, 92 112, 106 104"
      />
    </svg>
  )
}
