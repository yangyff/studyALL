// Debounced API save utility for progress stores

const BASE = '/api'

let saveTimers = {}

export async function fetchAllProgress() {
  const res = await fetch(`${BASE}/progress`)
  if (!res.ok) return null
  return res.json()
}

export function scheduleSave(storeKey, data) {
  clearTimeout(saveTimers[storeKey])
  saveTimers[storeKey] = setTimeout(() => {
    saveProgressToServer(storeKey, data)
  }, 800)
}

export async function saveProgressToServer(storeKey, data) {
  try {
    await fetch(`${BASE}/progress/${storeKey}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  } catch (e) {
    // silently ignore — localStorage is the fallback
  }
}
