import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ThemeToggle, { getThemeTokens } from '../components/ThemeToggle'

export default function VerifyEmail() {
  const { state } = useLocation()
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('uniconnect-theme')
    return saved ? saved === 'dark' : false
  })
  const [resending, setResending] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('uniconnect-theme', dark ? 'dark' : 'light')
  }, [dark])

  const t = getThemeTokens(dark)
  const email = state?.email || 'f2023xxxxxx@umt.edu.pk'

  const handleResend = async (e) => {
    e.preventDefault()
    setStatusMsg('')
    setErrorMsg('')

    if (!state?.email) {
      setErrorMsg('Email state missing hai. Dobara sign up ya different email try karein.')
      return
    }

    setResending(true)
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: state.email,
      options: { emailRedirectTo: `${window.location.origin}/signin` },
    })
    setResending(false)

    if (error) {
      setErrorMsg(error.message)
    } else {
      setStatusMsg('Verification email dobara bhej diya gaya hai.')
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: dark ? t.bg : '#F8FAFC',
        color: t.ink,
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {/* Topbar */}
      <header
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '28px 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link
          to="/"
          className="uc-link"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            color: t.ink,
            textDecoration: 'none',
          }}
        >
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: '#1D4ED8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 9l9-5 9 5-9 5-9-5z" />
              <path d="M7 11.5V16c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5v-4.5" />
            </svg>
          </span>
          <span
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: '-0.3px',
            }}
          >
            UniConnect
          </span>
        </Link>

        <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
      </header>

      {/* Centered Card */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 24px 56px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 480,
            borderRadius: 20,
            border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
            background: dark ? t.surface : '#FFFFFF',
            padding: '44px 40px',
            textAlign: 'center',
            boxShadow: dark ? '0 24px 60px rgba(0,0,0,0.32)' : '0 12px 32px rgba(15,23,42,0.05)',
            boxSizing: 'border-box',
          }}
        >
          {/* Circular Mail Icon */}
          <div
            style={{
              width: 64,
              height: 64,
              margin: '0 auto 24px',
              borderRadius: '50%',
              background: dark ? 'rgba(37,99,235,0.18)' : '#EEF2FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="2.5" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: '-0.6px',
              color: t.ink,
            }}
          >
            Check your email
          </h1>

          <p style={{ margin: '16px 0 4px', fontSize: 15, color: t.muted }}>
            We sent a verification link to
          </p>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: t.ink }}>
            {email}
          </p>

          <p
            style={{
              margin: '18px auto 28px',
              maxWidth: 340,
              fontSize: 14.5,
              lineHeight: 1.55,
              color: t.muted,
            }}
          >
            Click the link in the email to activate your account, then sign in.
          </p>

          {errorMsg && (
            <div
              style={{
                marginBottom: 16,
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(239,68,68,0.10)',
                border: '1px solid rgba(239,68,68,0.3)',
                color: '#EF4444',
                fontSize: 13,
              }}
            >
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div
              style={{
                marginBottom: 16,
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(37,99,235,0.10)',
                border: '1px solid rgba(37,99,235,0.3)',
                color: '#2563EB',
                fontSize: 13,
              }}
            >
              {statusMsg}
            </div>
          )}

          <Link
            to="/signin"
            className="uc-btn"
            style={{
              display: 'block',
              width: '100%',
              boxSizing: 'border-box',
              padding: '14px 20px',
              borderRadius: 10,
              background: '#1D4ED8',
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Go to sign in
          </Link>

          <p style={{ margin: '20px 0 10px', fontSize: 13.5, color: t.muted }}>
            Didn&apos;t get it? Check spam, or{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="uc-link"
              style={{
                border: 0,
                background: 'transparent',
                color: '#2563EB',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
                fontSize: 13.5,
              }}
            >
              {resending ? 'sending...' : 'resend email'}
            </button>
          </p>

          <Link
            to="/signup"
            className="uc-link"
            style={{
              display: 'inline-block',
              fontSize: 13.5,
              color: t.muted,
              textDecoration: 'underline',
            }}
          >
            Use a different email
          </Link>
        </div>
      </main>
    </div>
  )
}