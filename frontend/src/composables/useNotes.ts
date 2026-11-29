import { ref, computed } from 'vue'
import {
  getActiveUserStorageScope,
  getAuthToken,
  getAuthHeaders,
  handleUnauthorized,
} from './useAuth'

export interface FinancialNote {
  id: string
  text: string
  isCompleted: boolean
  color: string
  createdAt: string
}

const API_NOTES = '/api/notes'
const STORAGE_NOTES_KEY = 'financontrol_notes_cache'

const notes = ref<FinancialNote[]>([])
const isNotesModalOpen = ref(false)
let isInitialized = false
let syncTimer: ReturnType<typeof setInterval> | null = null

function scopedNotesKey(): string {
  const scope = getActiveUserStorageScope()
  if (!scope) return ''
  return `${STORAGE_NOTES_KEY}_${scope}`
}

function loadLocalNotes() {
  notes.value = []
  const key = scopedNotesKey()
  if (!key) return

  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      notes.value = JSON.parse(raw)
    }
  } catch {
    // ignore
  }
}

function saveLocalNotes() {
  const key = scopedNotesKey()
  if (!key) return

  try {
    localStorage.setItem(key, JSON.stringify(notes.value))
  } catch {
    // ignore
  }
}

function reloadNotesForActiveUser() {
  loadLocalNotes()
  if (getAuthToken()) {
    fetchNotesFromApi()
  }
}

async function fetchNotesFromApi() {
  if (!getAuthToken()) return
  try {
    const res = await fetch(API_NOTES, {
      headers: getAuthHeaders(),
    })
    if (res.status === 401) {
      handleUnauthorized()
      return
    }
    if (!res.ok) throw new Error('API notas indisponível')
    const serverNotes: FinancialNote[] = await res.json()

    if (serverNotes.length === 0 && notes.value.length > 0) {
      for (const localNote of [...notes.value].reverse()) {
        await fetch(API_NOTES, {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(localNote),
        }).catch(() => {})
      }
      const resAfter = await fetch(API_NOTES, {
        headers: getAuthHeaders(),
      })
      if (resAfter.ok) {
        notes.value = await resAfter.json()
        saveLocalNotes()
        return
      }
    }

    notes.value = serverNotes
    saveLocalNotes()
  } catch {
    // Mantém cache local se offline
  }
}

function initNotes() {
  if (isInitialized) return
  isInitialized = true
  loadLocalNotes()
  if (getAuthToken()) {
    fetchNotesFromApi()
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('focus', fetchNotesFromApi)
    window.addEventListener('online', fetchNotesFromApi)
    if (!syncTimer) {
      syncTimer = setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
          fetchNotesFromApi()
        }
      }, 8000)
    }
  }
}

export function useNotes() {
  initNotes()

  const uncompletedCount = computed(() => {
    return notes.value.filter((n) => !n.isCompleted).length
  })

  async function addNote(text: string, color = '#6366f1') {
    if (!text || !text.trim()) return
    const tempNote: FinancialNote = {
      id: 'note_' + crypto.randomUUID().slice(0, 8),
      text: text.trim(),
      isCompleted: false,
      color,
      createdAt: new Date().toLocaleDateString('pt-BR'),
    }
    notes.value = [tempNote, ...notes.value]
    saveLocalNotes()

    if (!getAuthToken()) return tempNote

    try {
      const res = await fetch(API_NOTES, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(tempNote),
      })
      if (res.status === 401) {
        handleUnauthorized()
        return tempNote
      }
      if (res.ok) {
        const created: FinancialNote = await res.json()
        notes.value = notes.value.map((n) => (n.id === tempNote.id ? created : n))
        saveLocalNotes()
        return created
      }
    } catch {
      // Mantém local caso offline
    }
    return tempNote
  }

  async function toggleNote(id: string) {
    const item = notes.value.find((n) => n.id === id)
    if (item) {
      item.isCompleted = !item.isCompleted
      saveLocalNotes()
    }

    if (!getAuthToken()) return

    try {
      await fetch(`${API_NOTES}/${encodeURIComponent(id)}/toggle`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      })
    } catch {
      // ignore offline
    }
  }

  async function removeNote(id: string) {
    notes.value = notes.value.filter((n) => n.id !== id)
    saveLocalNotes()

    if (!getAuthToken()) return

    try {
      await fetch(`${API_NOTES}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })
    } catch {
      // ignore offline
    }
  }

  async function clearCompleted() {
    notes.value = notes.value.filter((n) => !n.isCompleted)
    saveLocalNotes()

    if (!getAuthToken()) return

    try {
      await fetch(`${API_NOTES}/completed`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })
    } catch {
      // ignore offline
    }
  }

  return {
    notes,
    isNotesModalOpen,
    uncompletedCount,
    fetchNotes: fetchNotesFromApi,
    reloadNotesForActiveUser,
    addNote,
    toggleNote,
    removeNote,
    clearCompleted,
  }
}
