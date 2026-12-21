import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ThemeToggle, { getThemeTokens } from '../components/ThemeToggle'

export default function SignIn() {
  const navigate = useNavigate()
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('uniconnect-theme')
    return saved ? saved === 'dark' : false
  })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('uniconnect-theme', dark ? 'dark' : 'light')
  }, [dark])

  const t = getThemeTokens(dark)

  const handleSignIn = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMsg('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)

    if (error) {
      setError(error.message)
    } else {
      const savedNext = localStorage.getItem('uniconnect-next-route')
      localStorage.removeItem('uniconnect-next-route')
      navigate(savedNext || '/dashboard')
    }
  }

  const handleGoogle = async () => {
    setError('')
    const savedNext = localStorage.getItem('uniconnect-next-route')
    const redirectPath = savedNext || '/dashboard'
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${redirectPath}` },
    })
    if (error) setError(error.message)
  }

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your university email first.')
      return
    }
    setError('')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/signin`,
    })
    if (error) {
      setError(error.message)
    } else {
      setMsg('A password reset link has been sent to your email.')
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexWrap: 'wrap',
        fontFamily: 'Inter, system-ui, sans-serif',
        background: t.bg,
        color: t.ink,
      }}
    >
      {/* Left Blue Brand Panel */}
      <aside
        style={{
          flex: '1 1 420px',
          minHeight: 360,
          background: '#1D4ED8',
          color: '#FFFFFF',
          padding: '40px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        <Link
          to="/"
          className="uc-link"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            color: '#FFFFFF',
            textDecoration: 'none',
            width: 'fit-content',
          }}
        >
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9l9-5 9 5-9 5-9-5z" />
              <path d="M7 11.5V16c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5v-4.5" />
            </svg>
          </span>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 22 }}>
            UniConnect
          </span>
        </Link>

        <div style={{ maxWidth: 420, margin: '48px 0' }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: '-1px',
              lineHeight: 1.08,
            }}
          >
            Welcome back.
          </h1>
          <p style={{ margin: '14px 0 0', fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.88)' }}>
            Pick up where you left off — your listings, notes and complaints are waiting.
          </p>
        </div>

        <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>
          University of Management and Technology
        </p>
      </aside>

      {/* Right Form Panel */}
      <main
        style={{
          flex: '1 1 480px',
          background: dark ? t.bg : '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          padding: '28px 40px 48px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link
            to="/"
            className="uc-btn-ghost"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
              borderRadius: 999,
              border: `1px solid ${t.border}`,
              background: dark ? t.surface : '#FFFFFF',
              color: t.ink,
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            Back
          </Link>
          <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 24 }}>
          <div style={{ width: '100%', maxWidth: 410 }}>
            <h2
              style={{
                margin: 0,
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: '-0.5px',
                color: t.ink,
              }}
            >
              Sign in
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: 15, color: t.muted }}>
              Use your university email or Google account.
            </p>

            <button
              type="button"
              onClick={handleGoogle}
              className="uc-btn-ghost"
              style={{
                marginTop: 24,
                width: '100%',
                padding: '12px 16px',
                borderRadius: 10,
                border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
                background: dark ? t.surface : '#FFFFFF',
                color: t.ink,
                fontSize: 15,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  border: `1.5px solid ${t.ink}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                G
              </span>
              Continue with Google
            </button>

            <div style={{ margin: '22px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ flex: 1, height: 1, background: dark ? t.border : '#E2E8F0' }} />
              <span style={{ fontSize: 13, color: t.muted }}>or sign in with email</span>
              <span style={{ flex: 1, height: 1, background: dark ? t.border : '#E2E8F0' }} />
            </div>

            {error && (
              <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', fontSize: 13 }}>
                {error}
              </div>
            )}
            {msg && (
              <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 10, background: 'rgba(37,99,235,0.10)', border: '1px solid rgba(37,99,235,0.3)', color: '#2563EB', fontSize: 13 }}>
                {msg}
              </div>
            )}

            <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label htmlFor="signin-email" style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 600, color: t.ink }}>
                  University email
                </label>
                <input
                  id="signin-email"
                  type="email"
                  placeholder="f2023xxxxxx@umt.edu.pk"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
                    background: dark ? t.surface : '#FFFFFF',
                    color: t.ink,
                    fontSize: 15,
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label htmlFor="signin-password" style={{ fontSize: 14, fontWeight: 600, color: t.ink }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="uc-link"
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: '#2563EB',
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Forgot password?
                  </button>
                </div>

                <div style={{ position: 'relative' }}>
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Your password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px 44px 12px 14px',
                      borderRadius: 10,
                      border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
                      background: dark ? t.surface : '#FFFFFF',
                      color: t.ink,
                      fontSize: 15,
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 0,
                      background: 'transparent',
                      color: t.muted,
                      cursor: 'pointer',
                      padding: 4,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.47" />
                        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="uc-btn"
                style={{
                  marginTop: 4,
                  width: '100%',
                  padding: '13px 20px',
                  borderRadius: 10,
                  border: 0,
                  background: '#1D4ED8',
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontWeight: 600,
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p style={{ margin: '22px 0 0', textAlign: 'center', fontSize: 14, color: t.muted }}>
              New to UniConnect?{' '}
              <Link to="/signup" className="uc-link" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}>
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}