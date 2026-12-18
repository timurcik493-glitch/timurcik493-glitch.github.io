import { useSyncExternalStore } from 'react'

const storageKey = 'rumyanets.saved'
const listeners = new Set()

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey))
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : []
  } catch {
    return []
  }
}

let state = { ids: readSaved(), temporary: false }

function notify() {
  listeners.forEach((fn) => fn())
}

function sync(event) {
  if (event.key === storageKey || event.key === null) {
    state = { ids: readSaved(), temporary: false }
    notify()
  }
}

function subscribe(fn) {
  listeners.add(fn)
  if (listeners.size === 1) window.addEventListener('storage', sync)
  return () => {
    listeners.delete(fn)
    if (!listeners.size) window.removeEventListener('storage', sync)
  }
}

function toggle(id) {
  const ids = state.ids.includes(id) ? state.ids.filter((n) => n !== id) : [...state.ids, id]
  try {
    localStorage.setItem(storageKey, JSON.stringify(ids))
    state = { ids, temporary: false }
  } catch {
    state = { ids, temporary: true }
  }
  notify()
}

export function useSaved() {
  return { ...useSyncExternalStore(subscribe, () => state), toggle }
}
