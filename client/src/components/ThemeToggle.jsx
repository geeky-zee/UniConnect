import { useEffect, useState } from 'react'

export function getThemeTokens(dark) {
  return dark
    ? {
        bg: '#0B101B',
        surface: '#111827',
        chip: '#131C2E',
        chipTag: '#1E293B',
        ink: '#F2EDE3',
        muted: '#9FB0C8',
        serif: '#60A5FA',
        border: 'rgba(148,163,184,0.22)',
        glow: 'rgba(37,99,235,0.28)',
        ring: 'rgba(96,165,250,0.42)',
        btn: '#2563EB',
        btnInk: '#FFFFFF',
        marqueeBg: '#1D4ED8',
        marqueeInk: '#F8FAFC',
        sunBg: 'transparent',
        sunInk: '#9FB0C8',
        moonBg: '#2563EB',
        moonInk: '#FFFFFF',
      }
    : {
        bg: '#F3EFE6',
        surface: '#FFFFFF',
        chip: '#FAF8F3',
        chipTag: '#EAE4D7',
        ink: '#26323F',
        muted: '#5C6672',
        serif: '#2563EB',
        border: '#DDD6C7',
        glow: 'rgba(37,99,235,0.20)',
        ring: 'rgba(37,99,235,0.34)',
        btn: '#2563EB',
        btnInk: '#FFFFFF',
        marqueeBg: '#2563EB',
        marqueeInk: '#FFFFFF',
        sunBg: '#F97316',
        sunInk: '#FFFFFF',
        moonBg: 'transparent',
        moonInk: '#5C6672',
      }
}

export default function ThemeToggle({ dark, onToggle }) {
  const [internalDark, setInternalDark] = useState(() => {
    const saved = localStorage.getItem('uniconnect-theme')
    return saved ? saved === 'dark' : false
  })

  const isDark = typeof dark === 'boolean' ? dark : internalDark

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    localStorage.setItem('uniconnect-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const handleClick = () => {
    if (onToggle) {
      onToggle()
    } else {
      setInternalDark((d) => !d)
    }
  }

  const t = getThemeTokens(isDark)

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Switch light or dark theme"
      style={{
        display: 'flex',
        gap: 4,
        padding: 4,
        borderRadius: 999,
        border: `1px solid ${t.border}`,
        background: t.surface,
        cursor: 'pointer',
      }}
    >
      <span
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: t.sunBg,
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.sunInk} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </span>
      <span
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: t.moonBg,
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.moonInk} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
      </span>
    </button>
  )
}