import { pad } from '../lib/media.js'

// Shown for demo entries, or if Drive refuses a still. A soft pastel frame, never a
// fake image.
const TONES = ['#f6cdd6', '#cfe0f3', '#f9dcc6', '#ead3ea', '#d5e6f2', '#f3c3cf', '#dde8f7']

export default function Placeholder({ kind, index }) {
  return (
    <div className="ph" style={{ '--tone': TONES[index % TONES.length] }} aria-hidden="true">
      <span className="ph-label hand">
        {kind} {pad(index)}
      </span>
    </div>
  )
}
