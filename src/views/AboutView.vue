<script setup lang="ts">
import {
  Sparkles,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldCheck,
  TrendingUp,
} from 'lucide-vue-next'
</script>

<template>
  <div class="about-container">
    <div class="about-card hero-card">
      <div class="hero-badge">
        <Sparkles :size="16" />
        <span>FinanControl v2.0 Pro</span>
      </div>
      <h2>Gestão Financeira Pessoal Inteligente</h2>
      <p class="hero-lead">
        Esta aplicação foi desenvolvida com <strong>Vue 3</strong>, <strong>TypeScript</strong> e
        <strong>Vite</strong> como uma solução completa, responsiva e moderna para acompanhamento em tempo real do seu fluxo financeiro.
      </p>
    </div>

    <div class="grid-cards">
      <div class="about-card feature-card">
        <div class="card-icon-header">
          <div class="icon-circle primary">
            <TrendingUp :size="20" />
          </div>
          <h3>Recursos do Sistema</h3>
        </div>
        <ul class="features-list">
          <li>
            <CheckCircle2 :size="18" class="feature-check" />
            <div>
              <strong>Cálculos em Tempo Real:</strong>
              <p>Saldo acumulado, receitas e despesas calculados reativamente com animação fluida nos valores.</p>
            </div>
          </li>
          <li>
            <CheckCircle2 :size="18" class="feature-check" />
            <div>
              <strong>Classificação Inteligente:</strong>
              <p>Categorização clara por tipo (alimentação, moradia, salário, lazer e muito mais).</p>
            </div>
          </li>
          <li>
            <CheckCircle2 :size="18" class="feature-check" />
            <div>
              <strong>Persistência Automática:</strong>
              <p>Seus dados permanecem seguros salvos localmente no seu navegador via LocalStorage.</p>
            </div>
          </li>
          <li>
            <CheckCircle2 :size="18" class="feature-check" />
            <div>
              <strong>Filtros e Busca Instantânea:</strong>
              <p>Pesquise por descrição ou categoria e filtre rapidamente entre todas, receitas ou saídas.</p>
            </div>
          </li>
        </ul>
      </div>

      <div class="about-card tech-card">
        <div class="card-icon-header">
          <div class="icon-circle indigo">
            <Cpu :size="20" />
          </div>
          <h3>Stack Tecnológica</h3>
        </div>
        <div class="tech-grid">
          <div class="tech-item">
            <Layers :size="20" class="tech-icon" />
            <div class="tech-info">
              <span class="tech-title">Vue 3 Composition API</span>
              <span class="tech-desc">Reatividade granular e composables modulares</span>
            </div>
          </div>
          <div class="tech-item">
            <ShieldCheck :size="20" class="tech-icon" />
            <div class="tech-info">
              <span class="tech-title">TypeScript</span>
              <span class="tech-desc">Tipagem estática rigorosa para dados financeiros</span>
            </div>
          </div>
          <div class="tech-item">
            <Sparkles :size="20" class="tech-icon" />
            <div class="tech-info">
              <span class="tech-title">Vite & Modern CSS</span>
              <span class="tech-desc">Build ultrarrápido, animações em 60fps</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  max-width: 960px;
  margin: 0 auto;
}

.about-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 2rem;
  border: 1px solid rgba(226, 232, 240, 0.8);
  box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02);
}

.hero-card {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  border-left: 4px solid #6366f1;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: #e0e7ff;
  color: #4338ca;
  padding: 0.35rem 0.8rem;
  border-radius: 9999px;
  font-size: 0.8rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

h2 {
  font-size: 1.6rem;
  color: #0f172a;
  letter-spacing: -0.02em;
  margin: 0 0 0.75rem;
  font-weight: 700;
}

.hero-lead {
  font-size: 1.02rem;
  color: #475569;
  line-height: 1.6;
  margin: 0;
}

.grid-cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 768px) {
  .grid-cards {
    grid-template-columns: 1.2fr 0.8fr;
  }
}

.card-icon-header {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin-bottom: 1.5rem;
}

.icon-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
}

.icon-circle.primary {
  background: #eff6ff;
  color: #3b82f6;
}

.icon-circle.indigo {
  background: #e0e7ff;
  color: #6366f1;
}

h3 {
  font-size: 1.15rem;
  color: #0f172a;
  margin: 0;
  font-weight: 700;
}

.features-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.features-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
}

.feature-check {
  color: #10b981;
  flex-shrink: 0;
  margin-top: 0.2rem;
}

.features-list strong {
  color: #1e293b;
  font-size: 0.95rem;
}

.features-list p {
  color: #64748b;
  font-size: 0.88rem;
  margin: 0.2rem 0 0;
  line-height: 1.5;
}

.tech-grid {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.tech-item {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.95rem 1.1rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  transition: all 0.2s ease;
}

.tech-item:hover {
  background: #ffffff;
  border-color: #cbd5e1;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.tech-icon {
  color: #6366f1;
  flex-shrink: 0;
}

.tech-info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.tech-title {
  font-size: 0.92rem;
  font-weight: 600;
  color: #0f172a;
}

.tech-desc {
  font-size: 0.78rem;
  color: #64748b;
}
</style>
