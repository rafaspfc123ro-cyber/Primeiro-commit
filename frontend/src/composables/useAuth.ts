import { ref, computed } from 'vue'

export type UserRole = 'master' | 'user'

export interface RegisteredUser {
  id: string
  name: string
  role: UserRole
  createdAt?: string
}

export type AppMode = 'entry' | 'hub' | 'personal' | 'joint'

const AUTH_TOKEN_KEY = 'financontrol_auth_token_v3'
const AUTH_USER_KEY = 'financontrol_auth_user_v3'

const users = ref<RegisteredUser[]>([])
const authToken = ref<string>(loadStoredToken())
const currentUser = ref<RegisteredUser | null>(loadStoredUser())
const activeMode = ref<AppMode>('entry')
const hasServerAccount = ref<boolean>(false)
const isAuthStatusLoaded = ref<boolean>(false)
const isUserManagementOpen = ref(false)

function loadStoredToken(): string {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

function loadStoredUser(): RegisteredUser | null {
  try {
    const raw = sessionStorage.getItem(AUTH_USER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.id && parsed.name) return parsed
    return null
  } catch {
    return null
  }
}

function saveSession(token: string, user: RegisteredUser | null) {
  authToken.value = token
  currentUser.value = user
  try {
    if (token && user) {
      sessionStorage.setItem(AUTH_TOKEN_KEY, token)
      sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
    } else {
      sessionStorage.removeItem(AUTH_TOKEN_KEY)
      sessionStorage.removeItem(AUTH_USER_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

export function getAuthToken(): string {
  return authToken.value
}

export function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra }
  if (authToken.value) {
    headers.Authorization = `Bearer ${authToken.value}`
  }
  return headers
}

export function getActiveUserStorageScope(): string {
  return currentUser.value?.id || ''
}

export function handleUnauthorized() {
  saveSession('', null)
  users.value = []
  isUserManagementOpen.value = false
  activeMode.value = 'entry'
}

export function useAuth() {
  const hasAccount = computed(() => hasServerAccount.value)
  const currentUserId = computed(() => currentUser.value?.id || null)
  const currentUserName = computed(() => currentUser.value?.name || 'Usuário')
  const isCurrentUserMaster = computed(() => currentUser.value?.role === 'master')

  async function checkAuthStatus(): Promise<boolean> {
    try {
      const res = await fetch('/api/auth/status')
      if (res.ok) {
        const data = await res.json()
        hasServerAccount.value = Boolean(data.hasAccount)
      }
    } catch {
      // mantém estado atual se offline
    } finally {
      isAuthStatusLoaded.value = true
    }
    return hasServerAccount.value
  }

  async function registerAndLogin(
    name: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> {
    const cleanName = name.trim()
    if (!cleanName) {
      return { ok: false, error: 'Informe seu nome.' }
    }
    if (password.length < 4) {
      return { ok: false, error: 'A senha deve ter pelo menos 4 caracteres.' }
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        return { ok: false, error: data.error || 'Erro ao criar cadastro.' }
      }

      hasServerAccount.value = true
      saveSession(data.token, data.user)
      activeMode.value = 'hub'
      return { ok: true }
    } catch {
      return {
        ok: false,
        error: 'Não foi possível conectar ao servidor para criar o cadastro.',
      }
    }
  }

  async function login(
    name: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> {
    const cleanName = name.trim()
    if (!cleanName || !password) {
      return { ok: false, error: 'Informe nome e senha.' }
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        return { ok: false, error: data.error || 'Nome ou senha incorretos.' }
      }

      hasServerAccount.value = true
      saveSession(data.token, data.user)
      activeMode.value = 'hub'
      return { ok: true }
    } catch {
      return {
        ok: false,
        error: 'Não foi possível conectar ao servidor para fazer login.',
      }
    }
  }

  async function fetchUsers(): Promise<void> {
    if (!authToken.value || !isCurrentUserMaster.value) return
    try {
      const res = await fetch('/api/auth/users', {
        headers: getAuthHeaders(),
      })
      if (res.status === 401) {
        handleUnauthorized()
        return
      }
      if (res.ok) {
        users.value = await res.json()
      }
    } catch {
      // ignore offline
    }
  }

  async function updateUser(
    userId: string,
    newName: string,
    newPassword?: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (!isCurrentUserMaster.value || !authToken.value) {
      return { ok: false, error: 'Apenas o usuário Master pode editar cadastros.' }
    }

    try {
      const res = await fetch(`/api/auth/users/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ name: newName.trim(), password: newPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 401) {
        handleUnauthorized()
        return { ok: false, error: 'Sessão expirada.' }
      }
      if (!res.ok) {
        return { ok: false, error: data.error || 'Erro ao atualizar usuário.' }
      }

      if (data.user) {
        users.value = users.value.map((u) => (u.id === userId ? data.user : u))
        if (currentUser.value?.id === userId) {
          saveSession(authToken.value, data.user)
        }
      }
      return { ok: true }
    } catch {
      return { ok: false, error: 'Erro de conexão ao atualizar usuário.' }
    }
  }

  async function deleteUser(userId: string): Promise<{ ok: boolean; error?: string }> {
    if (!isCurrentUserMaster.value || !authToken.value) {
      return { ok: false, error: 'Apenas o usuário Master pode excluir cadastros.' }
    }

    try {
      const res = await fetch(`/api/auth/users/${encodeURIComponent(userId)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 401) {
        handleUnauthorized()
        return { ok: false, error: 'Sessão expirada.' }
      }
      if (!res.ok) {
        return { ok: false, error: data.error || 'Erro ao excluir usuário.' }
      }

      users.value = users.value.filter((u) => u.id !== userId)
      return { ok: true }
    } catch {
      return { ok: false, error: 'Erro de conexão ao excluir usuário.' }
    }
  }

  function enterPersonalApp() {
    if (!authToken.value) {
      activeMode.value = 'entry'
      return
    }
    activeMode.value = 'personal'
  }

  function enterJointAccount(fromEntry = false) {
    if (fromEntry) {
      saveSession('', null)
    }
    activeMode.value = 'joint'
  }

  function exitToHubOrEntry() {
    if (currentUser.value && authToken.value) {
      activeMode.value = 'hub'
    } else {
      activeMode.value = 'entry'
    }
  }

  async function exitToEntry() {
    const token = authToken.value
    saveSession('', null)
    users.value = []
    isUserManagementOpen.value = false
    activeMode.value = 'entry'

    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }
  }

  return {
    users,
    currentUserId,
    currentUser,
    activeMode,
    isAuthStatusLoaded,
    isUserManagementOpen,
    hasAccount,
    currentUserName,
    isCurrentUserMaster,
    checkAuthStatus,
    registerAndLogin,
    login,
    fetchUsers,
    updateUser,
    deleteUser,
    enterPersonalApp,
    enterJointAccount,
    exitToHubOrEntry,
    exitToEntry,
  }
}
