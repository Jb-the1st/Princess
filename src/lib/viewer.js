// Which piece is open in the viewer (shown large in the middle of the screen), if any.

import { useSyncExternalStore } from 'react'
import { pin, release } from './active.js'

let open = null
const listeners = new Set()
const emit = () => listeners.forEach((fn) => fn())

export function openViewer(entry) {
  open = entry
  pin(entry.item.id) // its print on the page lifts while it's open
  emit()
}

export function closeViewer() {
  open = null
  release()
  emit()
}

export const isViewerOpen = () => open !== null

export const useViewer = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => open,
  )
