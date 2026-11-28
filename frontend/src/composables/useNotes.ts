import { ref, computed } from 'vue'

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

function loadLocalNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_NOTES_KEY)
    if (raw) {
      notes.value = JSON.parse(raw)
    }
  } catch (e) {
    // ignore
  }
}

function saveLocalNotes() {
  try {
    localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes.value))
  } catch (e) {
    // ignore
  }
}

async function fetchNotesFromApi() {
  try {
    const res = await fetch(API_NOTES)
    if (!res.ok) throw new Error('API notas indisponível')
    const serverNotes: FinancialNote[] = await res.json()

    // Se o banco ainda estiver vazio mas o usuário já tinha notas salvas localmente, migra para o banco
    if (serverNotes.length === 0 && notes.value.length > 0) {
      for (const localNote of [...notes.value].reverse()) {
        await fetch(API_NOTES, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(localNote),
        }).catch(() => {})
      }
      const resAfter = await fetch(API_NOTES)
      if (resAfter.ok) {
        notes.value = await resAfter.json()
        saveLocalNotes()
        return
      }
    }

    notes.value = serverNotes
    saveLocalNotes()
  } catch (e) {
    // Mantém cache local se offline
  }
}

function initNotes() {
  if (isInitialized) return
  isInitialized = true
  loadLocalNotes()
  fetchNotesFromApi()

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

    try {
      const res = await fetch(API_NOTES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tempNote),
      })
      if (res.ok) {
        const created: FinancialNote = await res.json()
        notes.value = notes.value.map((n) => (n.id === tempNote.id ? created : n))
        saveLocalNotes()
        return created
      }
    } catch (e) {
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

    try {
      await fetch(`${API_NOTES}/${encodeURIComponent(id)}/toggle`, {
        method: 'PATCH',
      })
    } catch (e) {
      // ignore offline
    }
  }

  async function removeNote(id: string) {
    notes.value = notes.value.filter((n) => n.id !== id)
    saveLocalNotes()

    try {
      await fetch(`${API_NOTES}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
    } catch (e) {
      // ignore offline
    }
  }

  async function clearCompleted() {
    notes.value = notes.value.filter((n) => !n.isCompleted)
    saveLocalNotes()

    try {
      await fetch(`${API_NOTES}/completed`, {
        method: 'DELETE',
      })
    } catch (e) {
      // ignore offline
    }
  }

  return {
    notes,
    isNotesModalOpen,
    uncompletedCount,
    fetchNotes: fetchNotesFromApi,
    addNote,
    toggleNote,
    removeNote,
    clearCompleted,
  }
}
