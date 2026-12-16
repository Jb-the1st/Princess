// Soft light behind everything: three slow pools of pink, blue and peach drifting on
// cream, with a fine paper grain on top. Fixed, so it costs nothing while scrolling.
export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <span className="blob b1" />
      <span className="blob b2" />
      <span className="blob b3" />
      <span className="grain" />
    </div>
  )
}
