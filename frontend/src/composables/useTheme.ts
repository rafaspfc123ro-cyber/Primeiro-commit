import { ref } from 'vue'

export type ThemeMode = 'dark' | 'amoled' | 'light'
export type ThemeAccent = 'purple' | 'green' | 'blue' | 'orange' | 'pink' | 'cyan'

export interface AccentOption {
  id: ThemeAccent
  name: string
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

export const ACCENT_OPTIONS: AccentOption[] = [
  {
    id: 'purple',
    name: 'Roxo Nubank',
    color: '#8b5cf6',
    colorLight: '#a78bfa',
    colorDark: '#6d28d9',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    glow: 'rgba(139, 92, 246, 0.45)',
    subtle: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(139, 92, 246, 0.38)',
    cardBorder: 'rgba(139, 92, 246, 0.24)',
    cardTintDark: 'linear-gradient(135deg, #151428 0%, #241b54 55%, #111328 100%)',
    cardTintAmoled: 'linear-gradient(135deg, #09090b 0%, #1c1238 60%, #000000 100%)',
    cardTintLight: 'linear-gradient(135deg, #ffffff 0%, #ede9fe 55%, #f5f3ff 100%)',
    surfaceTintDark: 'linear-gradient(145deg, #16142c 0%, #111324 100%)',
    surfaceTintAmoled: 'linear-gradient(145deg, #0d0a18 0%, #060609 100%)',
    surfaceTintLight: 'linear-gradient(145deg, #ffffff 0%, #f5f3ff 100%)',
    appBgDark: '#0b0a18',
    shellBgDark: '#05040d',
    appBgLight: '#f3f0ff',
    shellBgLight: '#e4ddff',
    elevatedDark: '#1f1c3a',
    elevatedAmoled: '#141122',
    elevatedLight: '#ede9fe',
    glassDark: 'rgba(17, 15, 36, 0.92)',
    glassAmoled: 'rgba(8, 6, 15, 0.95)',
    glassLight: 'rgba(255, 255, 255, 0.92)',
  },
  {
    id: 'green',
    name: 'Verde Esmeralda',
    color: '#10b981',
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
  {
    id: 'blue',
    name: 'Azul Safira',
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
    id: 'orange',
    name: 'Laranja Sunset',
    color: '#f97316',
    colorLight: '#fb923c',
    colorDark: '#c2410c',
    gradient: 'linear-gradient(135deg, #ea580c, #f59e0b)',
    glow: 'rgba(249, 115, 22, 0.45)',
    subtle: 'rgba(249, 115, 22, 0.16)',
    border: 'rgba(249, 115, 22, 0.38)',
    cardBorder: 'rgba(249, 115, 22, 0.24)',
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
    id: 'pink',
    name: 'Rosa Cyber',
    color: '#ec4899',
    colorLight: '#f472b6',
    colorDark: '#be185d',
    gradient: 'linear-gradient(135deg, #ec4899, #d946ef)',
    glow: 'rgba(236, 72, 153, 0.45)',
    subtle: 'rgba(236, 72, 153, 0.16)',
    border: 'rgba(236, 72, 153, 0.38)',
    cardBorder: 'rgba(236, 72, 153, 0.24)',
    cardTintDark: 'linear-gradient(135deg, #220f1c 0%, #590a2b 55%, #160e16 100%)',
    cardTintAmoled: 'linear-gradient(135deg, #0d070c 0%, #3a061b 60%, #000000 100%)',
    cardTintLight: 'linear-gradient(135deg, #ffffff 0%, #fce7f3 55%, #fdf2f8 100%)',
    surfaceTintDark: 'linear-gradient(145deg, #26101f 0%, #170f18 100%)',
    surfaceTintAmoled: 'linear-gradient(145deg, #140710 0%, #060306 100%)',
    surfaceTintLight: 'linear-gradient(145deg, #ffffff 0%, #fdf2f8 100%)',
    appBgDark: '#150811',
    shellBgDark: '#0a0308',
    appBgLight: '#fdf2f8',
    shellBgLight: '#fce7f3',
    elevatedDark: '#36152b',
    elevatedAmoled: '#210b19',
    elevatedLight: '#fce7f3',
    glassDark: 'rgba(29, 11, 24, 0.92)',
    glassAmoled: 'rgba(15, 5, 12, 0.95)',
    glassLight: 'rgba(255, 255, 255, 0.92)',
  },
  {
    id: 'cyan',
    name: 'Ciano Mint',
    color: '#06b6d4',
    colorLight: '#22d3ee',
    colorDark: '#0e7490',
    gradient: 'linear-gradient(135deg, #0891b2, #14b8a6)',
    glow: 'rgba(6, 182, 212, 0.45)',
    subtle: 'rgba(6, 182, 212, 0.16)',
    border: 'rgba(6, 182, 212, 0.38)',
    cardBorder: 'rgba(6, 182, 212, 0.24)',
    cardTintDark: 'linear-gradient(135deg, #0c1e24 0%, #08384a 55%, #0b161b 100%)',
    cardTintAmoled: 'linear-gradient(135deg, #060b0d 0%, #03232e 60%, #000000 100%)',
    cardTintLight: 'linear-gradient(135deg, #ffffff 0%, #cffafe 55%, #ecfeff 100%)',
    surfaceTintDark: 'linear-gradient(145deg, #0c222a 0%, #0b161b 100%)',
    surfaceTintAmoled: 'linear-gradient(145deg, #061217 0%, #030608 100%)',
    surfaceTintLight: 'linear-gradient(145deg, #ffffff 0%, #ecfeff 100%)',
    appBgDark: '#061217',
    shellBgDark: '#02080a',
    appBgLight: '#ecfeff',
    shellBgLight: '#cffafe',
    elevatedDark: '#112f3a',
    elevatedAmoled: '#091c24',
    elevatedLight: '#cffafe',
    glassDark: 'rgba(9, 24, 30, 0.92)',
    glassAmoled: 'rgba(4, 12, 16, 0.95)',
    glassLight: 'rgba(255, 255, 255, 0.92)',
  },
]

const STORAGE_THEME_MODE_KEY = 'financontrol_theme_mode'
const STORAGE_THEME_ACCENT_KEY = 'financontrol_theme_accent'

const currentMode = ref<ThemeMode>('dark')
const currentAccent = ref<ThemeAccent>('purple')
const isThemeModalOpen = ref(false)

function applyThemeVariables() {
  if (typeof document === 'undefined') return
  const root = document.documentElement

  root.setAttribute('data-theme', currentMode.value)
  root.setAttribute('data-accent', currentAccent.value)

  const accent = ACCENT_OPTIONS.find((a) => a.id === currentAccent.value) || ACCENT_OPTIONS[0]!

  root.style.setProperty('--color-primary', accent.color)
  root.style.setProperty('--color-primary-light', accent.colorLight)
  root.style.setProperty('--color-primary-dark', accent.colorDark)
  root.style.setProperty('--primary-gradient', accent.gradient)
  root.style.setProperty('--primary-glow', accent.glow)
  root.style.setProperty('--primary-subtle', accent.subtle)
  root.style.setProperty('--primary-border', accent.border)
  root.style.setProperty('--card-border', accent.cardBorder)
  root.style.setProperty('--border-highlight', accent.border)
  root.style.setProperty('--card-glow-bg', `radial-gradient(circle, ${accent.glow} 0%, transparent 70%)`)

  let cardTint = accent.cardTintDark
  let surfaceTint = accent.surfaceTintDark
  if (currentMode.value === 'amoled') {
    cardTint = accent.cardTintAmoled
    surfaceTint = accent.surfaceTintAmoled
  } else if (currentMode.value === 'light') {
    cardTint = accent.cardTintLight
    surfaceTint = accent.surfaceTintLight
  }

  root.style.setProperty('--account-card-bg', cardTint)
  root.style.setProperty('--card-tinted-bg', surfaceTint)

  const themeMeta = document.querySelector('meta[name="theme-color"]')
  let metaColor = accent.appBgDark

  if (currentMode.value === 'light') {
    metaColor = accent.appBgLight
    root.style.setProperty('--bg-app-shell', accent.shellBgLight)
    root.style.setProperty('--bg-app', accent.appBgLight)
    root.style.setProperty('--bg-surface', '#ffffff')
    root.style.setProperty('--bg-modal', '#ffffff')
    root.style.setProperty('--bg-surface-elevated', accent.elevatedLight)
    root.style.setProperty('--bg-surface-glass', accent.glassLight)
    root.style.setProperty('--bg-row-subtle', 'rgba(15, 23, 42, 0.03)')
    root.style.setProperty('--text-primary', '#0f172a')
    root.style.setProperty('--text-secondary', '#475569')
    root.style.setProperty('--text-muted', '#64748b')
    root.style.setProperty('--border-subtle', 'rgba(15, 23, 42, 0.08)')
    root.style.setProperty('--card-shadow', `0 6px 20px -2px rgba(15, 23, 42, 0.08), 0 0 0 1px ${accent.cardBorder}`)
    root.style.setProperty('--date-scheme', 'light')
  } else if (currentMode.value === 'amoled') {
    metaColor = '#000000'
    root.style.setProperty('--bg-app-shell', '#000000')
    root.style.setProperty('--bg-app', '#000000')
    root.style.setProperty('--bg-surface', '#09090b')
    root.style.setProperty('--bg-modal', '#08080b')
    root.style.setProperty('--bg-surface-elevated', accent.elevatedAmoled)
    root.style.setProperty('--bg-surface-glass', accent.glassAmoled)
    root.style.setProperty('--bg-row-subtle', 'rgba(255, 255, 255, 0.03)')
    root.style.setProperty('--text-primary', '#ffffff')
    root.style.setProperty('--text-secondary', '#a1a1aa')
    root.style.setProperty('--text-muted', '#71717a')
    root.style.setProperty('--border-subtle', 'rgba(255, 255, 255, 0.1)')
    root.style.setProperty('--card-shadow', `0 10px 30px rgba(0, 0, 0, 0.85)`)
    root.style.setProperty('--date-scheme', 'dark')
  } else {
    // dark (padrão)
    root.style.setProperty('--bg-app-shell', accent.shellBgDark)
    root.style.setProperty('--bg-app', accent.appBgDark)
    root.style.setProperty('--bg-surface', accent.appBgDark)
    root.style.setProperty('--bg-modal', accent.appBgDark)
    root.style.setProperty('--bg-surface-elevated', accent.elevatedDark)
    root.style.setProperty('--bg-surface-glass', accent.glassDark)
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
    let changed = false
    if (data.themeMode && ['dark', 'amoled', 'light'].includes(data.themeMode)) {
      currentMode.value = data.themeMode
      localStorage.setItem(STORAGE_THEME_MODE_KEY, data.themeMode)
      changed = true
    }
    if (data.themeAccent && ACCENT_OPTIONS.some((a) => a.id === data.themeAccent)) {
      currentAccent.value = data.themeAccent
      localStorage.setItem(STORAGE_THEME_ACCENT_KEY, data.themeAccent)
      changed = true
    }
    if (changed) applyThemeVariables()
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
      const savedAccent = localStorage.getItem(STORAGE_THEME_ACCENT_KEY) as ThemeAccent
      if (savedAccent && ACCENT_OPTIONS.some((a) => a.id === savedAccent)) {
        currentAccent.value = savedAccent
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

  function setAccent(accent: ThemeAccent) {
    currentAccent.value = accent
    try {
      localStorage.setItem(STORAGE_THEME_ACCENT_KEY, accent)
    } catch (e) {
      // ignore
    }
    applyThemeVariables()
    persistThemeToApi({ themeAccent: accent })
  }

  return {
    currentMode,
    currentAccent,
    isThemeModalOpen,
    accentOptions: ACCENT_OPTIONS,
    initTheme,
    syncThemeFromApi,
    setMode,
    setAccent,
  }
}
