import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ThemeToggle, { getThemeTokens } from '../components/ThemeToggle'

export default function Profile() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('uniconnect-theme')
    return saved ? saved === 'dark' : false
  })
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const [profile, setProfile] = useState({
    email: '',
    role: 'student',
    full_name: '',
    roll_no: '',
    department: '',
    semester: '',
    phone: '',
    bio: '',
    avatar_url: '',
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('uniconnect-theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      const sessionUser = data.session?.user || null
      if (!sessionUser) {
        navigate('/signin', { replace: true })
        return
      }
      setUser(sessionUser)

      const { data: row } = await supabase
        .from('users')
        .select('id, email, role, full_name, roll_no, department, semester, phone, bio, avatar_url')
        .eq('id', sessionUser.id)
        .single()

      if (!active) return
      if (row) {
        setProfile({
          email: row.email || sessionUser.email || '',
          role: row.role || 'student',
          full_name: row.full_name || '',
          roll_no: row.roll_no || '',
          department: row.department || '',
          semester: row.semester || '',
          phone: row.phone || '',
          bio: row.bio || '',
          avatar_url: row.avatar_url || '',
        })
      }
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [navigate])

  const getAvatarPathFromUrl = (url) => {
    if (!url) return null
    const marker = '/object/public/avatars/'
    const idx = url.indexOf(marker)
    if (idx === -1) return null
    return url.slice(idx + marker.length).split('?')[0]
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select a valid image file (JPG, PNG, WebP).' })
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image size must be under 2MB.' })
      return
    }

    setUploading(true)
    setMessage({ type: '', text: '' })

    const ext = (file.name.split('.').pop() || 'png').toLowerCase()
    const filePath = `${user.id}/avatar.${ext}`
    const oldPath = getAvatarPathFromUrl(profile.avatar_url)

    const { error: uploadErr } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true })

    if (uploadErr) {
      setUploading(false)
      setMessage({ type: 'error', text: `Upload failed: ${uploadErr.message}` })
      return
    }

    if (oldPath && oldPath !== filePath) {
      await supabase.storage.from('avatars').remove([oldPath])
    }

    const { data: publicData } = supabase.storage.from('avatars').getPublicUrl(filePath)
    const newUrl = `${publicData.publicUrl}?v=${Date.now()}`

    const { error: updErr } = await supabase
      .from('users')
      .update({ avatar_url: newUrl })
      .eq('id', user.id)

    setUploading(false)
    if (updErr) {
      setMessage({ type: 'error', text: updErr.message })
      return
    }

    setProfile((p) => ({ ...p, avatar_url: newUrl }))
    setMessage({ type: 'success', text: 'Profile picture updated!' })
    e.target.value = ''
  }

  const handleRemoveAvatar = async () => {
    if (!user) return
    setUploading(true)
    setMessage({ type: '', text: '' })

    const oldPath = getAvatarPathFromUrl(profile.avatar_url)
    if (oldPath) {
      const { error: rmErr } = await supabase.storage.from('avatars').remove([oldPath])
      if (rmErr) {
        setUploading(false)
        setMessage({ type: 'error', text: `Storage remove failed: ${rmErr.message}` })
        return
      }
    }

    const { error } = await supabase.from('users').update({ avatar_url: null }).eq('id', user.id)
    setUploading(false)
    if (error) {
      setMessage({ type: 'error', text: error.message })
      return
    }

    setProfile((p) => ({ ...p, avatar_url: '' }))
    setMessage({ type: 'success', text: 'Profile picture removed from profile and storage.' })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!user) return
    if (!profile.full_name.trim()) {
      setMessage({ type: 'error', text: 'Full name cannot be empty.' })
      return
    }

    setSaving(true)
    setMessage({ type: '', text: '' })

    const { error } = await supabase
      .from('users')
      .update({
        full_name: profile.full_name.trim(),
        roll_no: profile.roll_no.trim(),
        department: profile.department.trim(),
        semester: profile.semester.trim(),
        phone: profile.phone.trim(),
        bio: profile.bio.trim(),
      })
      .eq('id', user.id)

    setSaving(false)
    if (error) {
      setMessage({ type: 'error', text: error.message })
      return
    }
    setMessage({ type: 'success', text: 'Profile saved successfully!' })
  }

  const t = getThemeTokens(dark)
  const initials = (profile.full_name || profile.email || 'ST')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: dark ? t.bg : '#F8FAFC', color: t.muted, fontFamily: 'Inter, system-ui, sans-serif' }}>
        Loading profile...
      </div>
    )
  }

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '11px 14px',
    borderRadius: 12,
    border: `1px solid ${dark ? t.border : '#CBD5E1'}`,
    background: dark ? t.bg : '#F8FAFC',
    color: t.ink,
    fontSize: 14,
    outline: 'none',
  }

  return (
    <div style={{ minHeight: '100vh', background: dark ? t.bg : '#F8FAFC', color: t.ink, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header style={{ padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: dark ? t.bg : '#FFFFFF', borderBottom: `1px solid ${dark ? t.border : '#E2E8F0'}` }}>
        <Link
          to="/dashboard"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 999, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: dark ? t.surface : '#FFFFFF', color: t.ink, textDecoration: 'none', fontSize: 13.5, fontWeight: 600 }}
        >
          ← Back to Dashboard
        </Link>
        <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
      </header>

      <main style={{ maxWidth: 760, margin: '0 auto', padding: '32px 20px 60px' }}>
        <div style={{ borderRadius: 24, overflow: 'hidden', border: `1px solid ${dark ? t.border : '#E2E8F0'}`, background: dark ? t.surface : '#FFFFFF', boxShadow: dark ? '0 16px 40px rgba(0,0,0,0.35)' : '0 8px 30px rgba(15,23,42,0.05)' }}>
          <div style={{ height: 130, background: 'linear-gradient(135deg, #1D4ED8 0%, #3B82F6 55%, #0EA5E9 100%)' }} />

          <div style={{ padding: '0 28px 32px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginTop: -52, marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative' }}>
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name || 'Profile avatar'}
                      style={{ width: 108, height: 108, borderRadius: '50%', objectFit: 'cover', border: `4px solid ${dark ? t.surface : '#FFFFFF'}`, background: '#DBEAFE' }}
                    />
                  ) : (
                    <div style={{ width: 108, height: 108, borderRadius: '50%', border: `4px solid ${dark ? t.surface : '#FFFFFF'}`, background: '#DBEAFE', color: '#1D4ED8', fontSize: 34, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {initials}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    title="Change profile photo"
                    style={{ position: 'absolute', bottom: 4, right: 2, width: 32, height: 32, borderRadius: '50%', border: `2px solid ${dark ? t.surface : '#FFFFFF'}`, background: '#1D4ED8', color: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}
                  >
                    ✎
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    style={{ display: 'none' }}
                  />
                </div>

                <div style={{ paddingBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h1 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 700 }}>
                      {profile.full_name || 'Student'}
                    </h1>
                    <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', background: profile.role === 'admin' ? 'rgba(220,38,38,0.14)' : 'rgba(37,99,235,0.14)', color: profile.role === 'admin' ? '#DC2626' : '#1D4ED8' }}>
                      {profile.role.toUpperCase()}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: 13.5, color: t.muted }}>{profile.email}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  style={{ padding: '8px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#CBD5E1'}`, background: 'transparent', color: t.ink, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  {uploading ? 'Uploading...' : 'Change photo'}
                </button>
                {profile.avatar_url && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    disabled={uploading}
                    style={{ padding: '8px 14px', borderRadius: 10, border: `1px solid ${dark ? t.border : '#E2E8F0'}`, background: 'transparent', color: '#EF4444', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {message.text && (
              <div style={{ marginBottom: 18, padding: '12px 14px', borderRadius: 12, fontSize: 13.5, background: message.type === 'error' ? 'rgba(239,68,68,0.12)' : 'rgba(22,163,74,0.12)', border: `1px solid ${message.type === 'error' ? 'rgba(239,68,68,0.35)' : 'rgba(22,163,74,0.35)'}`, color: message.type === 'error' ? '#EF4444' : '#16A34A' }}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: t.muted, marginBottom: 6 }}>Full Name</label>
                <input
                  type="text"
                  required
                  value={profile.full_name}
                  onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: t.muted, marginBottom: 6 }}>Roll No</label>
                <input
                  type="text"
                  placeholder="e.g. F2023266955"
                  value={profile.roll_no}
                  onChange={(e) => setProfile((p) => ({ ...p, roll_no: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: t.muted, marginBottom: 6 }}>Department</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science"
                  value={profile.department}
                  onChange={(e) => setProfile((p) => ({ ...p, department: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: t.muted, marginBottom: 6 }}>Semester</label>
                <input
                  type="text"
                  placeholder="e.g. 7th Semester"
                  value={profile.semester}
                  onChange={(e) => setProfile((p) => ({ ...p, semester: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: t.muted, marginBottom: 6 }}>Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. 0300-1234567"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: t.muted, marginBottom: 6 }}>Bio</label>
                <textarea
                  rows={3}
                  placeholder="Tell campus mates a bit about yourself..."
                  value={profile.bio}
                  onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ padding: '12px 24px', borderRadius: 12, border: 0, background: '#1D4ED8', color: '#FFFFFF', fontWeight: 600, fontSize: 14.5, cursor: 'pointer' }}
                >
                  {saving ? 'Saving changes...' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}