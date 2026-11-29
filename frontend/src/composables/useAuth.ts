import { ref, computed } from 'vue'

export type UserRole = 'master' | 'user'

export interface RegisteredUser {
  id: string
  name: string
  normalizedName: string
  password: string
  role: UserRole
  createdAt: string
}

export type AppMode = 'entry' | 'hub' | 'personal' | 'joint'

const USERS_STORAGE_KEY = 'financontrol_users_v2'
const CURRENT_USER_ID_KEY = 'financontrol_current_user_id_v2'
const SESSION_MODE_KEY = 'financontrol_active_mode_v1'

const users = ref<RegisteredUser[]>(loadUsers())
const currentUserId = ref<string | null>(loadCurrentUserId())
const activeMode = ref<AppMode>('entry')
const isUserManagementOpen = ref(false)

function normalizeName(name: string): string {
  return name.trim().toLowerCase()
}

function loadUsers(): RegisteredUser[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed.map((u, idx) => ({
          ...u,
          role: u.role === 'master' || idx === 0 ? 'master' : 'user',
        }))
      }
    }

    const legacyRaw = localStorage.getItem('financontrol_registered_user_v1')
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw)
      if (legacy && legacy.name && legacy.password) {
        const migrated: RegisteredUser = {
          id: 'user-primary',
          name: String(legacy.name).trim(),
          normalizedName: normalizeName(String(legacy.name)),
          password: String(legacy.password),
          role: 'master',
          createdAt: legacy.createdAt || new Date().toISOString(),
        }
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([migrated]))
        return [migrated]
      }
    }
    return []
  } catch {
    return []
  }
}

function saveUsers(list: RegisteredUser[]) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(list))
  } catch {
    // ignore storage errors
  }
}

function loadCurrentUserId(): string | null {
  try {
    const id = localStorage.getItem(CURRENT_USER_ID_KEY)
    if (id && users.value.some((u) => u.id === id)) {
      return id
    }
    return users.value[0]?.id ?? null
  } catch {
    return null
  }
}

function persistMode(mode: AppMode) {
  activeMode.value = mode
}

function setCurrentUser(id: string | null) {
  currentUserId.value = id
  try {
    if (id) {
      localStorage.setItem(CURRENT_USER_ID_KEY, id)
    } else {
      localStorage.removeItem(CURRENT_USER_ID_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

function clearUserScopedStorage(userId: string) {
  if (userId === 'user-primary') return
  const prefixes = [
    'financontrol_transactions_cache',
    'financontrol_budgets_cache',
    'financontrol_categories_cache',
    'financontrol_wallet_cache',
    'financontrol_pending_sync_v1',
    'financontrol_notes_cache',
  ]
  try {
    prefixes.forEach((p) => localStorage.removeItem(`${p}_${userId}`))
  } catch {
    // ignore storage errors
  }
}

export function getActiveUserStorageScope(): string {
  return currentUserId.value || 'default'
}

export function isPrimaryRegisteredUser(): boolean {
  if (!currentUserId.value || users.value.length === 0) return true
  return users.value[0]?.id === currentUserId.value
}

export function useAuth() {
  const hasAccount = computed(() => users.value.length > 0)
  const currentUser = computed(
    () => users.value.find((u) => u.id === currentUserId.value) ?? null
  )
  const currentUserName = computed(() => currentUser.value?.name || 'Usuário')
  const isCurrentUserMaster = computed(() => currentUser.value?.role === 'master')

  function registerAndLogin(name: string, password: string): { ok: boolean; error?: string } {
    const cleanName = name.trim()
    const norm = normalizeName(cleanName)

    if (!cleanName) {
      return { ok: false, error: 'Informe seu nome.' }
    }
    if (password.length < 4) {
      return { ok: false, error: 'A senha deve ter pelo menos 4 caracteres.' }
    }
    if (users.value.some((u) => u.normalizedName === norm)) {
      return {
        ok: false,
        error: 'Já existe um cadastro com esse nome. Faça login ou escolha outro nome.',
      }
    }

    const isFirstUser = users.value.length === 0
    const newUser: RegisteredUser = {
      id: isFirstUser ? 'user-primary' : `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      normalizedName: norm,
      password,
      role: isFirstUser ? 'master' : 'user',
      createdAt: new Date().toISOString(),
    }

    users.value = [...users.value, newUser]
    saveUsers(users.value)
    setCurrentUser(newUser.id)
    persistMode('hub')
    return { ok: true }
  }

  function login(name: string, password: string): { ok: boolean; error?: string } {
    if (users.value.length === 0) {
      return { ok: false, error: 'Nenhum cadastro encontrado. Crie sua conta primeiro.' }
    }

    const norm = normalizeName(name)
    const found = users.value.find((u) => u.normalizedName === norm)
    if (!found || found.password !== password) {
      return { ok: false, error: 'Nome ou senha incorretos.' }
    }

    setCurrentUser(found.id)
    persistMode('hub')
    return { ok: true }
  }

  function updateUser(
    userId: string,
    newName: string,
    newPassword?: string
  ): { ok: boolean; error?: string } {
    if (!isCurrentUserMaster.value) {
      return { ok: false, error: 'Apenas o usuário Master pode editar cadastros.' }
    }

    const cleanName = newName.trim()
    const norm = normalizeName(cleanName)
    if (!cleanName) {
      return { ok: false, error: 'Informe o nome do usuário.' }
    }

    if (users.value.some((u) => u.id !== userId && u.normalizedName === norm)) {
      return { ok: false, error: 'Já existe outro usuário com esse nome.' }
    }

    if (newPassword && newPassword.length > 0 && newPassword.length < 4) {
      return { ok: false, error: 'A nova senha deve ter pelo menos 4 caracteres.' }
    }

    users.value = users.value.map((u) => {
      if (u.id !== userId) return u
      return {
        ...u,
        name: cleanName,
        normalizedName: norm,
        password: newPassword && newPassword.length >= 4 ? newPassword : u.password,
      }
    })
    saveUsers(users.value)
    return { ok: true }
  }

  function deleteUser(userId: string): { ok: boolean; error?: string } {
    if (!isCurrentUserMaster.value) {
      return { ok: false, error: 'Apenas o usuário Master pode excluir cadastros.' }
    }

    const target = users.value.find((u) => u.id === userId)
    if (!target) {
      return { ok: false, error: 'Usuário não encontrado.' }
    }
    if (target.role === 'master') {
      return { ok: false, error: 'O usuário Master não pode ser excluído.' }
    }

    users.value = users.value.filter((u) => u.id !== userId)
    saveUsers(users.value)
    clearUserScopedStorage(userId)
    return { ok: true }
  }

  function enterPersonalApp() {
    persistMode('personal')
  }

  function enterJointAccount(fromEntry = false) {
    if (fromEntry) {
      setCurrentUser(null)
    }
    persistMode('joint')
  }

  function exitToHubOrEntry() {
    if (currentUser.value) {
      persistMode('hub')
    } else {
      persistMode('entry')
    }
  }

  function exitToEntry() {
    setCurrentUser(null)
    persistMode('entry')
  }

  return {
    users,
    currentUserId,
    currentUser,
    activeMode,
    isUserManagementOpen,
    hasAccount,
    currentUserName,
    isCurrentUserMaster,
    registerAndLogin,
    login,
    updateUser,
    deleteUser,
    enterPersonalApp,
    enterJointAccount,
    exitToHubOrEntry,
    exitToEntry,
  }
}
