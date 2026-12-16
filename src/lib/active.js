// Decides which single media item is "the one on screen" (or, in the book, the one tapped) and lets components subscribe
// to just their own id, so a change of active item re-renders two frames, not fifty-four.

import { useCallback, useSyncExternalStore } from 'react'

let active = null
let pinned = null
let pinOnly = false
const listenersById = new Map()
const listenersAll = new Set()
const scores = new Map()
let observer = null
let frame = 0

function emit(id) {
  listenersById.get(id)?.forEach((fn) => fn())
}

function setActive(id) {
  if (id === active) return
  const prev = active
  active = id
  if (prev) emit(prev)
  if (id) emit(id)
  listenersAll.forEach((fn) => fn())
}

// The winner is the item covering the most of the screen. A tapped item stays the
// winner while it is still reasonably visible, so a visitor can choose between
// items that sit side by side.
function pick() {
  frame = 0
  if (pinOnly) return setActive(pinned && (scores.get(pinned) ?? 0) > 0.005 ? pinned : null)
  if (pinned && (scores.get(pinned) ?? 0) > 0.08) return setActive(pinned)
  pinned = null
  let best = null
  let bestScore = 0.04
  for (const [id, score] of scores) {
    if (score > bestScore) {
      best = id
      bestScore = score
    }
  }
  setActive(best)
}

function getObserver() {
  if (observer) return observer
  const thresholds = Array.from({ length: 21 }, (_, i) => i / 20)
  observer = new IntersectionObserver(
    (entries) => {
      const screen = window.innerWidth * window.innerHeight
      for (const e of entries) {
        const r = e.intersectionRect
        scores.set(e.target.dataset.mediaId, e.isIntersecting ? (r.width * r.height) / screen : 0)
      }
      if (!frame) frame = requestAnimationFrame(pick)
    },
    { threshold: thresholds },
  )
  return observer
}

export function watchActive(el) {
  const o = getObserver()
  o.observe(el)
  return () => {
    o.unobserve(el)
    scores.delete(el.dataset.mediaId)
  }
}

export function pin(id) {
  pinned = id
  setActive(id)
}

// Book mode: nothing becomes active by being on screen; only a tapped piece does.
export function setPinOnly(value) {
  pinOnly = value
}

// Let go of the active piece (e.g. when a page starts turning), which stops its video.
export function release() {
  pinned = null
  setActive(null)
}

const getActive = () => active
const subscribeAll = (fn) => {
  listenersAll.add(fn)
  return () => listenersAll.delete(fn)
}

export function useIsActive(id) {
  const subscribe = useCallback(
    (fn) => {
      let set = listenersById.get(id)
      if (!set) listenersById.set(id, (set = new Set()))
      set.add(fn)
      return () => set.delete(fn)
    },
    [id],
  )
  return useSyncExternalStore(subscribe, () => active === id)
}

export const useActiveId = () => useSyncExternalStore(subscribeAll, getActive)
