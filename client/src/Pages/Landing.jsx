import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ThemeToggle, { getThemeTokens } from '../components/ThemeToggle'

const MARQUEE_ITEMS = [
  'Lost your ID card?',
  "Sell last semester's books",
  'Notes for every course code',
  'Report a broken hostel fan',
  "Track it until it's fixed",
]

const MODULE_ITEMS = [
  { label: 'Lost & Found', tab: 'lost-found', desc: 'Report & recover lost items' },
  { label: 'Marketplace', tab: 'marketplace', desc: 'Buy & sell used books' },
  { label: 'Notes', tab: 'notes', desc: 'Share study material' },
  { label: 'Complaints', tab: 'complaints', desc: 'Track campus issues' },
]

const TEAM_MEMBERS = [
  {
    name: 'Muhammad Zeshan',
    role: 'Project Lead & Full-Stack Dev',
    initials: 'MZ',
    department: 'Computer Science (SST)',
    semester: 'Final Year / 7th Semester',
    rollNo: 'F2023266955',
    email: 'f2023266955@umt.edu.pk',
    bio: 'Led architecture, React/Vite UI, and Supabase integration for UniConnect.',
  },
  {
    name: 'Kanzul Eman',
    role: 'Frontend & UI/UX',
    initials: 'KE',
    department: 'Computer Science (SST)',
    semester: 'Final Year / th Semester',
    rollNo: 'F2023266985',
    email: 'f2023266985@umt.edu.pk',
    bio: 'Worked on responsive layouts, theme tokens, and interactive flows.',
  },
  {
    name: 'Arsal Naveed',
    role: 'Backend & Database',
    initials: 'AN',
    department: 'Computer Science (SST)',
    semester: 'Final Year / 7th Semester',
    rollNo: 'F2023266900',
    email: 'f2023266900@umt.edu.pk',
    bio: 'Handled PostgreSQL tables, auth policies, and data queries.',
  },
  {
    name: 'Muhammad Junaid',
    role: 'QA & Documentation',
    initials: 'MJ',
    department: 'Computer Science (SST)',
    semester: 'Final Year / 7th Semester',
    rollNo: 'F2023266884',
    email: 'f2023266884@umt.edu.pk',
    bio: 'Managed testing, edge cases, and project documentation.',
  },
]

export default function Landing() {
  const navigate = useNavigate()
  const dropdownRef = useRef(null)

  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('uniconnect-theme')
    return saved ? saved === 'dark' : true
  })
  const [query, setQuery] = useState('')
  const [authMsg, setAuthMsg] = useState('')
  const [modulesOpen, setModulesOpen] = useState(false)
  const [expandedMember, setExpandedMember] = useState(null)
  const [hoveredMember, setHoveredMember] = useState(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('uniconnect-theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    if (!modulesOpen) return
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setModulesOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [modulesOpen])

  const t = getThemeTokens(dark)

  const goToDashboard = () => {
    setModulesOpen(false)
    localStorage.setItem('uniconnect-next-route', '/dashboard')
    navigate('/dashboard')
  }

  const scrollToSection = (id) => {
    setModulesOpen(false)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleGoogle = async () => {
    setAuthMsg('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    })
    if (error) setAuthMsg(error.message)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const target = `/dashboard?q=${encodeURIComponent(query.trim())}`
    localStorage.setItem('uniconnect-next-route', target)
    navigate(target)
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: t.bg,
        color: t.ink,
        fontFamily: 'Inter, system-ui, sans-serif',
        overflowX: 'clip',
      }}
    >
      <style>{`
        .uc-landing-header {
          max-width: 1200px;
          width: 100%;
          box-sizing: border-box;
          margin: 0 auto;
          padding: 22px 32px;
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          align-items: center;
          justify-content: space-between;
          position: relative;
          z-index: 40;
        }
        .uc-landing-nav {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 4px;
          border-radius: 999px;
          max-width: 100%;
          box-sizing: border-box;
        }
        .uc-landing-nav-btn {
          padding: 10px 16px;
          white-space: nowrap;
        }
        .uc-landing-main {
          flex: 1;
          max-width: 1200px;
          width: 100%;
          box-sizing: border-box;
          margin: 0 auto;
          padding: 28px 32px 56px;
          display: flex;
          flex-wrap: wrap;
          gap: 32px;
          align-items: center;
          align-content: center;
        }
        .uc-orbit-viewport {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 480px;
        }
        .uc-orbit-stage {
          position: relative;
          width: 480px;
          height: 480px;
          flex-shrink: 0;
          perspective: 1000px;
          transform-origin: center center;
        }
        .uc-section-pad {
          max-width: 1200px;
          width: 100%;
          box-sizing: border-box;
          margin: 0 auto;
          padding: 80px 32px;
        }
        .uc-contact-pad {
          max-width: 1200px;
          width: 100%;
          box-sizing: border-box;
          margin: 0 auto;
          padding: 20px 32px 84px;
        }
        .uc-contact-card {
          padding: 44px 40px;
        }
        .uc-footer-pad {
          max-width: 1200px;
          width: 100%;
          box-sizing: border-box;
          margin: 0 auto;
          padding: 56px 32px 28px;
        }
        @media (max-width: 900px) {
          .uc-landing-header {
            padding: 16px 20px;
            gap: 12px;
          }
          .uc-landing-nav {
            order: 3;
            width: 100%;
            justify-content: space-between;
            border-radius: 16px;
          }
          .uc-landing-nav-btn {
            padding: 8px 10px;
            font-size: 13px !important;
          }
          .uc-landing-main {
            padding: 16px 20px 44px;
            gap: 24px;
          }
          .uc-section-pad {
            padding: 56px 20px;
          }
          .uc-contact-pad {
            padding: 12px 20px 60px;
          }
          .uc-contact-card {
            padding: 28px 22px;
          }
          .uc-footer-pad {
            padding: 40px 20px 24px;
          }
        }
        @media (max-width: 560px) {
          .uc-orbit-viewport {
            height: 350px;
          }
          .uc-orbit-stage {
            transform: scale(0.72);
          }
          .uc-modules-popover {
            position: fixed !important;
            left: 16px !important;
            right: 16px !important;
            top: 124px !important;
            width: auto !important;
          }
        }
        @media (max-width: 400px) {
          .uc-orbit-viewport {
            height: 300px;
          }
          .uc-orbit-stage {
            transform: scale(0.6);
          }
          .uc-landing-nav-btn {
            padding: 8px 8px;
            font-size: 12.5px !important;
          }
        }
      `}</style>

      {/* Topbar */}
      <header className="uc-landing-header">
        <Link
          to="/"
          className="uc-link"
          style={{
            display: 'flex',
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
              background: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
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
              color: t.ink,
            }}
          >
            UniConnect
          </span>
        </Link>

        {/* 4-Item Navbar: Dashboard, Modules (Dropdown), About, Contact */}
        <nav
          aria-label="Primary navigation"
          className="uc-landing-nav"
          style={{
            border: `1px solid ${t.border}`,
            background: t.surface,
          }}
        >
          <button
            type="button"
            onClick={goToDashboard}
            className="uc-btn-ghost uc-landing-nav-btn"
            style={{
              borderRadius: 999,
              border: '1px solid transparent',
              background: 'transparent',
              fontSize: 14,
              fontWeight: 500,
              color: t.ink,
              cursor: 'pointer',
            }}
          >
            Dashboard
          </button>

          {/* Modules Dropdown */}
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setModulesOpen((prev) => !prev)}
              aria-expanded={modulesOpen}
              className="uc-btn-ghost uc-landing-nav-btn"
              style={{
                borderRadius: 999,
                border: '1px solid transparent',
                background: modulesOpen ? (dark ? 'rgba(37,99,235,0.18)' : '#EEF2FF') : 'transparent',
                fontSize: 14,
                fontWeight: 500,
                color: modulesOpen ? '#2563EB' : t.ink,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              Modules
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{
                  transform: modulesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {modulesOpen && (
              <div
                className="uc-modules-popover"
                style={{
                  position: 'absolute',
                  top: 48,
                  left: 0,
                  width: 240,
                  borderRadius: 16,
                  border: `1px solid ${t.border}`,
                  background: dark ? t.surface : '#FFFFFF',
                  boxShadow: dark ? '0 20px 44px rgba(0,0,0,0.45)' : '0 14px 34px rgba(15,23,42,0.12)',
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  zIndex: 50,
                }}
              >
                {MODULE_ITEMS.map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={goToDashboard}
                    className="uc-btn-ghost"
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: 0,
                      background: 'transparent',
                      color: t.ink,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{item.label}</span>
                    <span style={{ fontSize: 12, color: t.muted }}>{item.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="uc-btn-ghost uc-landing-nav-btn"
            style={{
              borderRadius: 999,
              border: '1px solid transparent',
              background: 'transparent',
              fontSize: 14,
              fontWeight: 500,
              color: t.ink,
              cursor: 'pointer',
            }}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="uc-btn-ghost uc-landing-nav-btn"
            style={{
              borderRadius: 999,
              border: '1px solid transparent',
              background: 'transparent',
              fontSize: 14,
              fontWeight: 500,
              color: t.ink,
              cursor: 'pointer',
            }}
          >
            Contact
          </button>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
          <Link
            to="/signin"
            className="uc-btn"
            style={{
              padding: '10px 18px',
              borderRadius: 999,
              background: t.btn,
              color: t.btnInk,
              fontWeight: 600,
              fontSize: 14,
              textDecoration: 'none',
              display: 'inline-block',
              whiteSpace: 'nowrap',
            }}
          >
            Sign in
          </Link>
        </div>
      </header>

      {/* Hero (2-column split) */}
      <main className="uc-landing-main">
        {/* Left Column */}
        <div
          style={{
            flex: '1 1 380px',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          <span
            style={{
              alignSelf: 'flex-start',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px 6px 8px',
              borderRadius: 999,
              border: `1px solid ${t.border}`,
              color: t.muted,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2563EB' }} />
            Built for UMT students
          </span>

          <h1
            style={{
              margin: 0,
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(38px, 6vw, 64px)',
              lineHeight: 1.05,
              fontWeight: 700,
              letterSpacing: '-1.5px',
              color: t.ink,
            }}
          >
            Your campus,
            <br />
            <span
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontStyle: 'italic',
                fontWeight: 400,
                fontSize: 'clamp(44px, 7vw, 74px)',
                letterSpacing: '-1px',
                color: t.serif,
              }}
            >
              orbiting
            </span>{' '}
            around you.
          </h1>

          <p style={{ margin: 0, fontSize: 'clamp(15px, 2vw, 18px)', lineHeight: 1.6, color: t.muted, maxWidth: 470 }}>
            Lost items, used books, notes and complaints — four services, one account.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link
              to="/signup"
              className="uc-btn"
              style={{
                padding: '14px 24px',
                borderRadius: 999,
                background: t.btn,
                color: t.btnInk,
                fontWeight: 600,
                fontSize: 15,
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              Get started — free
            </Link>
            <button
              type="button"
              onClick={handleGoogle}
              className="uc-btn-ghost"
              style={{
                padding: '14px 24px',
                borderRadius: 999,
                border: `1px solid ${t.border}`,
                background: 'transparent',
                color: t.ink,
                fontWeight: 600,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              Continue with Google
            </button>
          </div>

          {authMsg && <p style={{ margin: 0, fontSize: 14, color: '#3B82F6' }}>{authMsg}</p>}

          <form
            onSubmit={handleSearch}
            style={{
              maxWidth: 470,
              width: '100%',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 6px 6px 14px',
              borderRadius: 14,
              border: `1px solid ${t.border}`,
              background: t.surface,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke={t.muted}
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <label
              htmlFor="or-search"
              style={{
                position: 'absolute',
                width: 1,
                height: 1,
                overflow: 'hidden',
                clip: 'rect(0 0 0 0)',
              }}
            >
              Search campus
            </label>
            <input
              id="or-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try "calculator", "CS-301 notes" or "hostel"'
              style={{
                flex: 1,
                minWidth: 0,
                padding: '10px 0',
                border: 0,
                background: 'transparent',
                color: t.ink,
                fontSize: 14.5,
                outline: 'none',
              }}
            />
            <button
              type="submit"
              className="uc-btn"
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                border: 0,
                background: t.chipTag,
                color: t.ink,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              Search
            </button>
          </form>
        </div>

        {/* Right Column: Single Blue Orbit */}
        <div style={{ flex: '1 1 380px', minWidth: 0, display: 'flex', justifyContent: 'center' }}>
          <div className="uc-orbit-viewport">
            <div className="uc-orbit-stage">
              <div
                style={{
                  position: 'absolute',
                  inset: 30,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${t.glow} 0%, rgba(0,0,0,0) 65%)`,
                }}
              />
              <div
                className="uc-spin"
                style={{
                  position: 'absolute',
                  left: 10,
                  top: 165,
                  width: 460,
                  height: 150,
                  borderRadius: '50%',
                  border: `2px dashed ${dark ? '#60A5FA' : '#1D4ED8'}`,
                  opacity: 1,
                  transform: 'rotate(-16deg)',
                }}
              />
              <div
                className="uc-f"
                style={{
                  position: 'absolute',
                  left: 118,
                  top: 118,
                  width: 244,
                  height: 244,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 32% 28%, #DBEAFE 0%, #60A5FA 22%, #2563EB 48%, #1D4ED8 76%, #0F2557 100%)',
                  boxShadow: '0 40px 90px rgba(37,99,235,0.34)',
                }}
              />

              <button
                type="button"
                onClick={goToDashboard}
                className="uc-f2 uc-btn-ghost"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 70,
                  transform: 'rotateY(22deg) rotateX(6deg)',
                  padding: '12px 16px 12px 12px',
                  borderRadius: 16,
                  background: t.chip,
                  border: `1px solid ${t.border}`,
                  boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontWeight: 600,
                  fontSize: 15,
                  color: t.ink,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ width: 32, height: 32, borderRadius: 9, background: t.chipTag, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.3-4.3" />
                  </svg>
                </span>
                Lost &amp; Found
              </button>

              <button
                type="button"
                onClick={goToDashboard}
                className="uc-f uc-btn-ghost"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 40,
                  transform: 'rotateY(-22deg) rotateX(6deg)',
                  padding: '12px 16px 12px 12px',
                  borderRadius: 16,
                  background: t.chip,
                  border: `1px solid ${t.border}`,
                  boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontWeight: 600,
                  fontSize: 15,
                  color: t.ink,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ width: 32, height: 32, borderRadius: 9, background: t.chipTag, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 7h16l-1.5 12h-13z" />
                    <path d="M9 7a3 3 0 0 1 6 0" />
                  </svg>
                </span>
                Marketplace
              </button>

              <button
                type="button"
                onClick={goToDashboard}
                className="uc-f uc-btn-ghost"
                style={{
                  position: 'absolute',
                  left: 20,
                  bottom: 50,
                  transform: 'rotateY(22deg) rotateX(-6deg)',
                  padding: '12px 16px 12px 12px',
                  borderRadius: 16,
                  background: t.chip,
                  border: `1px solid ${t.border}`,
                  boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontWeight: 600,
                  fontSize: 15,
                  color: t.ink,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ width: 32, height: 32, borderRadius: 9, background: t.chipTag, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 3h9l4 4v14H6z" />
                    <path d="M9 12h7M9 16h7" />
                  </svg>
                </span>
                Notes
              </button>

              <button
                type="button"
                onClick={goToDashboard}
                className="uc-f2 uc-btn-ghost"
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: 96,
                  transform: 'rotateY(-22deg) rotateX(-6deg)',
                  padding: '12px 16px 12px 12px',
                  borderRadius: 16,
                  background: t.chip,
                  border: `1px solid ${t.border}`,
                  boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontWeight: 600,
                  fontSize: 15,
                  color: t.ink,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ width: 32, height: 32, borderRadius: 9, background: t.chipTag, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 5h16v11H9l-5 4z" />
                    <path d="M12 8v3M12 13.5v.5" />
                  </svg>
                </span>
                Complaints
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Marquee */}
      <div style={{ background: t.marqueeBg, color: t.marqueeInk, overflow: 'hidden', borderTop: `1px solid ${t.border}`, borderBottom: `1px solid ${t.border}` }}>
        <div
          className="uc-marq"
          style={{
            display: 'flex',
            width: 'max-content',
            gap: 40,
            padding: '16px 0',
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: 'clamp(16px, 2.5vw, 20px)',
            whiteSpace: 'nowrap',
          }}
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={`${text}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 40 }}>
              <span>{text}</span>
              <span aria-hidden="true">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* About Section */}
      <section id="about" className="uc-section-pad">
        <div style={{ maxWidth: 680, marginBottom: 40 }}>
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#2563EB' }}>
            About UniConnect
          </span>
          <h2
            style={{
              margin: '10px 0 14px',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(28px, 4vw, 40px)',
              fontWeight: 700,
              letterSpacing: '-1px',
              color: t.ink,
            }}
          >
            Built by students, for{' '}
            <span style={{ fontFamily: "'Instrument Serif', serif", fontStyle: 'italic', fontWeight: 400, color: t.serif }}>
              campus life.
            </span>
          </h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: t.muted }}>
            UniConnect brings Lost &amp; Found, Marketplace, Notes, and Complaints into one clean hub for UMT students—hover or click any card to view department, semester, and contact info.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))',
            gap: 20,
            alignItems: 'start',
          }}
        >
          {TEAM_MEMBERS.map((member, idx) => {
            const isOpen = expandedMember === idx || hoveredMember === idx
            return (
              <div
                key={member.name}
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                onMouseEnter={() => setHoveredMember(idx)}
                onMouseLeave={() => setHoveredMember(null)}
                onClick={() => setExpandedMember((prev) => (prev === idx ? null : idx))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setExpandedMember((prev) => (prev === idx ? null : idx))
                  }
                }}
                style={{
                  borderRadius: 20,
                  border: `1px solid ${isOpen ? '#2563EB' : t.border}`,
                  background: t.surface,
                  padding: '24px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  outline: 'none',
                  transform: isOpen ? 'translateY(-6px)' : 'translateY(0)',
                  boxShadow: isOpen
                    ? dark
                      ? '0 20px 40px rgba(37,99,235,0.22)'
                      : '0 16px 32px rgba(37,99,235,0.14)'
                    : 'none',
                  transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      background: isOpen ? '#2563EB' : dark ? 'rgba(37,99,235,0.2)' : '#DBEAFE',
                      color: isOpen ? '#FFFFFF' : '#2563EB',
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontWeight: 700,
                      fontSize: 18,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background 0.25s ease, color 0.25s ease',
                    }}
                  >
                    {member.initials}
                  </span>
                  <span
                    aria-hidden="true"
                    style={{
                      color: isOpen ? '#2563EB' : t.muted,
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s ease, color 0.25s ease',
                      fontSize: 14,
                    }}
                  >
                    ⌄
                  </span>
                </div>

                <div style={{ marginTop: 12 }}>
                  <h3 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700, color: t.ink }}>
                    {member.name}
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: 13.5, color: t.muted }}>
                    {member.role}
                  </p>
                </div>

                <div
                  style={{
                    maxHeight: isOpen ? 240 : 0,
                    opacity: isOpen ? 1 : 0,
                    overflow: 'hidden',
                    marginTop: isOpen ? 14 : 0,
                    paddingTop: isOpen ? 12 : 0,
                    borderTop: isOpen ? `1px solid ${t.border}` : '0 solid transparent',
                    transition: 'max-height 0.35s ease, opacity 0.25s ease, margin-top 0.25s ease, padding-top 0.25s ease',
                    fontSize: 12.5,
                  }}
                >
                  <p style={{ margin: '0 0 10px', lineHeight: 1.5, color: t.muted }}>{member.bio}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ color: t.muted }}>Dept</span>
                      <span style={{ color: t.ink, fontWeight: 600, textAlign: 'right' }}>{member.department}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ color: t.muted }}>Semester</span>
                      <span style={{ color: t.ink, fontWeight: 600 }}>{member.semester}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ color: t.muted }}>Roll No</span>
                      <span style={{ color: t.ink, fontWeight: 600 }}>{member.rollNo}</span>
                    </div>
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${member.email}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="uc-link"
                      style={{ marginTop: 4, color: '#2563EB', fontWeight: 600, textDecoration: 'none', wordBreak: 'break-all' }}
                    >
                      {member.email}
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="uc-contact-pad">
        <div
          className="uc-contact-card"
          style={{
            borderRadius: 24,
            border: `1px solid ${t.border}`,
            background: t.surface,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 28,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ maxWidth: 540 }}>
            <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#2563EB' }}>
              Contact &amp; Support
            </span>
            <h2
              style={{
                margin: '10px 0 12px',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 'clamp(26px, 4vw, 34px)',
                fontWeight: 700,
                letterSpacing: '-0.8px',
                color: t.ink,
              }}
            >
              Need help or have a complaint?
            </h2>
            <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.6, color: t.muted }}>
              Reach out to the UniConnect student support team for account help, campus feedback, or technical issues.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 220, width: '100%', maxWidth: 260 }}>
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=support@uniconnect.umt.edu.pk"
              target="_blank"
              rel="noreferrer"
              className="uc-btn"
              style={{
                padding: '14px 22px',
                borderRadius: 12,
                background: '#1D4ED8',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: 15,
                textDecoration: 'none',
                textAlign: 'center',
              }}
            >
              Email Support
            </a>
            <span style={{ fontSize: 13, color: t.muted, textAlign: 'center', wordBreak: 'break-word' }}>
              support@uniconnect.umt.edu.pk
            </span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: `1px solid ${t.border}`,
          background: dark ? t.surface : '#FFFFFF',
          marginTop: 20,
        }}
      >
        <div className="uc-footer-pad">
          {/* Top Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
              gap: 36,
              paddingBottom: 40,
              borderBottom: `1px solid ${t.border}`,
            }}
          >
            {/* Brand Column */}
            <div style={{ maxWidth: 280 }}>
              <Link
                to="/"
                className="uc-link"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  color: t.ink,
                  textDecoration: 'none',
                  marginBottom: 14,
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: '#1D4ED8',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg
                    width="18"
                    height="18"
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
                    fontSize: 20,
                    color: t.ink,
                  }}
                >
                  UniConnect
                </span>
              </Link>
              <p style={{ margin: '0 0 16px', fontSize: 14, lineHeight: 1.6, color: t.muted }}>
                One centralized hub for UMT students—Lost &amp; Found, Marketplace, Notes, and Complaints.
              </p>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 12px',
                  borderRadius: 999,
                  border: `1px solid ${t.border}`,
                  background: dark ? t.bg : '#F8FAFC',
                  fontSize: 12,
                  fontWeight: 600,
                  color: t.muted,
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#16A34A' }} />
                UMT Lahore • Live MVP
              </span>
            </div>

            {/* Modules Column */}
            <div>
              <h3
                style={{
                  margin: '0 0 14px',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: t.ink,
                }}
              >
                Modules
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {MODULE_ITEMS.map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={goToDashboard}
                    className="uc-link"
                    style={{
                      width: 'fit-content',
                      border: 0,
                      background: 'transparent',
                      color: t.muted,
                      fontSize: 14,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation Column */}
            <div>
              <h3
                style={{
                  margin: '0 0 14px',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: t.ink,
                }}
              >
                Explore
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  onClick={goToDashboard}
                  className="uc-link"
                  style={{ width: 'fit-content', border: 0, background: 'transparent', color: t.muted, fontSize: 14, cursor: 'pointer', padding: 0 }}
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="uc-link"
                  style={{ width: 'fit-content', border: 0, background: 'transparent', color: t.muted, fontSize: 14, cursor: 'pointer', padding: 0 }}
                >
                  About &amp; Team
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="uc-link"
                  style={{ width: 'fit-content', border: 0, background: 'transparent', color: t.muted, fontSize: 14, cursor: 'pointer', padding: 0 }}
                >
                  Contact Support
                </button>
                <Link
                  to="/signin"
                  className="uc-link"
                  style={{ width: 'fit-content', color: t.muted, fontSize: 14, textDecoration: 'none' }}
                >
                  Sign in
                </Link>
              </div>
            </div>

            {/* Support Column */}
            <div>
              <h3
                style={{
                  margin: '0 0 14px',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: t.ink,
                }}
              >
                Support
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=support@uniconnect.umt.edu.pk"
                  target="_blank"
                  rel="noreferrer"
                  className="uc-link"
                  style={{ width: 'fit-content', color: '#2563EB', fontSize: 14, fontWeight: 500, textDecoration: 'none', wordBreak: 'break-word' }}
                >
                  support@uniconnect.umt.edu.pk
                </a>
                <span style={{ fontSize: 13.5, color: t.muted, lineHeight: 1.5 }}>
                  C-II, Johar Town,
                  <br />
                  Lahore, Pakistan
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              paddingTop: 22,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <p style={{ margin: 0, fontSize: 13, color: t.muted }}>
              © 2026 UniConnect. Built for UMT Lahore.
            </p>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="uc-btn-ghost"
              style={{
                padding: '7px 14px',
                borderRadius: 999,
                border: `1px solid ${t.border}`,
                background: 'transparent',
                color: t.ink,
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ↑ Back to top
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}