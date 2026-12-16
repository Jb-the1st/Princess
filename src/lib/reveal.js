// Marks elements as shown the first time they enter the screen. Writes a data
// attribute straight to the DOM so revealing never causes a React render.

let observer = null

export function watchReveal(el) {
  if (!document.documentElement.classList.contains('motion')) {
    el.dataset.shown = 'true'
    return () => {}
  }
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.dataset.shown = 'true'
          observer.unobserve(e.target)
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  )
  observer.observe(el)
  return () => observer.unobserve(el)
}
