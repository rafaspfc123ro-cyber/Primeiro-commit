<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { X, ShieldCheck, Pencil, Trash2, Check } from 'lucide-vue-next'
import { useAuth, type RegisteredUser } from '../composables/useAuth'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { users, currentUserId, fetchUsers, updateUser, deleteUser } = useAuth()

const editingId = ref<string | null>(null)
const editName = ref('')
const editPassword = ref('')
const errorMsg = ref('')
const confirmDeleteId = ref<string | null>(null)

onMounted(() => {
  fetchUsers()
})

function startEdit(user: RegisteredUser) {
  errorMsg.value = ''
  confirmDeleteId.value = null
  editingId.value = user.id
  editName.value = user.name
  editPassword.value = ''
}

function cancelEdit() {
  editingId.value = null
  editName.value = ''
  editPassword.value = ''
  errorMsg.value = ''
}

async function saveEdit(userId: string) {
  errorMsg.value = ''
  const res = await updateUser(userId, editName.value, editPassword.value)
  if (!res.ok) {
    errorMsg.value = res.error || 'Erro ao atualizar usuário.'
    return
  }
  cancelEdit()
}

async function handleDelete(userId: string) {
  errorMsg.value = ''
  if (confirmDeleteId.value !== userId) {
    confirmDeleteId.value = userId
    return
  }
  const res = await deleteUser(userId)
  if (!res.ok) {
    errorMsg.value = res.error || 'Erro ao excluir usuário.'
    return
  }
  confirmDeleteId.value = null
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="bottom-sheet" role="dialog" aria-modal="true" aria-label="Gerenciar Usuários">
      <div class="sheet-handle"></div>

      <div class="sheet-header">
        <div class="header-title-wrap">
          <div class="master-icon">
            <ShieldCheck :size="18" />
          </div>
          <div>
            <h3>Usuários Ativos</h3>
            <p>{{ users.length }} {{ users.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados' }} • Controle Master</p>
          </div>
        </div>
        <button type="button" class="close-btn" @click="emit('close')" title="Fechar">
          <X :size="18" />
        </button>
      </div>

      <div v-if="errorMsg" class="form-error">
        {{ errorMsg }}
      </div>

      <ul class="users-list">
        <li v-for="user in users" :key="user.id" class="user-item">
          <template v-if="editingId === user.id">
            <div class="edit-form">
              <input
                v-model="editName"
                type="text"
                placeholder="Nome do usuário"
                class="edit-input"
              />
              <input
                v-model="editPassword"
                type="password"
                placeholder="Nova senha (opcional)"
                class="edit-input"
              />
              <div class="edit-actions">
                <button type="button" class="btn-cancel" @click="cancelEdit">
                  Cancelar
                </button>
                <button type="button" class="btn-save" @click="saveEdit(user.id)">
                  <Check :size="15" />
                  <span>Salvar</span>
                </button>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="user-info">
              <div class="user-name-row">
                <span class="user-name">{{ user.name }}</span>
                <span v-if="user.role === 'master'" class="master-badge">Master</span>
                <span v-if="user.id === currentUserId" class="active-badge">Ativo</span>
              </div>
              <span class="user-meta">
                {{ user.role === 'master' ? 'Administrador principal' : 'Usuário cadastrado' }}
              </span>
            </div>

            <div class="user-actions">
              <button
                type="button"
                class="action-btn edit"
                title="Editar usuário"
                @click="startEdit(user)"
              >
                <Pencil :size="15" />
              </button>
              <button
                v-if="user.role !== 'master'"
                type="button"
                class="action-btn delete"
                :class="{ confirming: confirmDeleteId === user.id }"
                :title="confirmDeleteId === user.id ? 'Clique novamente para confirmar' : 'Excluir usuário'"
                @click="handleDelete(user.id)"
              >
                <Trash2 :size="15" />
                <span v-if="confirmDeleteId === user.id" class="confirm-text">Confirmar</span>
              </button>
            </div>
          </template>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(6px);
  z-index: 80;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bottom-sheet {
  width: 100%;
  max-width: 460px;
  max-height: 88dvh;
  overflow-y: auto;
  background: var(--bg-modal, #0b0a18);
  border-top: 1px solid var(--card-border);
  border-radius: 24px 24px 0 0;
  padding: 0.75rem 1.25rem calc(1.5rem + var(--sab));
  box-shadow: 0 -12px 40px rgba(0, 0, 0, 0.5);
}

.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--border-subtle);
  margin: 0 auto 0.9rem;
}

.sheet-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.header-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.master-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: var(--primary-subtle);
  border: 1px solid var(--primary-border);
  color: var(--color-primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet-header h3 {
  font-size: 1.02rem;
  font-weight: 800;
  color: var(--text-primary);
}

.sheet-header p {
  font-size: 0.74rem;
  color: var(--text-secondary);
}

.close-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--bg-surface-elevated);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-error {
  background: var(--color-danger-bg);
  color: var(--color-danger);
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.6rem 0.85rem;
  border-radius: 12px;
  margin-bottom: 0.8rem;
}

.users-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.user-item {
  background: var(--bg-row-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  padding: 0.8rem 0.9rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.user-name-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.user-name {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-primary);
}

.master-badge {
  font-size: 0.62rem;
  font-weight: 800;
  padding: 0.12rem 0.45rem;
  border-radius: 999px;
  background: var(--primary-subtle);
  border: 1px solid var(--primary-border);
  color: var(--color-primary-light);
  text-transform: uppercase;
}

.active-badge {
  font-size: 0.62rem;
  font-weight: 800;
  padding: 0.12rem 0.45rem;
  border-radius: 999px;
  background: var(--color-success-bg, rgba(16, 185, 129, 0.15));
  color: var(--color-success, #10b981);
  text-transform: uppercase;
}

.user-meta {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.action-btn {
  height: 32px;
  min-width: 32px;
  padding: 0 0.5rem;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  font-weight: 700;
}

.action-btn.edit:hover {
  color: var(--color-primary-light);
  border-color: var(--primary-border);
}

.action-btn.delete:hover,
.action-btn.delete.confirming {
  color: var(--color-danger);
  border-color: rgba(244, 63, 94, 0.45);
  background: var(--color-danger-bg);
}

.edit-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.edit-input {
  width: 100%;
  padding: 0.62rem 0.8rem;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 0.88rem;
  outline: none;
}

.edit-input:focus {
  border-color: var(--color-primary);
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.btn-cancel {
  padding: 0.45rem 0.75rem;
  border-radius: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--bg-surface-elevated);
}

.btn-save {
  padding: 0.45rem 0.85rem;
  border-radius: 10px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #ffffff;
  background: var(--primary-gradient);
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
</style>
