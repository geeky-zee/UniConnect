import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ThemeToggle, { getThemeTokens } from '../components/ThemeToggle'

const MODULES = [
  {
    id: 'lost-found',
    label: 'Lost & Found',
    table: 'lost_found_items',
    desc: 'Report a lost or found item and get matched.',
    accent: '#2563EB',
    accentBgLight: '#EEF2FF',
    accentBgDark: 'rgba(37,99,235,0.18)',
  },
  {
    id: 'marketplace',
    label: 'Marketplace',
    table: 'marketplace_items',
    desc: 'Buy and sell used books and items.',
    accent: '#D97706',
    accentBgLight: '#FEF3C7',
    accentBgDark: 'rgba(217,119,6,0.18)',
  },
  {
    id: 'notes',
    label: 'Notes',
    table: 'notes',
    desc: 'Upload, download and rate study notes.',
    accent: '#16A34A',
    accentBgLight: '#DCFCE7',
    accentBgDark: 'rgba(22,163,74,0.18)',
  },
  {
    id: 'complaints',
    label: 'Complaints',
    table: 'complaints',
    desc: 'Raise a campus issue and track its status.',
    accent: '#DC2626',
    accentBgLight: '#FEE2E2',
    accentBgDark: 'rgba(220,38,38,0.18)',
  },
]

const STATUS_OPTIONS = {
  'lost-found': ['open', 'claimed', 'resolved'],
  marketplace: ['available', 'reserved', 'sold'],
  complaints: ['pending', 'in_progress', 'resolved'],
}

function ModuleIcon({ id, color }) {
  if (id === 'lost-found') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </svg>
    )
  }
  if (id === 'marketplace') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 7h16l-1.5 12h-13z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
    )
  }
  if (id === 'notes') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h9l4 4v14H6z" />
        <path d="M9 12h7M9 16h7" />
      </svg>
    )
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M12 8v3M12 13.5v.5" />
    </svg>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const notifRef = useRef(null)

  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('uniconnect-theme')
    return saved ? saved === 'dark' : false
  })
  const [user, setUser] = useState(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [items, setItems] = useState([])
  const [counts, setCounts] = useState({})
  const [recentActivity, setRecentActivity] = useState([])
  const [notifOpen, setNotifOpen] = useState(false)
  const [clearedNotifAt, setClearedNotifAt] = useState(() => localStorage.getItem('uniconnect-notif-cleared') || '')
  const [loading, setLoading] = useState(false)
  const [loadingRecent, setLoadingRecent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState(searchParams.get('q') || '')

  // 2 Filters (Module Feed)
  const [statusFilter, setStatusFilter] = useState('all')
  const [ownerFilter, setOwnerFilter] = useState('all') // 'all' | 'mine'

  // Profile & Role state
  const [profile, setProfile] = useState(null)

  // Form states
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [contactInfo, setContactInfo] = useState('')
  const [lfType, setLfType] = useState('lost')
  const [price, setPrice] = useState('')
  const [condition, setCondition] = useState('used')
  const [courseCode, setCourseCode] = useState('')
  const [semester, setSemester] = useState('')
  const [fileUrl, setFileUrl] = useState('')
  const [category, setCategory] = useState('General')

  // Edit modal states
  const [editingItem, setEditingItem] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [savingEdit, setSavingEdit] = useState(false)

  const activeTab = useMemo(() => {
    const tab = searchParams.get('tab')
    return MODULES.some((m) => m.id === tab) ? tab : null
  }, [searchParams])

  const currentModule = useMemo(
    () => MODULES.find((m) => m.id === activeTab) || null,
    [activeTab]
  )

  const showSuccess = (msg) => {
    setSuccess(msg)
    setError('')
  }

  useEffect(() => {
    if (!success) return
    const timer = setTimeout(() => setSuccess(''), 4000)
    return () => clearTimeout(timer)
  }, [success])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('uniconnect-theme', dark ? 'dark' : 'light')
  }, [dark])

  // Fast session check + auth state listener (prevents white flash)
  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      const sessionUser = data.session?.user || null
      if (!sessionUser) {
        setAuthChecking(false)
        navigate('/signin', { replace: true })
      } else {
        setUser(sessionUser)
        setAuthChecking(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const nextUser = session?.user || null
      setUser(nextUser)
      setAuthChecking(false)
      if (!nextUser) {
        navigate('/signin', { replace: true })
      }
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [navigate])

  // Load current user profile & role from public.users
  useEffect(() => {
    if (!user) return
    let active = true

    supabase
      .from('users')
      .select('id, email, full_name, role, avatar_url')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (!active || !data) return
        setProfile(data)
      })

    return () => {
      active = false
    }
  }, [user])

  const isAdmin = (profile?.role || '').toLowerCase() === 'admin'

  // Close notifications popover when clicking outside
  useEffect(() => {
    if (!notifOpen) return
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [notifOpen])

  // Load real DB counts for all 4 modules
  useEffect(() => {
    if (!user) return
    let active = true

    Promise.all(
      MODULES.map((m) =>
        supabase
          .from(m.table)
          .select('*', { count: 'exact', head: true })
          .then(({ count }) => [m.id, count ?? 0])
      )
    ).then((entries) => {
      if (!active) return
      setCounts(Object.fromEntries(entries))
    })

    return () => {
      active = false
    }
  }, [user, activeTab, items.length])

  // Load recent activity across all 4 tables (used for Overview + Notifications)
  useEffect(() => {
    if (!user) return
    let active = true
    setLoadingRecent(true)

    Promise.all(
      MODULES.map((m) =>
        supabase
          .from(m.table)
          .select('id, title, created_at, status')
          .order('created_at', { ascending: false })
          .limit(3)
          .then(({ data }) =>
            (data || []).map((row) => ({
              ...row,
              moduleId: m.id,
              moduleLabel: m.label,
              accent: m.accent,
            }))
          )
      )
    )
      .then((results) => {
        if (!active) return
        const merged = results
          .flat()
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 6)
        setRecentActivity(merged)
      })
      .finally(() => {
        if (active) setLoadingRecent(false)
      })

    return () => {
      active = false
    }
  }, [user, activeTab])

  // Load active module records (with author info when available)
  useEffect(() => {
    if (!user || !currentModule) return
    let active = true
    setLoading(true)
    setError('')

    supabase
      .from(currentModule.table)
      .select('*, users:user_id ( full_name, email, avatar_url )')
      .order('created_at', { ascending: false })
      .then(async ({ data, error: fetchErr }) => {
        if (!active) return
        if (fetchErr) {
          // Fallback if FK alias isn't exposed under RLS
          const fallback = await supabase
            .from(currentModule.table)
            .select('*')
            .order('created_at', { ascending: false })
          if (!active) return
          setLoading(false)
          if (fallback.error) {
            setError(fallback.error.message)
            setItems([])
          } else {
            setItems(fallback.data || [])
          }
          return
        }
        setLoading(false)
        setItems(data || [])
      })

    return () => {
      active = false
    }
  }, [user, currentModule])

  const openModule = (tabId) => {
    const next = new URLSearchParams(searchParams)
    if (tabId) {
      next.set('tab', tabId)
    } else {
      next.delete('tab')
    }
    setSearchParams(next)
    setError('')
    setSuccess('')
    setNotifOpen(false)
    setEditingItem(null)
    setStatusFilter('all')
    setOwnerFilter('all')
  }

  const handleLogoClick = (e) => {
    e.preventDefault()
    setNotifOpen(false)
    if (currentModule) {
      openModule(null)
    } else {
      navigate('/')
    }
  }

  const handleMarkAllRead = () => {
    const now = new Date().toISOString()
    setClearedNotifAt(now)
    localStorage.setItem('uniconnect-notif-cleared', now)
  }

  const unreadNotifications = useMemo(() => {
    if (!clearedNotifAt) return recentActivity
    const clearedTime = new Date(clearedNotifAt).getTime()
    return recentActivity.filter((n) => new Date(n.created_at).getTime() > clearedTime)
  }, [recentActivity, clearedNotifAt])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!user || !currentModule) return

    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError('Title is required.')
      return
    }
    if (activeTab === 'marketplace' && (price === '' || Number(price) <= 0)) {
      setError('Please enter a valid price greater than 0.')
      return
    }
    if (activeTab === 'notes' && !courseCode.trim()) {
      setError('Course code is required for notes.')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess('')

    let payload = { user_id: user.id, title: cleanTitle, description: description.trim() }

    if (activeTab === 'lost-found') {
      payload = { ...payload, type: lfType, location: location.trim(), contact_info: contactInfo.trim(), category: category.trim() || 'Other' }
    } else if (activeTab === 'marketplace') {
      payload = {
        ...payload,
        price: Number(price),
        condition,
        contact_info: contactInfo.trim(),
        category: category.trim() || 'Books',
      }
    } else if (activeTab === 'notes') {
      payload = {
        ...payload,
        course_code: courseCode.trim(),
        semester: semester.trim() || 'Fall 2026',
        file_url: fileUrl.trim() || 'https://example.com/notes.pdf',
      }
    } else if (activeTab === 'complaints') {
      payload = { ...payload, location: location.trim(), category: category.trim() || 'General' }
    }

    const { data, error: insertErr } = await supabase
      .from(currentModule.table)
      .insert(payload)
      .select()
      .single()

    setSubmitting(false)
    if (insertErr) {
      setError(insertErr.message)
      return
    }

    const enriched = {
      ...data,
      users: profile
        ? { full_name: profile.full_name, email: profile.email, avatar_url: profile.avatar_url }
        : { email: user.email },
    }

    setItems((prev) => [enriched, ...prev])
    setRecentActivity((prev) => [
      {
        id: data.id,
        title: data.title,
        created_at: data.created_at || new Date().toISOString(),
        status: data.status,
        moduleId: currentModule.id,
        moduleLabel: currentModule.label,
        accent: currentModule.accent,
      },
      ...prev,
    ].slice(0, 6))

    setTitle('')
    setDescription('')
    setLocation('')
    setContactInfo('')
    setPrice('')
    setCourseCode('')
    setSemester('')
    setFileUrl('')
    showSuccess(`${currentModule.label} record added successfully.`)
  }

  const openEditModal = (row) => {
    setError('')
    setSuccess('')
    setEditingItem(row)
    setEditForm({
      title: row.title || '',
      description: row.description || '',
      type: row.type || 'lost',
      location: row.location || '',
      contact_info: row.contact_info || '',
      category: row.category || 'General',
      price: row.price ?? '',
      condition: row.condition || 'used',
      course_code: row.course_code || '',
      semester: row.semester || '',
      file_url: row.file_url || '',
    })
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!currentModule || !editingItem) return

    const cleanTitle = (editForm.title || '').trim()
    if (!cleanTitle) {
      setError('Title cannot be empty.')
      return
    }
    if (activeTab === 'marketplace' && (editForm.price === '' || Number(editForm.price) <= 0)) {
      setError('Please enter a valid price greater than 0.')
      return
    }
    if (activeTab === 'notes' && !(editForm.course_code || '').trim()) {
      setError('Course code cannot be empty.')
      return
    }

    setSavingEdit(true)
    setError('')
    setSuccess('')

    let payload = {
      title: cleanTitle,
      description: (editForm.description || '').trim(),
    }

    if (activeTab === 'lost-found') {
      payload = {
        ...payload,
        type: editForm.type,
        location: (editForm.location || '').trim(),
        contact_info: (editForm.contact_info || '').trim(),
        category: (editForm.category || '').trim() || 'Other',
      }
    } else if (activeTab === 'marketplace') {
      payload = {
        ...payload,
        price: Number(editForm.price),
        condition: editForm.condition,
        contact_info: (editForm.contact_info || '').trim(),
        category: (editForm.category || '').trim() || 'Books',
      }
    } else if (activeTab === 'notes') {
      payload = {
        ...payload,
        course_code: editForm.course_code.trim(),
        semester: (editForm.semester || '').trim() || 'Fall 2026',
        file_url: (editForm.file_url || '').trim(),
      }
    } else if (activeTab === 'complaints') {
      payload = {
        ...payload,
        location: (editForm.location || '').trim(),
        category: (editForm.category || '').trim() || 'General',
      }
    }

    const { data, error: updErr } = await supabase
      .from(currentModule.table)
      .update(payload)
      .eq('id', editingItem.id)
      .select()
      .single()

    setSavingEdit(false)
    if (updErr) {
      setError(updErr.message)
      return
    }

    setItems((prev) =>
      prev.map((item) =>
        item.id === editingItem.id ? { ...data, users: item.users } : item
      )
    )
    setRecentActivity((prev) =>
      prev.map((n) =>
        n.id === editingItem.id && n.moduleId === currentModule.id
          ? { ...n, title: data.title, status: data.status }
          : n
      )
    )
    setEditingItem(null)
    showSuccess('Record updated successfully.')
  }

  const handleStatusChange = async (id, newStatus) => {
    if (!currentModule) return
    setError('')
    setSuccess('')
    const { error: updErr } = await supabase
      .from(currentModule.table)
      .update({ status: newStatus })
      .eq('id', id)

    if (updErr) {
      setError(updErr.message)
      return
    }

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    )
    showSuccess(`Status updated to ${newStatus.replace('_', ' ')}.`)
  }

  const handleDelete = async (id) => {
    if (!currentModule) return
    const confirmed = window.confirm('Are you sure you want to delete this record? This action cannot be undone.')
    if (!confirmed) return

    setError('')
    setSuccess('')
    const { error: delErr } = await supabase
      .from(currentModule.table)
      .delete()
      .eq('id', id)

    if (delErr) {
      setError(delErr.message)
      return
    }
    setItems((prev) => prev.filter((item) => item.id !== id))
    setRecentActivity((prev) => prev.filter((item) => item.id !== id))
    showSuccess('Record deleted successfully.')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/signin')
  }

  const statusFilterOptions = useMemo(() => {
    if (activeTab === 'notes') {
      return [...new Set(items.map((r) => r.semester).filter(Boolean))].sort()
    }
    return STATUS_OPTIONS[activeTab] || []
  }, [activeTab, items])

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((row) => {
      if (ownerFilter === 'mine' && row.user_id !== user?.id) return false

      if (statusFilter !== 'all') {
        if (activeTab === 'notes') {
          if (row.semester !== statusFilter) return false
        } else if ((row.status || STATUS_OPTIONS[activeTab]?.[0]) !== statusFilter) {
          return false
        }
      }

      if (!q) return true
      return [
        row.title,
        row.description,
        row.location,
        row.course_code,
        row.category,
        row.contact_info,
        row.users?.full_name,
        row.users?.email,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    })
  }, [items, search, statusFilter, ownerFilter, activeTab, user?.id])

  const filteredRecent = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return recentActivity
    return recentActivity.filter((row) =>
      [row.title, row.moduleLabel, row.status]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    )
  }, [recentActivity, search])

  const t = getThemeTokens(dark)

  if (authChecking || !user) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: dark ? t.bg : '#F8FAFC',
          color: t.muted,
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 14.5,
          fontWeight: 500,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: `3px solid ${dark ? 'rgba(255,255,255,0.12)' : '#E2E8F0'}`,
              borderTopColor: '#1D4ED8',
              animation: 'uc-dash-spin 0.7s linear infinite',
            }}
          />
          <span>Opening UniConnect...</span>
        </div>
        <style>{`@keyframes uc-dash-spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  const fullName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student'
  const firstName = fullName.split(' ')[0]
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <div
      style={{
        minHeight: '100vh',
        background: dark ? t.bg : '#F8FAFC',
        color: t.ink,
        fontFamily: 'Inter, system-ui, sans-serif',
        overflowX: 'clip',
      }}
    >
      <style>{`
        @keyframes ucFadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .uc-fade-in {
          animation: ucFadeIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .uc-dash-header {
          width: 100%;
          box-sizing: border-box;
          padding: 16px 32px;
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          align-items: center;
          justify-content: space-between;
          position: relative;
          z-index: 40;
        }
        .uc-dash-search {
          flex: 1 1 260px;
          max-width: 460px;
        }
        .uc-dash-main {
          max-width: 1200px;
          margin: 0 auto;
          padding: 32px 32px 56px;
          box-sizing: border-box;
        }
        .uc-notif-popover {
          position: absolute;
          right: 0;
          top: 46px;
          width: 320px;
          max-width: calc(100vw - 24px);
          z-index: 60;
        }
        @media (max-width: 768px) {
          .uc-dash-header {
            padding: 14px 16px;
            gap: 12px;
          }
          .uc-dash-search {
            order: 3;
            flex: 1 1 100%;
            max-width: 100%;
          }
          .uc-dash-main {
            padding: 20px 16px 40px;
          }
        }
        @media (max-width: 600px) {
          .uc-notif-popover {
            position: fixed;
            left: 12px;
            right: 12px;
            top: 68px;
            width: auto;
            max-width: none;
          }
        }
      `}</style>

      {/* Topbar */}
      <header
        className="uc-dash-header"
        style={{
          background: dark ? t.bg : '#FFFFFF',
          borderBottom: `1px solid ${dark ? t.border : '#E2E8F0'}`,
        }}
      >
        <a
          href={currentModule ? '/dashboard' : '/'}
          onClick={handleLogoClick}
          className="uc-link"
          title={currentModule ? 'Back to Dashboard overview' : 'Go to Landing page'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            color: t.ink,
            textDecoration: 'none',
            cursor: 'pointer',
          }}
        >
          <span style={{ width: 34, height: 34, borderRadius: 10, background: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9l9-5 9 5-9 5-9-5z" />
              <path d="M7 11.5V16c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5v-4.5" />
            </svg>
          </span>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 20 }}>UniConnect</span>
        </a>

        {/* Center Search */}
        <div
          className="uc-dash-search"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 14px',
            borderRadius: 10,
            border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
            background: dark ? t.surface : '#F8FAFC',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ flexShrink: 0 }}>
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items, books, notes..."
            style={{
              flex: 1,
              minWidth: 0,
              border: 0,
              background: 'transparent',
              color: t.ink,
              fontSize: 14,
              outline: 'none',
            }}
          />
        </div>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />

          {/* Notification Bell + Popover */}
          <div ref={notifRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              aria-expanded={notifOpen}
              className="uc-btn-ghost"
              style={{
                position: 'relative',
                width: 36,
                height: 36,
                borderRadius: 10,
                border: `1px solid ${notifOpen ? '#1D4ED8' : dark ? t.border : '#E2E8F0'}`,
                background: notifOpen ? (dark ? 'rgba(37,99,235,0.16)' : '#EEF2FF') : dark ? t.surface : '#FFFFFF',
                color: notifOpen ? '#1D4ED8' : t.ink,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadNotifications.length > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#1D4ED8',
                  }}
                />
              )}
            </button>

            {notifOpen && (
              <div
                className="uc-notif-popover"
                style={{
                  borderRadius: 16,
                  border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                  background: dark ? t.surface : '#FFFFFF',
                  boxShadow: dark ? '0 20px 44px rgba(0,0,0,0.45)' : '0 14px 34px rgba(15,23,42,0.12)',
                  padding: 14,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: t.ink }}>Notifications</span>
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="uc-link"
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: '#2563EB',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Mark all read
                  </button>
                </div>

                {recentActivity.length === 0 ? (
                  <p style={{ margin: 0, padding: '14px 6px', fontSize: 13, color: t.muted, textAlign: 'center' }}>
                    No Notifications Yet.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: '60vh', overflowY: 'auto' }}>
                    {recentActivity.map((n) => (
                      <button
                        key={`notif-${n.moduleId}-${n.id}`}
                        type="button"
                        onClick={() => openModule(n.moduleId)}
                        className="uc-btn-ghost"
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: `1px solid ${dark ? t.border : '#F1F5F9'}`,
                          background: dark ? t.bg : '#F8FAFC',
                          color: t.ink,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 3,
                          cursor: 'pointer',
                        }}
                      >
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{n.title}</span>
                        <span style={{ fontSize: 11.5, color: t.muted }}>
                          {n.moduleLabel}
                          {n.status ? ` • ${n.status.replace('_', ' ')}` : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {isAdmin && (
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                background: 'rgba(220,38,38,0.14)',
                color: '#DC2626',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              ADMIN
            </span>
          )}

          <button
            type="button"
            title="View & Edit Profile"
            onClick={() => navigate('/profile')}
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: `1px solid ${dark ? t.border : '#BFDBFE'}`,
              background: dark ? 'rgba(37,99,235,0.22)' : '#DBEAFE',
              color: '#1D4ED8',
              fontSize: 13,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              cursor: 'pointer',
              padding: 0,
              overflow: 'hidden',
            }}
          >
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={fullName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              initials || 'ST'
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="uc-link"
            style={{
              border: 0,
              background: 'transparent',
              color: t.ink,
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
              padding: '6px 4px',
              whiteSpace: 'nowrap',
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      <main key={currentModule ? currentModule.id : 'overview'} className="uc-fade-in uc-dash-main">
        {!currentModule ? (
          /* ================= OVERVIEW HOME ================= */
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
              <Link
                to="/"
                className="uc-btn-ghost"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 999,
                  border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
                  background: dark ? t.surface : '#FFFFFF',
                  color: t.ink,
                  fontSize: 13.5,
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                ← Back
              </Link>
            </div>

            <h1 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(26px, 4vw, 34px)', fontWeight: 700, letterSpacing: '-0.6px' }}>
              Welcome, {firstName}
            </h1>
            <p style={{ margin: '6px 0 28px', fontSize: 15, color: t.muted }}>
              What would you like to do today?
            </p>

            {/* 4 Clickable Module Cards with Live DB Counts */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                gap: 20,
                marginBottom: 28,
              }}
            >
              {MODULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => openModule(m.id)}
                  className="uc-btn-ghost"
                  style={{
                    textAlign: 'left',
                    borderRadius: 18,
                    border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                    background: dark ? t.surface : '#FFFFFF',
                    padding: '24px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    boxShadow: dark ? '0 8px 24px rgba(0,0,0,0.2)' : '0 4px 16px rgba(15,23,42,0.03)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <span
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: dark ? m.accentBgDark : m.accentBgLight,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ModuleIcon id={m.id} color={m.accent} />
                    </span>

                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: dark ? m.accentBgDark : m.accentBgLight,
                        color: m.accent,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {counts[m.id] ?? 0} total
                    </span>
                  </div>

                  <div>
                    <h2 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700, color: t.ink }}>
                      {m.label}
                    </h2>
                    <p style={{ margin: '6px 0 0', fontSize: 13.5, lineHeight: 1.5, color: t.muted }}>
                      {m.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Recent Activity Card */}
            <section
              style={{
                borderRadius: 18,
                border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                background: dark ? t.surface : '#FFFFFF',
                padding: '20px 22px',
                boxShadow: dark ? '0 8px 24px rgba(0,0,0,0.2)' : '0 4px 16px rgba(15,23,42,0.03)',
              }}
            >
              <h2 style={{ margin: '0 0 18px', fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700, color: t.ink }}>
                Recent activity
              </h2>

              {loadingRecent ? (
                <p style={{ margin: 0, padding: '24px 0', textAlign: 'center', fontSize: 14, color: t.muted }}>
                  Loading recent activity...
                </p>
              ) : filteredRecent.length === 0 ? (
                <p style={{ margin: 0, padding: '28px 0', textAlign: 'center', fontSize: 14, color: t.muted }}>
                  Nothing here yet. Your posts, orders and complaints will show up here.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {filteredRecent.map((item) => (
                    <button
                      key={`${item.moduleId}-${item.id}`}
                      type="button"
                      onClick={() => openModule(item.moduleId)}
                      className="uc-btn-ghost"
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                        background: dark ? t.bg : '#F8FAFC',
                        color: t.ink,
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 160px' }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.accent, flexShrink: 0 }} />
                        <span style={{ fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.title}
                        </span>
                      </span>
                      <span style={{ fontSize: 12, color: t.muted, whiteSpace: 'nowrap' }}>
                        {item.moduleLabel}{item.status ? ` • ${item.status.replace('_', ' ')}` : ''}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          /* ================= SELECTED MODULE VIEW ================= */
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => openModule(null)}
                  className="uc-btn-ghost"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
                    background: dark ? t.surface : '#FFFFFF',
                    color: t.ink,
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  ← Back
                </button>
                <h1 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(24px, 4vw, 30px)', fontWeight: 700 }}>
                  {currentModule.label}{' '}
                  <span style={{ fontFamily: "'Instrument Serif', serif", fontStyle: 'italic', fontWeight: 400, color: t.serif }}>
                    hub.
                  </span>
                </h1>
              </div>

              {/* 2 Filters */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                {statusFilterOptions.length > 0 && (
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label={activeTab === 'notes' ? 'Filter by semester' : 'Filter by status'}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
                      background: dark ? t.surface : '#FFFFFF',
                      color: t.ink,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <option value="all">{activeTab === 'notes' ? 'All semesters' : 'All statuses'}</option>
                    {statusFilterOptions.map((st) => (
                      <option key={st} value={st}>
                        {st.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={ownerFilter}
                  onChange={(e) => setOwnerFilter(e.target.value)}
                  aria-label="Filter by owner"
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
                    background: dark ? t.surface : '#FFFFFF',
                    color: t.ink,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <option value="all">All posts</option>
                  <option value="mine">My posts</option>
                </select>

                {(statusFilter !== 'all' || ownerFilter !== 'all' || search.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all')
                      setOwnerFilter('all')
                      setSearch('')
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                      background: 'transparent',
                      color: '#2563EB',
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {success && (
              <div style={{ marginBottom: 18, padding: '12px 16px', borderRadius: 12, background: 'rgba(22,163,74,0.12)', border: '1px solid rgba(22,163,74,0.35)', color: '#16A34A', fontSize: 14, fontWeight: 500 }}>
                {success}
              </div>
            )}

            {error && (
              <div style={{ marginBottom: 18, padding: '12px 16px', borderRadius: 12, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', color: '#F87171', fontSize: 14 }}>
                {error}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 24, alignItems: 'start' }}>
              {/* Create Form */}
              <form
                onSubmit={handleCreate}
                style={{
                  borderRadius: 20,
                  border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                  background: dark ? t.surface : '#FFFFFF',
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <h2 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700 }}>
                  Add new {currentModule.label}
                </h2>

                {activeTab === 'lost-found' && (
                  <select
                    value={lfType}
                    onChange={(e) => setLfType(e.target.value)}
                    style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: dark ? t.bg : '#FFFFFF', color: t.ink }}
                  >
                    <option value="lost">Lost item</option>
                    <option value="found">Found item</option>
                  </select>
                )}

                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title"
                  style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                />

                {activeTab === 'marketplace' && (
                  <>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="Price (PKR)"
                      style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                    />
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: dark ? t.bg : '#FFFFFF', color: t.ink }}
                    >
                      <option value="used">Used</option>
                      <option value="like_new">Like New</option>
                      <option value="new">New</option>
                    </select>
                  </>
                )}

                {activeTab === 'notes' && (
                  <>
                    <input
                      type="text"
                      required
                      value={courseCode}
                      onChange={(e) => setCourseCode(e.target.value)}
                      placeholder="Course code (e.g. CS-301)"
                      style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                    />
                    <input
                      type="text"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      placeholder="Semester (e.g. Fall 2026)"
                      style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                    />
                    <input
                      type="url"
                      value={fileUrl}
                      onChange={(e) => setFileUrl(e.target.value)}
                      placeholder="Drive / PDF link (https://...)"
                      style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                    />
                  </>
                )}

                {(activeTab === 'lost-found' || activeTab === 'complaints') && (
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Location (e.g. Library, Block A, Hostel 2)"
                    style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                  />
                )}

                {(activeTab === 'lost-found' || activeTab === 'marketplace') && (
                  <input
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="Contact info (phone / email)"
                    style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                  />
                )}

                {activeTab !== 'notes' && (
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Category"
                    style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                  />
                )}

                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details..."
                  style={{ padding: '11px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink, resize: 'vertical' }}
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="uc-btn"
                  style={{ padding: '12px 18px', borderRadius: 12, border: 0, background: '#1D4ED8', color: '#FFFFFF', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
                >
                  {submitting ? 'Saving...' : 'Publish'}
                </button>
              </form>

              {/* Items Feed */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {loading ? (
                  <div style={{ padding: 24, borderRadius: 16, border: `1px solid ${dark ? t.border : '#E2E8F0'}`, background: dark ? t.surface : '#FFFFFF', color: t.muted }}>
                    Loading records...
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div style={{ padding: 24, borderRadius: 16, border: `1px solid ${dark ? t.border : '#E2E8F0'}`, background: dark ? t.surface : '#FFFFFF', color: t.muted }}>
                    No record found. Please enter form to add.
                  </div>
                ) : (
                  filteredItems.map((row) => {
                    const authorName =
                      row.users?.full_name ||
                      row.users?.email ||
                      (row.user_id === user.id ? fullName : null)

                    return (
                      <article
                        key={row.id}
                        style={{
                          borderRadius: 18,
                          border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                          background: dark ? t.surface : '#FFFFFF',
                          padding: 20,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                          <h3 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700, wordBreak: 'break-word' }}>
                            {row.title}
                          </h3>
                          {(row.user_id === user.id || isAdmin) && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              {STATUS_OPTIONS[activeTab] && (
                                <select
                                  value={row.status || STATUS_OPTIONS[activeTab][0]}
                                  onChange={(e) => handleStatusChange(row.id, e.target.value)}
                                  aria-label="Update status"
                                  style={{
                                    padding: '5px 10px',
                                    borderRadius: 999,
                                    border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
                                    background: dark ? t.bg : '#F8FAFC',
                                    color: t.ink,
                                    fontSize: 12,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {STATUS_OPTIONS[activeTab].map((st) => (
                                    <option key={st} value={st}>
                                      {st.replace('_', ' ')}
                                    </option>
                                  ))}
                                </select>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditModal(row)}
                                className="uc-btn-ghost"
                                style={{
                                  padding: '5px 12px',
                                  borderRadius: 999,
                                  border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                                  background: 'transparent',
                                  color: '#2563EB',
                                  fontSize: 12,
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(row.id)}
                                className="uc-btn-ghost"
                                style={{
                                  padding: '5px 12px',
                                  borderRadius: 999,
                                  border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
                                  background: 'transparent',
                                  color: '#EF4444',
                                  fontSize: 12,
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>

                        {row.description && <p style={{ margin: 0, fontSize: 14, color: t.muted, wordBreak: 'break-word' }}>{row.description}</p>}

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4, fontSize: 12, color: currentModule.accent, fontWeight: 600 }}>
                          {row.type && <span>{row.type.toUpperCase()}</span>}
                          {row.price !== undefined && row.price !== null && <span>PKR {row.price}</span>}
                          {row.course_code && <span>{row.course_code}</span>}
                          {row.semester && <span>{row.semester}</span>}
                          {row.location && <span>{row.location}</span>}
                          {row.status && <span>• {row.status.replace('_', ' ')}</span>}
                        </div>

                        {row.contact_info && (
                          <div style={{ fontSize: 13, color: t.ink, marginTop: 2 }}>
                            <strong>Contact:</strong>{' '}
                            {row.contact_info.includes('@') ? (
                              <a href={`mailto:${row.contact_info}`} className="uc-link" style={{ color: '#2563EB' }}>
                                {row.contact_info}
                              </a>
                            ) : (
                              <a href={`tel:${row.contact_info}`} className="uc-link" style={{ color: '#2563EB' }}>
                                {row.contact_info}
                              </a>
                            )}
                          </div>
                        )}

                        {authorName && (
                          <div style={{ fontSize: 12, color: t.muted }}>
                            Posted by <strong>{authorName}</strong>
                          </div>
                        )}

                        {row.file_url && (
                          <a href={row.file_url} target="_blank" rel="noreferrer" className="uc-link" style={{ fontSize: 13, color: '#2563EB', width: 'fit-content', wordBreak: 'break-all' }}>
                            Open notes link →
                          </a>
                        )}
                      </article>
                    )
                  })
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Edit Record Modal */}
      {editingItem && currentModule && (
        <div
          onClick={() => setEditingItem(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            boxSizing: 'border-box',
            zIndex: 9999,
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleUpdate}
            style={{
              width: '100%',
              maxWidth: 460,
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: 20,
              border: `1px solid ${dark ? t.border : '#E2E8F0'}`,
              background: dark ? t.surface : '#FFFFFF',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700, color: t.ink }}>
                Edit {currentModule.label}
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                style={{ border: 0, background: 'transparent', color: t.muted, fontSize: 18, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {activeTab === 'lost-found' && (
              <select
                value={editForm.type || 'lost'}
                onChange={(e) => setEditForm((f) => ({ ...f, type: e.target.value }))}
                style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: dark ? t.bg : '#FFFFFF', color: t.ink }}
              >
                <option value="lost">Lost item</option>
                <option value="found">Found item</option>
              </select>
            )}

            <input
              type="text"
              required
              value={editForm.title || ''}
              onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Title"
              style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
            />

            {activeTab === 'marketplace' && (
              <>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={editForm.price ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                  placeholder="Price (PKR)"
                  style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                />
                <select
                  value={editForm.condition || 'used'}
                  onChange={(e) => setEditForm((f) => ({ ...f, condition: e.target.value }))}
                  style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: dark ? t.bg : '#FFFFFF', color: t.ink }}
                >
                  <option value="used">Used</option>
                  <option value="like_new">Like New</option>
                  <option value="new">New</option>
                </select>
              </>
            )}

            {activeTab === 'notes' && (
              <>
                <input
                  type="text"
                  required
                  value={editForm.course_code || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, course_code: e.target.value }))}
                  placeholder="Course code (e.g. CS-301)"
                  style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                />
                <input
                  type="text"
                  value={editForm.semester || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, semester: e.target.value }))}
                  placeholder="Semester (e.g. Fall 2026)"
                  style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                />
                <input
                  type="url"
                  value={editForm.file_url || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, file_url: e.target.value }))}
                  placeholder="Drive / PDF link (https://...)"
                  style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
                />
              </>
            )}

            {(activeTab === 'lost-found' || activeTab === 'complaints') && (
              <input
                type="text"
                value={editForm.location || ''}
                onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Location (e.g. Library, Block A, Hostel 2)"
                style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
              />
            )}

            {(activeTab === 'lost-found' || activeTab === 'marketplace') && (
              <input
                type="text"
                value={editForm.contact_info || ''}
                onChange={(e) => setEditForm((f) => ({ ...f, contact_info: e.target.value }))}
                placeholder="Contact info (phone / email)"
                style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
              />
            )}

            {activeTab !== 'notes' && (
              <input
                type="text"
                value={editForm.category || ''}
                onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                placeholder="Category"
                style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink }}
              />
            )}

            <textarea
              rows={3}
              value={editForm.description || ''}
              onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Details..."
              style={{ padding: '10px 12px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink, resize: 'vertical' }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                style={{ padding: '10px 16px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink, fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                style={{ padding: '10px 18px', borderRadius: 10, border: 0, background: '#1D4ED8', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}