// A little burst of hearts from a point on screen. Plain DOM, no React: each heart is a
// short CSS animation that removes itself when it finishes.

const COLORS = ['#e0738f', '#f2a7bb', '#5f8fc9', '#a8c8ea', '#f4b98f', '#c98bb9']
const SHAPE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.2s-7.6-4.7-9.7-9.4C.8 8.4 3 4.4 6.9 4.4c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.9 0 6.1 4 4.6 7.4-2.1 4.7-9.7 9.4-9.7 9.4z"/></svg>'

export function burst(x, y, count = 9) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const n = calm ? 1 : count
  for (let i = 0; i < n; i++) {
    const heart = document.createElement('span')
    heart.className = 'heart-pop'
    heart.innerHTML = SHAPE
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1
    const dist = 50 + Math.random() * 100
    heart.style.cssText = [
      `left:${x}px`,
      `top:${y}px`,
      `--dx:${(Math.cos(angle) * dist).toFixed(1)}px`,
      `--dy:${(Math.sin(angle) * dist - 50).toFixed(1)}px`,
      `--r:${((Math.random() - 0.5) * 70).toFixed(0)}deg`,
      `--s:${(0.6 + Math.random() * 0.9).toFixed(2)}`,
      `color:${COLORS[i % COLORS.length]}`,
      `animation-delay:${i * 22}ms`,
    ].join(';')
    heart.addEventListener('animationend', () => heart.remove(), { once: true })
    document.body.appendChild(heart)
  }
}
