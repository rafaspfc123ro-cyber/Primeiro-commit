<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  Wallet,
  LayoutDashboard,
  Info,
  Menu,
  X,
  Calendar as CalendarIcon,
} from 'lucide-vue-next'

const route = useRoute()
const isSidebarOpen = ref(false)

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value
}

function closeSidebar() {
  isSidebarOpen.value = false
}
</script>

<template>
  <div class="dashboard-layout">
    <!-- Overlay para dispositivos móveis -->
    <transition name="fade">
      <div
        v-if="isSidebarOpen"
        class="sidebar-backdrop"
        @click="closeSidebar"
      ></div>
    </transition>

    <!-- Barra Lateral (Sidebar) Moderna -->
    <aside class="sidebar" :class="{ 'sidebar-open': isSidebarOpen }">
      <!-- Topo do Menu Lateral -->
      <div class="sidebar-header">
        <div class="brand">
          <div class="brand-icon-wrapper">
            <Wallet :size="22" :stroke-width="2.3" />
          </div>
          <div class="brand-text">
            <h2>FinanControl</h2>
            <span class="brand-subtitle">Gestão Financeira</span>
          </div>
        </div>
        <button class="close-btn" @click="closeSidebar" title="Fechar menu">
          <X :size="20" />
        </button>
      </div>

      <!-- Navegação Lateral -->
      <nav class="sidebar-nav">
        <span class="nav-section-title">MENU PRINCIPAL</span>
        <RouterLink to="/" class="nav-item" @click="closeSidebar">
          <LayoutDashboard :size="19" class="nav-icon" />
          <span class="nav-label">Painel Geral</span>
        </RouterLink>
        <RouterLink to="/about" class="nav-item" @click="closeSidebar">
          <Info :size="19" class="nav-icon" />
          <span class="nav-label">Sobre o App</span>
        </RouterLink>
      </nav>

      <!-- Rodapé do Menu Lateral -->
      <div class="sidebar-footer">
        <div class="status-indicator">
          <span class="pulse-dot"></span>
          <span>Armazenamento Local</span>
        </div>
        <span class="version-label">v2.0 Pro</span>
      </div>
    </aside>

    <!-- Área de Conteúdo Principal -->
    <div class="main-wrapper">
      <!-- Barra Superior / Topbar com Efeito de Vidro (Glassmorphism) -->
      <header class="topbar">
        <div class="topbar-left">
          <button class="hamburger-btn" @click="toggleSidebar" title="Abrir menu">
            <Menu :size="20" />
          </button>
          <div class="title-group">
            <h1 class="page-title">
              {{ route.path === '/about' ? 'Sobre o Sistema' : 'Visão Geral das Finanças' }}
            </h1>
            <span class="page-caption">
              {{ route.path === '/about' ? 'Detalhes técnicos e arquitetura' : 'Monitore suas finanças e fluxo de caixa com precisão' }}
            </span>
          </div>
        </div>
        <div class="topbar-right">
          <div class="current-date-badge">
            <CalendarIcon :size="15" />
            <span class="current-date">
              {{
                new Intl.DateTimeFormat('pt-BR', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                }).format(new Date())
              }}
            </span>
          </div>
        </div>
      </header>

      <!-- Conteúdo das Páginas -->
      <main class="page-content">
        <RouterView />
      </main>

      <!-- Rodapé -->
      <footer class="app-footer">
        <p>FinanControl &copy; 2026 - Gestão Financeira Moderna desenvolvida com Vue 3 & TypeScript</p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.dashboard-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f8fafc;
}

/* Sidebar Moderna com Navy Profundo */
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 270px;
  background: linear-gradient(180deg, #0b1329 0%, #0f172a 100%);
  color: #f1f5f9;
  display: flex;
  flex-direction: column;
  z-index: 50;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
}

.sidebar-header {
  padding: 1.5rem 1.4rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.brand-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%);
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(79, 70, 229, 0.45);
}

.brand-text h2 {
  font-size: 1.15rem;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
  letter-spacing: -0.02em;
}

.brand-subtitle {
  font-size: 0.72rem;
  color: #94a3b8;
  letter-spacing: 0.02em;
}

.close-btn {
  display: none;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #94a3b8;
  padding: 0.4rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-btn:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
}

.sidebar-nav {
  flex: 1;
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-section-title {
  font-size: 0.68rem;
  font-weight: 700;
  color: #64748b;
  letter-spacing: 0.1em;
  padding: 0 0.85rem 0.6rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.8rem 1rem;
  border-radius: 10px;
  color: #94a3b8;
  font-size: 0.92rem;
  font-weight: 500;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  text-decoration: none;
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.06);
  color: #ffffff;
  transform: translateX(3px);
}

.nav-item.router-link-exact-active {
  background: linear-gradient(90deg, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0.05) 100%);
  color: #818cf8;
  font-weight: 600;
  border-left: 3px solid #6366f1;
}

.nav-icon {
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.nav-item:hover .nav-icon {
  transform: scale(1.1);
}

.sidebar-footer {
  padding: 1.25rem 1.4rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #94a3b8;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.pulse-dot {
  position: relative;
  width: 8px;
  height: 8px;
  background-color: #10b981;
  border-radius: 50%;
}

.pulse-dot::after {
  content: '';
  position: absolute;
  top: -3px;
  left: -3px;
  right: -3px;
  bottom: -3px;
  border-radius: 50%;
  border: 2px solid rgba(16, 185, 129, 0.5);
  animation: radar 2s infinite ease-out;
}

@keyframes radar {
  0% {
    transform: scale(0.6);
    opacity: 1;
  }
  100% {
    transform: scale(2.2);
    opacity: 0;
  }
}

.version-label {
  background: rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
  padding: 0.2rem 0.55rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 600;
}

/* Área de Conteúdo */
.main-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin-left: 270px;
}

.topbar {
  background-color: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  padding: 1.1rem 2.2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 20;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.hamburger-btn {
  display: none;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 0.45rem;
  cursor: pointer;
  color: #334155;
  transition: all 0.2s ease;
}

.hamburger-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.title-group {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 1.35rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  letter-spacing: -0.02em;
}

.page-caption {
  font-size: 0.78rem;
  color: #64748b;
  margin-top: 0.15rem;
}

.topbar-right {
  display: flex;
  align-items: center;
}

.current-date-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 0.45rem 0.9rem;
  border-radius: 9999px;
  color: #475569;
  font-size: 0.82rem;
  font-weight: 500;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.current-date {
  text-transform: capitalize;
}

.page-content {
  flex: 1;
  padding: 2.2rem;
  max-width: 1360px;
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
}

.app-footer {
  padding: 1.35rem;
  text-align: center;
  font-size: 0.82rem;
  color: #94a3b8;
  border-top: 1px solid #e2e8f0;
  background: #ffffff;
}

/* Transições e Responsividade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 860px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .sidebar.sidebar-open {
    transform: translateX(0);
  }

  .close-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .main-wrapper {
    margin-left: 0;
  }

  .hamburger-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .topbar {
    padding: 0.9rem 1.2rem;
  }

  .page-title {
    font-size: 1.15rem;
  }

  .page-caption {
    display: none;
  }

  .page-content {
    padding: 1.2rem;
  }

  .sidebar-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(4px);
    z-index: 40;
  }
}
</style>
