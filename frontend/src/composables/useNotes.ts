import { ref, computed } from 'vue'

export interface FinancialNote {
  id: string
  text: string
  isCompleted: boolean
  color: string
  createdAt: string
}

const STORAGE_NOTES_KEY = 'financontrol_notes_cache'

const DEFAULT_NOTES: FinancialNote[] = [
  {
    id: 'note_1',
    text: 'Lembrar de pagar fatura do cartão de crédito dia 10',
    isCompleted: false,
    color: '#f59e0b',
    createdAt: new Date().toLocaleDateString('pt-BR'),
  },
  {
    id: 'note_2',
    text: 'Guardar 15% do salário na reserva de emergência',
    isCompleted: false,
    color: '#10b981',
    createdAt: new Date().toLocaleDateString('pt-BR'),
  },
  {
    id: 'note_3',
    text: 'Revisar assinaturas de streaming e planos no final do mês',
    isCompleted: true,
    color: '#6366f1',
    createdAt: new Date().toLocaleDateString('pt-BR'),
  },
]

const notes = ref<FinancialNote[]>([])
const isNotesModalOpen = ref(false)
let isInitialized = false

function loadNotes() {
  if (isInitialized) return
  isInitialized = true
  try {
    const raw = localStorage.getItem(STORAGE_NOTES_KEY)
    if (raw) {
      notes.value = JSON.parse(raw)
      return
    }
  } catch (e) {
    // ignore
  }
  notes.value = [...DEFAULT_NOTES]
  saveNotes()
}

function saveNotes() {
  try {
    localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes.value))
  } catch (e) {
    // ignore
  }
}

export function useNotes() {
  loadNotes()

  const uncompletedCount = computed(() => {
    return notes.value.filter((n) => !n.isCompleted).length
  })

  function addNote(text: string, color = '#6366f1') {
    if (!text || !text.trim()) return
    const newNote: FinancialNote = {
      id: 'note_' + Date.now(),
      text: text.trim(),
      isCompleted: false,
      color,
      createdAt: new Date().toLocaleDateString('pt-BR'),
    }
    notes.value = [newNote, ...notes.value]
    saveNotes()
    return newNote
  }

  function toggleNote(id: string) {
    const item = notes.value.find((n) => n.id === id)
    if (item) {
      item.isCompleted = !item.isCompleted
      saveNotes()
    }
  }

  function removeNote(id: string) {
    notes.value = notes.value.filter((n) => n.id !== id)
    saveNotes()
  }

  function clearCompleted() {
    notes.value = notes.value.filter((n) => !n.isCompleted)
    saveNotes()
  }

  return {
    notes,
    isNotesModalOpen,
    uncompletedCount,
    addNote,
    toggleNote,
    removeNote,
    clearCompleted,
  }
}
