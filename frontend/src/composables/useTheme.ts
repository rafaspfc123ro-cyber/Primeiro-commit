import { ref, computed } from 'vue'

export type ThemeMode = 'dark' | 'amoled' | 'light'
export type BalanceScaleId = 'critical' | 'warning' | 'moderate' | 'good' | 'excellent'

export interface BalanceScaleOption {
  id: BalanceScaleId
  name: string
  rangeLabel: string
  badgeLabel: string
  color: string
  colorLight: string
  colorDark: string
  gradient: string
  glow: string
  subtle: string
  border: string
  cardBorder: string
  cardTintDark: string
  cardTintAmoled: string
  cardTintLight: string
  surfaceTintDark: string
  surfaceTintAmoled: string
  surfaceTintLight: string
  appBgDark: string
  shellBgDark: string
  appBgLight: string
  shellBgLight: string
  elevatedDark: string
  elevatedAmoled: string
  elevatedLight: string
  glassDark: string
  glassAmoled: string
  glassLight: string
}

export const BALANCE_SCALES: BalanceScaleOption[] = [
  {
    id: 'critical',
    name: 'Crítico (Negativo)',
    rangeLabel: 'Abaixo de R$ 0',
    badgeLabel: 'No Vermelho',
    color: '#e11d48',
    colorLight: '#fb7185',
    colorDark: '#9f1239',
    gradient: 'linear-gradient(135deg, #e11d48, #be123c)',
    glow: 'rgba(225, 29, 72, 0.45)',
    subtle: 'rgba(225, 29, 72, 0.16)',
    border: 'rgba(225, 29, 72, 0.38)',
    cardBorder: 'rgba(225, 29, 72, 0.24)',
    cardTintDark: 'linear-gradient(135deg, #240f16 0%, #5c1026 55%, #170d12 100%)',
    cardTintAmoled: 'linear-gradient(135deg, #10060a 0%, #3d0818 60%, #000000 100%)',
    cardTintLight: 'linear-gradient(135deg, #ffffff 0%, #ffe4e6 55%, #fff1f2 100%)',
    surfaceTintDark: 'linear-gradient(145deg, #241017 0%, #160c10 100%)',
    surfaceTintAmoled: 'linear-gradient(145deg, #14070b 0%, #060304 100%)',
    surfaceTintLight: 'linear-gradient(145deg, #ffffff 0%, #fff1f2 100%)',
    appBgDark: '#16080d',
    shellBgDark: '#0a0306',
    appBgLight: '#fff1f2',
    shellBgLight: '#ffe4e6',
    elevatedDark: '#36131f',
    elevatedAmoled: '#210a12',
    elevatedLight: '#ffe4e6',
    glassDark: 'rgba(28, 10, 17, 0.92)',
    glassAmoled: 'rgba(15, 5, 8, 0.95)',
    glassLight: 'rgba(255, 255, 255, 0.92)',
  },
  {
    id: 'warning',
    name: 'Alerta (Baixo)',
    rangeLabel: 'R$ 0 a R$ 499',
    badgeLabel: 'Margem Baixa',
    color: '#ea580c',
    colorLight: '#fb923c',
    colorDark: '#c2410c',
    gradient: 'linear-gradient(135deg, #ea580c, #f97316)',
    glow: 'rgba(234, 88, 12, 0.45)',
    subtle: 'rgba(234, 88, 12, 0.16)',
    border: 'rgba(234, 88, 12, 0.38)',
    cardBorder: 'rgba(234, 88, 12, 0.24)',
    cardTintDark: 'linear-gradient(135deg, #21140d 0%, #4d1907 55%, #16100e 100%)',
    cardTintAmoled: 'linear-gradient(135deg, #0e0906 0%, #2e0f05 60%, #000000 100%)',
    cardTintLight: 'linear-gradient(135deg, #ffffff 0%, #ffedd5 55%, #fff7ed 100%)',
    surfaceTintDark: 'linear-gradient(145deg, #24150e 0%, #17100e 100%)',
    surfaceTintAmoled: 'linear-gradient(145deg, #140a06 0%, #060404 100%)',
    surfaceTintLight: 'linear-gradient(145deg, #ffffff 0%, #fff7ed 100%)',
    appBgDark: '#140b07',
    shellBgDark: '#0a0503',
    appBgLight: '#fff7ed',
    shellBgLight: '#ffedd5',
    elevatedDark: '#321c12',
    elevatedAmoled: '#1f100a',
    elevatedLight: '#ffedd5',
    glassDark: 'rgba(28, 16, 11, 0.92)',
    glassAmoled: 'rgba(14, 7, 4, 0.95)',
    glassLight: 'rgba(255, 255, 255, 0.92)',
  },
  {
    id: 'moderate',
    name: 'Moderado (Equilíbrio)',
    rangeLabel: 'R$ 500 a R$ 1.499',
    badgeLabel: 'Equilíbrio',
    color: '#d97706',
    colorLight: '#fbbf24',
    colorDark: '#92400e',
    gradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
    glow: 'rgba(217, 119, 6, 0.45)',
    subtle: 'rgba(217, 119, 6, 0.16)',
    border: 'rgba(217, 119, 6, 0.38)',
    cardBorder: 'rgba(217, 119, 6, 0.24)',
    cardTintDark: 'linear-gradient(135deg, #20180b 0%, #4d3206 55%, #16120c 100%)',
    cardTintAmoled: 'linear-gradient(135deg, #0d0a04 0%, #2e1e03 60%, #000000 100%)',
    cardTintLight: 'linear-gradient(135deg, #ffffff 0%, #fef3c7 55%, #fffbeb 100%)',
    surfaceTintDark: 'linear-gradient(145deg, #22190c 0%, #16120c 100%)',
    surfaceTintAmoled: 'linear-gradient(145deg, #130e05 0%, #060503 100%)',
    surfaceTintLight: 'linear-gradient(145deg, #ffffff 0%, #fffbeb 100%)',
    appBgDark: '#140f06',
    shellBgDark: '#0a0702',
    appBgLight: '#fffbeb',
    shellBgLight: '#fef3c7',
    elevatedDark: '#30220d',
    elevatedAmoled: '#1e1507',
    elevatedLight: '#fef3c7',
    glassDark: 'rgba(26, 20, 9, 0.92)',
    glassAmoled: 'rgba(13, 10, 4, 0.95)',
    glassLight: 'rgba(255, 255, 255, 0.92)',
  },
  {
    id: 'good',
    name: 'Bom (Positivo)',
    rangeLabel: 'R$ 1.500 a R$ 2.999',
    badgeLabel: 'Saldo Bom',
    color: '#0284c7',
    colorLight: '#38bdf8',
    colorDark: '#0369a1',
    gradient: 'linear-gradient(135deg, #0284c7, #38bdf8)',
    glow: 'rgba(2, 132, 199, 0.45)',
    subtle: 'rgba(2, 132, 199, 0.16)',
    border: 'rgba(56, 189, 248, 0.38)',
    cardBorder: 'rgba(56, 189, 248, 0.24)',
    cardTintDark: 'linear-gradient(135deg, #0f1b2d 0%, #0c4a6e 55%, #0c1624 100%)',
    cardTintAmoled: 'linear-gradient(135deg, #070a0f 0%, #052e46 60%, #000000 100%)',
    cardTintLight: 'linear-gradient(135deg, #ffffff 0%, #e0f2fe 55%, #f0f9ff 100%)',
    surfaceTintDark: 'linear-gradient(145deg, #0e2036 0%, #0b1523 100%)',
    surfaceTintAmoled: 'linear-gradient(145deg, #06111e 0%, #04060a 100%)',
    surfaceTintLight: 'linear-gradient(145deg, #ffffff 0%, #f0f9ff 100%)',
    appBgDark: '#07101c',
    shellBgDark: '#03080f',
    appBgLight: '#f0f9ff',
    shellBgLight: '#dbeafe',
    elevatedDark: '#132b47',
    elevatedAmoled: '#0b1829',
    elevatedLight: '#e0f2fe',
    glassDark: 'rgba(10, 22, 38, 0.92)',
    glassAmoled: 'rgba(4, 10, 18, 0.95)',
    glassLight: 'rgba(255, 255, 255, 0.92)',
  },
  {
    id: 'excellent',
    name: 'Excelente (Folga)',
    rangeLabel: 'R$ 3.000 ou mais',
    badgeLabel: 'Folga Saudável',
    color: '#059669',
    colorLight: '#34d399',
    colorDark: '#047857',
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
    glow: 'rgba(16, 185, 129, 0.45)',
    subtle: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(16, 185, 129, 0.38)',
    cardBorder: 'rgba(16, 185, 129, 0.24)',
    cardTintDark: 'linear-gradient(135deg, #0e1f1b 0%, #064e3b 55%, #0c1816 100%)',
    cardTintAmoled: 'linear-gradient(135deg, #070c0b 0%, #042f24 60%, #000000 100%)',
    cardTintLight: 'linear-gradient(135deg, #ffffff 0%, #d1fae5 55%, #ecfdf5 100%)',
    surfaceTintDark: 'linear-gradient(145deg, #0d231d 0%, #0b1715 100%)',
    surfaceTintAmoled: 'linear-gradient(145deg, #061410 0%, #040706 100%)',
    surfaceTintLight: 'linear-gradient(145deg, #ffffff 0%, #ecfdf5 100%)',
    appBgDark: '#06120f',
    shellBgDark: '#020907',
    appBgLight: '#ecfdf5',
    shellBgLight: '#d1fae5',
    elevatedDark: '#122f27',
    elevatedAmoled: '#0b1d17',
    elevatedLight: '#d1fae5',
    glassDark: 'rgba(9, 25, 21, 0.92)',
    glassAmoled: 'rgba(4, 14, 11, 0.95)',
    glassLight: 'rgba(255, 255, 255, 0.92)',
  },
]

const STORAGE_THEME_MODE_KEY = 'financontrol_theme_mode'

const currentMode = ref<ThemeMode>('dark')
const currentScaleId = ref<BalanceScaleId>('warning')
const isThemeModalOpen = ref(false)

export function resolveBalanceScaleId(balance: number): BalanceScaleId {
  if (balance < 0) return 'critical'
  if (balance < 500) return 'warning'
  if (balance < 1500) return 'moderate'
  if (balance < 3000) return 'good'
  return 'excellent'
}

const currentScale = computed<BalanceScaleOption>(() => {
  return BALANCE_SCALES.find((s) => s.id === currentScaleId.value) || BALANCE_SCALES[1]!
})

function applyThemeVariables() {
  if (typeof document === 'undefined') return
  const root = document.documentElement

  root.setAttribute('data-theme', currentMode.value)
  root.setAttribute('data-scale', currentScaleId.value)

  const scale = currentScale.value

  root.style.setProperty('--color-primary', scale.color)
  root.style.setProperty('--color-primary-light', scale.colorLight)
  root.style.setProperty('--color-primary-dark', scale.colorDark)
  root.style.setProperty('--primary-gradient', scale.gradient)
  root.style.setProperty('--primary-glow', scale.glow)
  root.style.setProperty('--primary-subtle', scale.subtle)
  root.style.setProperty('--primary-border', scale.border)
  root.style.setProperty('--card-border', scale.cardBorder)
  root.style.setProperty('--border-highlight', scale.border)
  root.style.setProperty('--card-glow-bg', `radial-gradient(circle, ${scale.glow} 0%, transparent 70%)`)

  let cardTint = scale.cardTintDark
  let surfaceTint = scale.surfaceTintDark
  if (currentMode.value === 'amoled') {
    cardTint = scale.cardTintAmoled
    surfaceTint = scale.surfaceTintAmoled
  } else if (currentMode.value === 'light') {
    cardTint = scale.cardTintLight
    surfaceTint = scale.surfaceTintLight
  }

  root.style.setProperty('--account-card-bg', cardTint)
  root.style.setProperty('--card-tinted-bg', surfaceTint)

  const themeMeta = document.querySelector('meta[name="theme-color"]')
  let metaColor = scale.appBgDark

  if (currentMode.value === 'light') {
    metaColor = scale.appBgLight
    root.style.setProperty('--bg-app-shell', scale.shellBgLight)
    root.style.setProperty('--bg-app', scale.appBgLight)
    root.style.setProperty('--bg-surface', '#ffffff')
    root.style.setProperty('--bg-modal', '#ffffff')
    root.style.setProperty('--bg-surface-elevated', scale.elevatedLight)
    root.style.setProperty('--bg-surface-glass', scale.glassLight)
    root.style.setProperty('--bg-row-subtle', 'rgba(15, 23, 42, 0.03)')
    root.style.setProperty('--text-primary', '#0f172a')
    root.style.setProperty('--text-secondary', '#475569')
    root.style.setProperty('--text-muted', '#64748b')
    root.style.setProperty('--border-subtle', 'rgba(15, 23, 42, 0.08)')
    root.style.setProperty('--card-shadow', `0 6px 20px -2px rgba(15, 23, 42, 0.08), 0 0 0 1px ${scale.cardBorder}`)
    root.style.setProperty('--date-scheme', 'light')
  } else if (currentMode.value === 'amoled') {
    metaColor = '#000000'
    root.style.setProperty('--bg-app-shell', '#000000')
    root.style.setProperty('--bg-app', '#000000')
    root.style.setProperty('--bg-surface', '#09090b')
    root.style.setProperty('--bg-modal', '#08080b')
    root.style.setProperty('--bg-surface-elevated', scale.elevatedAmoled)
    root.style.setProperty('--bg-surface-glass', scale.glassAmoled)
    root.style.setProperty('--bg-row-subtle', 'rgba(255, 255, 255, 0.03)')
    root.style.setProperty('--text-primary', '#ffffff')
    root.style.setProperty('--text-secondary', '#a1a1aa')
    root.style.setProperty('--text-muted', '#71717a')
    root.style.setProperty('--border-subtle', 'rgba(255, 255, 255, 0.1)')
    root.style.setProperty('--card-shadow', `0 10px 30px rgba(0, 0, 0, 0.85)`)
    root.style.setProperty('--date-scheme', 'dark')
  } else {
    root.style.setProperty('--bg-app-shell', scale.shellBgDark)
    root.style.setProperty('--bg-app', scale.appBgDark)
    root.style.setProperty('--bg-surface', scale.appBgDark)
    root.style.setProperty('--bg-modal', scale.appBgDark)
    root.style.setProperty('--bg-surface-elevated', scale.elevatedDark)
    root.style.setProperty('--bg-surface-glass', scale.glassDark)
    root.style.setProperty('--bg-row-subtle', 'rgba(255, 255, 255, 0.03)')
    root.style.setProperty('--text-primary', '#f8fafc')
    root.style.setProperty('--text-secondary', '#94a3b8')
    root.style.setProperty('--text-muted', '#64748b')
    root.style.setProperty('--border-subtle', 'rgba(255, 255, 255, 0.08)')
    root.style.setProperty('--card-shadow', '0 14px 36px -4px rgba(0, 0, 0, 0.55)')
    root.style.setProperty('--date-scheme', 'dark')
  }

  if (themeMeta) {
    themeMeta.setAttribute('content', metaColor)
  }
}

async function syncThemeFromApi() {
  try {
    const res = await fetch('/api/settings')
    if (!res.ok) return
    const data = await res.json()
    if (data.themeMode && ['dark', 'amoled', 'light'].includes(data.themeMode)) {
      currentMode.value = data.themeMode
      localStorage.setItem(STORAGE_THEME_MODE_KEY, data.themeMode)
      applyThemeVariables()
    }
  } catch (e) {
    // ignore offline
  }
}

async function persistThemeToApi(payload: Record<string, string>) {
  try {
    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch (e) {
    // ignore offline
  }
}

export function useTheme() {
  function initTheme() {
    try {
      const savedMode = localStorage.getItem(STORAGE_THEME_MODE_KEY) as ThemeMode
      if (savedMode && ['dark', 'amoled', 'light'].includes(savedMode)) {
        currentMode.value = savedMode
      }
    } catch (e) {
      // Ignora erro de localStorage
    }
    applyThemeVariables()
    syncThemeFromApi()
  }

  function setMode(mode: ThemeMode) {
    currentMode.value = mode
    try {
      localStorage.setItem(STORAGE_THEME_MODE_KEY, mode)
    } catch (e) {
      // ignore
    }
    applyThemeVariables()
    persistThemeToApi({ themeMode: mode })
  }

  function syncAccentByBalance(balance: number) {
    const nextScale = resolveBalanceScaleId(balance)
    if (currentScaleId.value !== nextScale) {
      currentScaleId.value = nextScale
    }
    applyThemeVariables()
  }

  return {
    currentMode,
    currentScaleId,
    currentScale,
    balanceScales: BALANCE_SCALES,
    isThemeModalOpen,
    initTheme,
    syncThemeFromApi,
    setMode,
    syncAccentByBalance,
  }
}
