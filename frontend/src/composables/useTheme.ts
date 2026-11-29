import { ref, computed } from 'vue'
import { getAuthToken, getAuthHeaders } from './useAuth'

export type ThemeMode = 'dark' | 'amoled' | 'light'
export type BalanceScaleId = 'critical' | 'warning' | 'moderate' | 'good' | 'excellent'
export type AccentColorId = 'slate' | 'indigo' | 'blue' | 'emerald' | 'purple' | 'rose' | 'amber'

export interface AccentColorOption {
  id: AccentColorId
  name: string
  color: string
  colorDark: string
  colorLightDarkMode: string
  gradient: string
  gradientDarkMode: string
  glow: string
  subtleLight: string
  subtleDark: string
  borderLight: string
  borderDark: string
}

export const ACCENT_COLORS: AccentColorOption[] = [
  {
    id: 'slate',
    name: 'Neutro (Grafite)',
    color: '#334155',
    colorDark: '#1e293b',
    colorLightDarkMode: '#94a3b8',
    gradient: 'linear-gradient(135deg, #334155 0%, #1e293b 100%)',
    gradientDarkMode: 'linear-gradient(135deg, #475569 0%, #334155 100%)',
    glow: 'rgba(15, 23, 42, 0.24)',
    subtleLight: 'rgba(15, 23, 42, 0.07)',
    subtleDark: 'rgba(255, 255, 255, 0.09)',
    borderLight: 'rgba(15, 23, 42, 0.16)',
    borderDark: 'rgba(255, 255, 255, 0.16)',
  },
  {
    id: 'indigo',
    name: 'Índigo',
    color: '#4f46e5',
    colorDark: '#4338ca',
    colorLightDarkMode: '#818cf8',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
    gradientDarkMode: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
    glow: 'rgba(99, 102, 241, 0.35)',
    subtleLight: 'rgba(99, 102, 241, 0.1)',
    subtleDark: 'rgba(99, 102, 241, 0.18)',
    borderLight: 'rgba(99, 102, 241, 0.25)',
    borderDark: 'rgba(129, 140, 248, 0.35)',
  },
  {
    id: 'blue',
    name: 'Azul',
    color: '#2563eb',
    colorDark: '#1d4ed8',
    colorLightDarkMode: '#60a5fa',
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    gradientDarkMode: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    glow: 'rgba(37, 99, 235, 0.35)',
    subtleLight: 'rgba(37, 99, 235, 0.1)',
    subtleDark: 'rgba(59, 130, 246, 0.18)',
    borderLight: 'rgba(37, 99, 235, 0.25)',
    borderDark: 'rgba(96, 165, 250, 0.35)',
  },
  {
    id: 'emerald',
    name: 'Esmeralda',
    color: '#059669',
    colorDark: '#047857',
    colorLightDarkMode: '#34d399',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    gradientDarkMode: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    glow: 'rgba(16, 185, 129, 0.35)',
    subtleLight: 'rgba(16, 185, 129, 0.1)',
    subtleDark: 'rgba(16, 185, 129, 0.18)',
    borderLight: 'rgba(5, 150, 105, 0.25)',
    borderDark: 'rgba(52, 211, 153, 0.35)',
  },
  {
    id: 'purple',
    name: 'Roxo',
    color: '#7c3aed',
    colorDark: '#6d28d9',
    colorLightDarkMode: '#a78bfa',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    gradientDarkMode: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    glow: 'rgba(124, 58, 237, 0.35)',
    subtleLight: 'rgba(124, 58, 237, 0.1)',
    subtleDark: 'rgba(139, 92, 246, 0.18)',
    borderLight: 'rgba(124, 58, 237, 0.25)',
    borderDark: 'rgba(167, 139, 250, 0.35)',
  },
  {
    id: 'rose',
    name: 'Rosa',
    color: '#e11d48',
    colorDark: '#be123c',
    colorLightDarkMode: '#fb7185',
    gradient: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
    gradientDarkMode: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
    glow: 'rgba(225, 29, 72, 0.35)',
    subtleLight: 'rgba(225, 29, 72, 0.1)',
    subtleDark: 'rgba(244, 63, 94, 0.18)',
    borderLight: 'rgba(225, 29, 72, 0.25)',
    borderDark: 'rgba(251, 113, 133, 0.35)',
  },
  {
    id: 'amber',
    name: 'Laranja',
    color: '#ea580c',
    colorDark: '#c2410c',
    colorLightDarkMode: '#fb923c',
    gradient: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
    gradientDarkMode: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
    glow: 'rgba(234, 88, 12, 0.35)',
    subtleLight: 'rgba(234, 88, 12, 0.1)',
    subtleDark: 'rgba(249, 115, 22, 0.18)',
    borderLight: 'rgba(234, 88, 12, 0.25)',
    borderDark: 'rgba(251, 146, 60, 0.35)',
  },
]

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
const STORAGE_ACCENT_KEY = 'financontrol_accent_color'

const currentMode = ref<ThemeMode>('light')
const currentScaleId = ref<BalanceScaleId>('warning')
const currentAccentId = ref<AccentColorId>('slate')
const isThemeModalOpen = ref(false)

const currentAccent = computed<AccentColorOption>(() => {
  return ACCENT_COLORS.find((a) => a.id === currentAccentId.value) || ACCENT_COLORS[0]!
})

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
  const isDark = currentMode.value === 'dark' || currentMode.value === 'amoled'

  root.setAttribute('data-theme', isDark ? 'dark' : 'light')
  root.setAttribute('data-scale', currentScaleId.value)

  const scale = currentScale.value
  const accent = currentAccent.value

  // Cor dinâmica exclusiva dos cards de valores conforme situação do saldo
  root.style.setProperty(
    '--account-card-gradient',
    `linear-gradient(135deg, ${scale.color} 0%, ${scale.colorDark} 100%)`
  )
  root.style.setProperty('--account-card-glow', scale.glow)
  root.style.setProperty('--card-glow-bg', `radial-gradient(circle, ${scale.glow} 0%, transparent 70%)`)

  const themeMeta = document.querySelector('meta[name="theme-color"]')

  if (isDark) {
    // Ícones, botões e controles do app conforme cor escolhida pelo usuário (modo noturno)
    root.style.setProperty('--color-primary', accent.colorLightDarkMode)
    root.style.setProperty('--color-primary-light', accent.colorLightDarkMode)
    root.style.setProperty('--color-primary-dark', accent.colorDark)
    root.style.setProperty('--primary-gradient', accent.gradientDarkMode)
    root.style.setProperty('--primary-glow', accent.glow)
    root.style.setProperty('--primary-subtle', accent.subtleDark)
    root.style.setProperty('--primary-border', accent.borderDark)
    root.style.setProperty('--border-highlight', accent.borderDark)

    root.style.setProperty('--account-card-bg', scale.cardTintDark)
    root.style.setProperty('--card-tinted-bg', '#121221')
    root.style.setProperty('--card-border', 'rgba(255, 255, 255, 0.1)')
    root.style.setProperty('--bg-app-shell', '#05050b')
    root.style.setProperty('--bg-app', '#0b0a18')
    root.style.setProperty('--bg-surface', '#121221')
    root.style.setProperty('--bg-modal', '#121221')
    root.style.setProperty('--bg-surface-elevated', '#1c1b30')
    root.style.setProperty('--bg-surface-glass', 'rgba(15, 14, 28, 0.92)')
    root.style.setProperty('--bg-row-subtle', 'rgba(255, 255, 255, 0.04)')
    root.style.setProperty('--text-primary', '#f8fafc')
    root.style.setProperty('--text-secondary', '#94a3b8')
    root.style.setProperty('--text-muted', '#64748b')
    root.style.setProperty('--border-subtle', 'rgba(255, 255, 255, 0.08)')
    root.style.setProperty('--card-shadow', '0 14px 36px -4px rgba(0, 0, 0, 0.55)')
    root.style.setProperty('--date-scheme', 'dark')
    if (themeMeta) themeMeta.setAttribute('content', '#0b0a18')
  } else {
    // Ícones, botões e controles do app conforme cor escolhida pelo usuário (modo claro)
    root.style.setProperty('--color-primary', accent.color)
    root.style.setProperty('--color-primary-light', accent.color)
    root.style.setProperty('--color-primary-dark', accent.colorDark)
    root.style.setProperty('--primary-gradient', accent.gradient)
    root.style.setProperty('--primary-glow', accent.glow)
    root.style.setProperty('--primary-subtle', accent.subtleLight)
    root.style.setProperty('--primary-border', accent.borderLight)
    root.style.setProperty('--border-highlight', accent.borderLight)

    // Modo claro: app branco e apenas os cards dos valores recebem cor
    root.style.setProperty('--account-card-bg', scale.cardTintLight)
    root.style.setProperty('--card-tinted-bg', '#ffffff')
    root.style.setProperty('--card-border', 'rgba(15, 23, 42, 0.09)')
    root.style.setProperty('--bg-app-shell', '#f1f5f9')
    root.style.setProperty('--bg-app', '#ffffff')
    root.style.setProperty('--bg-surface', '#ffffff')
    root.style.setProperty('--bg-modal', '#ffffff')
    root.style.setProperty('--bg-surface-elevated', '#f8fafc')
    root.style.setProperty('--bg-surface-glass', 'rgba(255, 255, 255, 0.94)')
    root.style.setProperty('--bg-row-subtle', 'rgba(15, 23, 42, 0.03)')
    root.style.setProperty('--text-primary', '#0f172a')
    root.style.setProperty('--text-secondary', '#475569')
    root.style.setProperty('--text-muted', '#64748b')
    root.style.setProperty('--border-subtle', 'rgba(15, 23, 42, 0.08)')
    root.style.setProperty('--card-shadow', '0 6px 20px -2px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(15, 23, 42, 0.06)')
    root.style.setProperty('--date-scheme', 'light')
    if (themeMeta) themeMeta.setAttribute('content', '#ffffff')
  }
}

async function syncThemeFromApi() {
  if (!getAuthToken()) return
  try {
    const res = await fetch('/api/settings', {
      headers: getAuthHeaders(),
    })
    if (!res.ok) return
    const data = await res.json()
    if (data.themeMode && ['dark', 'amoled', 'light'].includes(data.themeMode)) {
      currentMode.value = data.themeMode
      localStorage.setItem(STORAGE_THEME_MODE_KEY, data.themeMode)
    }
    if (data.accentColor && ACCENT_COLORS.some((a) => a.id === data.accentColor)) {
      currentAccentId.value = data.accentColor
      localStorage.setItem(STORAGE_ACCENT_KEY, data.accentColor)
    }
    applyThemeVariables()
  } catch (e) {
    // ignore offline
  }
}

async function persistThemeToApi(payload: Record<string, string>) {
  if (!getAuthToken()) return
  try {
    await fetch('/api/settings', {
      method: 'PUT',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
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
      const savedAccent = localStorage.getItem(STORAGE_ACCENT_KEY) as AccentColorId
      if (savedAccent && ACCENT_COLORS.some((a) => a.id === savedAccent)) {
        currentAccentId.value = savedAccent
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

  function setAccentColor(accentId: AccentColorId) {
    currentAccentId.value = accentId
    try {
      localStorage.setItem(STORAGE_ACCENT_KEY, accentId)
    } catch {
      // ignore
    }
    applyThemeVariables()
    persistThemeToApi({ accentColor: accentId })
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
    currentAccentId,
    currentAccent,
    accentColors: ACCENT_COLORS,
    balanceScales: BALANCE_SCALES,
    isThemeModalOpen,
    initTheme,
    syncThemeFromApi,
    setMode,
    setAccentColor,
    syncAccentByBalance,
  }
}
