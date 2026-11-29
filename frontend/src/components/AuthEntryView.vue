<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Wallet, LogIn, Users, UserPlus, Eye, EyeOff, LogOut, ShieldCheck } from 'lucide-vue-next'
import { useAuth } from '../composables/useAuth'

type AuthStep = 'login' | 'register'

const {
  activeMode,
  hasAccount,
  users,
  currentUserName,
  isCurrentUserMaster,
  isUserManagementOpen,
  checkAuthStatus,
  registerAndLogin,
  login,
  fetchUsers,
  enterPersonalApp,
  enterJointAccount,
  exitToEntry,
} = useAuth()

const step = ref<AuthStep>('login')
const name = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMessage = ref('')
const isSubmitting = ref(false)

onMounted(async () => {
  const exists = await checkAuthStatus()
  if (!exists) {
    step.value = 'register'
  } else {
    step.value = 'login'
  }
  if (activeMode.value === 'hub' && isCurrentUserMaster.value) {
    fetchUsers()
  }
})

async function handleRegisterSubmit() {
  if (isSubmitting.value) return
  errorMessage.value = ''
  isSubmitting.value = true
  try {
    const res = await registerAndLogin(name.value, password.value)
    if (!res.ok) {
      errorMessage.value = res.error || 'Erro ao criar cadastro.'
    } else if (isCurrentUserMaster.value) {
      fetchUsers()
    }
  } finally {
    isSubmitting.value = false
  }
}

async function handleLoginSubmit() {
  if (isSubmitting.value) return
  errorMessage.value = ''
  isSubmitting.value = true
  try {
    const res = await login(name.value, password.value)
    if (!res.ok) {
      errorMessage.value = res.error || 'Erro ao entrar.'
    } else if (isCurrentUserMaster.value) {
      fetchUsers()
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="auth-entry-screen">
    <!-- Bolhas subindo na abertura do app -->
    <div class="bubbles-layer" aria-hidden="true">
      <span class="bubble b1"></span>
      <span class="bubble b2"></span>
      <span class="bubble b3"></span>
      <span class="bubble b4"></span>
      <span class="bubble b5"></span>
      <span class="bubble b6"></span>
      <span class="bubble b7"></span>
      <span class="bubble b8"></span>
      <span class="bubble b9"></span>
      <span class="bubble b10"></span>
    </div>

    <div class="auth-hero">
      <div class="hero-icon-badge">
        <Wallet :size="30" :stroke-width="2.2" />
      </div>
      <h1 class="hero-title">
        {{ activeMode === 'hub' ? `Olá, ${currentUserName}` : 'FINANCONTROL' }}
      </h1>
      <p class="hero-subtitle">
        <template v-if="activeMode === 'hub'">
          {{
            isCurrentUserMaster
              ? 'Usuário Master • Escolha onde deseja entrar'
              : 'Escolha onde deseja entrar'
          }}
        </template>
        <template v-else>
          Faça login para acessar sua gestão financeira
        </template>
      </p>
    </div>

    <!-- Tela Pós-Login: Controle de Gastos ou Conta Conjunta -->
    <div v-if="activeMode === 'hub'" class="choice-cards">
      <button
        type="button"
        class="choice-btn primary-choice"
        @click="enterPersonalApp"
      >
        <div class="choice-icon-wrap primary">
          <Wallet :size="22" :stroke-width="2.3" />
        </div>
        <div class="choice-text">
          <span class="choice-title">Controle de Gastos</span>
          <span class="choice-desc">
            Suas movimentações e metas individuais
          </span>
        </div>
      </button>

      <button
        type="button"
        class="choice-btn secondary-choice"
        @click="enterJointAccount(false)"
      >
        <div class="choice-icon-wrap secondary">
          <Users :size="22" :stroke-width="2.3" />
        </div>
        <div class="choice-text">
          <span class="choice-title">Conta Conjunta</span>
          <span class="choice-desc">
            Conta compartilhada • Divisão 30% / 70%
          </span>
        </div>
      </button>

      <button
        v-if="isCurrentUserMaster"
        type="button"
        class="choice-btn secondary-choice"
        @click="fetchUsers(); isUserManagementOpen = true"
      >
        <div class="choice-icon-wrap secondary">
          <ShieldCheck :size="22" :stroke-width="2.3" />
        </div>
        <div class="choice-text">
          <span class="choice-title">Usuários Cadastrados</span>
          <span class="choice-desc">
            {{ users.length }} {{ users.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados' }} • Editar ou excluir
          </span>
        </div>
      </button>

      <button
        type="button"
        class="switch-link-btn logout-link"
        @click="step = hasAccount ? 'login' : 'register'; name = ''; password = ''; errorMessage = ''; exitToEntry()"
      >
        <LogOut :size="15" />
        <span>Sair da conta</span>
      </button>
    </div>

    <!-- Formulário de Cadastro (Somente Nome e Senha) -->
    <form
      v-else-if="step === 'register'"
      class="auth-card"
      @submit.prevent="handleRegisterSubmit"
    >
      <div class="auth-card-header">
        <div>
          <h2>Criar Cadastro</h2>
          <p>
            {{
              !hasAccount
                ? 'Primeiro acesso • Este usuário será o Master'
                : 'Informe seu nome e senha'
            }}
          </p>
        </div>
      </div>

      <div v-if="errorMessage" class="auth-error">
        {{ errorMessage }}
      </div>

      <div class="field-group">
        <label for="reg-name">Nome</label>
        <input
          id="reg-name"
          v-model="name"
          type="text"
          placeholder="Seu nome"
          autocomplete="username"
          required
        />
      </div>

      <div class="field-group">
        <label for="reg-password">Senha</label>
        <div class="password-wrap">
          <input
            id="reg-password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Mínimo 4 caracteres"
            autocomplete="new-password"
            required
          />
          <button
            type="button"
            class="toggle-pass-btn"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" :size="17" />
            <Eye v-else :size="17" />
          </button>
        </div>
      </div>

      <button type="submit" class="submit-auth-btn" :disabled="isSubmitting">
        <UserPlus :size="18" />
        <span>{{ isSubmitting ? 'Cadastrando...' : 'Cadastrar e Entrar' }}</span>
      </button>

      <button
        v-if="hasAccount"
        type="button"
        class="switch-link-btn"
        @click="step = 'login'; errorMessage = ''"
      >
        Já tenho cadastro • Fazer Login
      </button>
    </form>

    <!-- Formulário de Login (Somente Nome e Senha) -->
    <form
      v-else
      class="auth-card"
      @submit.prevent="handleLoginSubmit"
    >
      <div class="auth-card-header">
        <div>
          <h2>Entrar</h2>
          <p>Acesse sua conta</p>
        </div>
      </div>

      <div v-if="errorMessage" class="auth-error">
        {{ errorMessage }}
      </div>

      <div class="field-group">
        <label for="login-name">Nome</label>
        <input
          id="login-name"
          v-model="name"
          type="text"
          placeholder="Seu nome cadastrado"
          autocomplete="username"
          required
        />
      </div>

      <div class="field-group">
        <label for="login-password">Senha</label>
        <div class="password-wrap">
          <input
            id="login-password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Sua senha"
            autocomplete="current-password"
            required
          />
          <button
            type="button"
            class="toggle-pass-btn"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" :size="17" />
            <Eye v-else :size="17" />
          </button>
        </div>
      </div>

      <button type="submit" class="submit-auth-btn" :disabled="isSubmitting">
        <LogIn :size="18" />
        <span>{{ isSubmitting ? 'Entrando...' : 'Entrar no App' }}</span>
      </button>

      <button
        type="button"
        class="switch-link-btn"
        @click="step = 'register'; name = ''; password = ''; errorMessage = ''"
      >
        Criar novo cadastro
      </button>
    </form>

    <footer class="auth-footer">
      Deus é Fiel
    </footer>
  </div>
</template>

<style scoped>
.auth-entry-screen {
  position: relative;
  overflow: hidden;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2rem 1.25rem;
  gap: 2rem;
  min-height: 100dvh;
}

.auth-hero,
.choice-cards,
.auth-card {
  position: relative;
  z-index: 1;
  animation: entryRise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.choice-cards,
.auth-card {
  animation-delay: 0.08s;
}

@keyframes entryRise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.bubbles-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.bubble {
  position: absolute;
  bottom: -80px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 30% 30%,
    rgba(255, 255, 255, 0.45),
    var(--primary-subtle, rgba(139, 92, 246, 0.22)) 65%,
    transparent 100%
  );
  border: 1px solid var(--primary-border, rgba(139, 92, 246, 0.25));
  box-shadow: 0 0 18px var(--primary-glow, rgba(139, 92, 246, 0.18));
  animation: bubbleRise linear infinite;
  opacity: 0;
}

.b1 { left: 8%; width: 22px; height: 22px; animation-duration: 7.5s; animation-delay: 0s; }
.b2 { left: 18%; width: 38px; height: 38px; animation-duration: 10s; animation-delay: 1.2s; }
.b3 { left: 30%; width: 16px; height: 16px; animation-duration: 6.5s; animation-delay: 2.4s; }
.b4 { left: 42%; width: 46px; height: 46px; animation-duration: 11.5s; animation-delay: 0.6s; }
.b5 { left: 56%; width: 26px; height: 26px; animation-duration: 8.5s; animation-delay: 3s; }
.b6 { left: 68%; width: 34px; height: 34px; animation-duration: 9.5s; animation-delay: 1.6s; }
.b7 { left: 79%; width: 18px; height: 18px; animation-duration: 7s; animation-delay: 0.9s; }
.b8 { left: 88%; width: 42px; height: 42px; animation-duration: 12s; animation-delay: 2.1s; }
.b9 { left: 24%; width: 28px; height: 28px; animation-duration: 9s; animation-delay: 4.2s; }
.b10 { left: 64%; width: 20px; height: 20px; animation-duration: 7.8s; animation-delay: 3.6s; }

@keyframes bubbleRise {
  0% {
    transform: translateY(0) translateX(0) scale(0.8);
    opacity: 0;
  }
  15% {
    opacity: 0.65;
  }
  50% {
    transform: translateY(-50dvh) translateX(10px) scale(1);
    opacity: 0.55;
  }
  85% {
    opacity: 0.4;
  }
  100% {
    transform: translateY(-112dvh) translateX(-8px) scale(1.1);
    opacity: 0;
  }
}

.auth-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.65rem;
}

.hero-icon-badge {
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 30px var(--primary-glow, rgba(139, 92, 246, 0.45));
  margin-bottom: 0.25rem;
}

.hero-title {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.hero-subtitle {
  font-size: 0.88rem;
  color: var(--text-secondary);
  max-width: 280px;
  line-height: 1.45;
}

.choice-cards {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.choice-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.95rem;
  padding: 1.1rem 1rem;
  border-radius: 20px;
  text-align: left;
  background: var(--card-tinted-bg);
  border: 1px solid var(--card-border);
  box-shadow: var(--card-shadow);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.choice-btn:hover {
  transform: translateY(-2px);
  border-color: var(--color-primary);
}

.choice-btn:active {
  transform: scale(0.98);
}

.primary-choice {
  border-color: var(--primary-border);
}

.choice-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.choice-icon-wrap.primary {
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #ffffff;
  box-shadow: 0 6px 16px var(--primary-glow);
}

.choice-icon-wrap.secondary {
  background: var(--primary-subtle);
  border: 1px solid var(--primary-border);
  color: var(--color-primary-light);
}

.choice-text {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.choice-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary);
}

.choice-desc {
  font-size: 0.78rem;
  color: var(--text-secondary);
  line-height: 1.35;
}

.auth-card {
  background: var(--card-tinted-bg);
  border: 1px solid var(--card-border);
  border-radius: 22px;
  padding: 1.25rem;
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.auth-card-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.auth-card-header h2 {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
}

.auth-card-header p {
  font-size: 0.76rem;
  color: var(--text-secondary);
}

.auth-error {
  background: var(--color-danger-bg);
  border: 1px solid rgba(244, 63, 94, 0.35);
  color: var(--color-danger);
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.65rem 0.85rem;
  border-radius: 12px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-group label {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.field-group input {
  width: 100%;
  padding: 0.72rem 0.85rem;
  border-radius: 12px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 0.92rem;
  outline: none;
  transition: border-color 0.2s;
}

.field-group input:focus {
  border-color: var(--color-primary);
}

.password-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.password-wrap input {
  padding-right: 2.6rem;
}

.toggle-pass-btn {
  position: absolute;
  right: 0.7rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.submit-auth-btn {
  margin-top: 0.25rem;
  width: 100%;
  padding: 0.85rem 1rem;
  border-radius: 14px;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #ffffff;
  font-weight: 700;
  font-size: 0.92rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  box-shadow: 0 8px 20px var(--primary-glow);
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.submit-auth-btn:disabled {
  opacity: 0.65;
  cursor: wait;
}

.submit-auth-btn:active {
  transform: scale(0.98);
}

.switch-link-btn {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-primary-light);
  text-align: center;
  padding: 0.25rem;
}

.logout-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  margin-top: 0.35rem;
  color: var(--text-secondary);
}

.auth-footer {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: var(--text-muted);
  padding-top: 0.25rem;
}
</style>
