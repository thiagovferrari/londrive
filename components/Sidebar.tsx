'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FolderClosed, Trash2, Database, Sparkles, Plus } from 'lucide-react'
import { type Folder } from '@/lib/supabase'

const mainNav = [
  { href: '/', icon: FolderClosed, label: 'Drive' },
  { href: '/storage', icon: Database, label: 'Armazenamento' },
  { href: '/trash', icon: Trash2, label: 'Lixeira' },
]

export default function Sidebar() {
  const path = usePathname()
  const [folders, setFolders] = useState<Folder[]>([])
  const [storageInfo, setStorageInfo] = useState<{ percentage: number } | null>(null)

  useEffect(() => {
    fetch('/api/folders').then(r => r.json()).then(d => {
      if (Array.isArray(d)) setFolders(d.filter((f: Folder) => f?.id && f?.name).slice(0, 8))
    }).catch(() => {})
    fetch('/api/storage').then(r => r.json()).then(setStorageInfo).catch(() => {})
  }, [path])

  return (
    <aside style={{
      width: 260,
      minHeight: '100vh',
      background: 'rgba(255,255,255,0.6)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      borderRight: '1px solid rgba(0,0,0,0.06)',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 16px',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 24px' }}>
        <div style={{ width: 32, height: 32, background: '#111827', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sparkles size={16} color="white" />
        </div>
        <span style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>LonDrive</span>
      </div>

      {/* Main Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {mainNav.map(({ href, icon: Icon, label }) => {
          const active = path === href
          return (
            <Link key={href} href={href} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 12,
              background: active ? 'rgba(17,24,39,0.95)' : 'transparent',
              color: active ? 'white' : 'var(--text-primary)',
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: active ? 600 : 500,
              transition: 'all 0.15s ease',
            }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.04)' }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}>
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Folders Section */}
      <div style={{ marginTop: 28, flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px 10px' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-tertiary)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Pastas {folders.length > 0 && <span style={{ color: 'var(--text-tertiary)', marginLeft: 4 }}>({folders.length})</span>}
          </span>
          <Link href="/" style={{ width: 18, height: 18, borderRadius: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.05)', color: 'var(--text-secondary)' }}>
            <Plus size={11} />
          </Link>
        </div>
        <div style={{ overflowY: 'auto', flex: 1, paddingRight: 4 }}>
          {folders.length === 0 ? (
            <p style={{ padding: '4px 14px', fontSize: 12, color: 'var(--text-tertiary)' }}>Nenhuma pasta</p>
          ) : (
            folders.map(folder => {
              const active = path === `/f/${folder.slug}`
              return (
                <Link key={folder.id} href={`/f/${folder.slug}`} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 14px',
                  borderRadius: 10,
                  textDecoration: 'none',
                  fontSize: 13,
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: active ? 600 : 500,
                  background: active ? 'rgba(0,0,0,0.06)' : 'transparent',
                  transition: 'all 0.12s ease',
                  marginBottom: 1,
                }}
                  onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.03)' }}
                  onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}>
                  <FolderClosed size={14} strokeWidth={1.7} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{folder.name}</span>
                </Link>
              )
            })
          )}
        </div>
      </div>

      {/* Storage indicator */}
      {storageInfo && (
        <Link href="/storage" style={{
          marginTop: 16,
          padding: '12px 14px',
          borderRadius: 12,
          background: 'rgba(0,0,0,0.03)',
          border: '1px solid rgba(0,0,0,0.05)',
          textDecoration: 'none',
          display: 'block',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Armazenamento</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>{storageInfo.percentage.toFixed(1)}%</span>
          </div>
          <div style={{ height: 4, background: 'rgba(0,0,0,0.08)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${Math.max(storageInfo.percentage, 2)}%`,
              background: storageInfo.percentage > 80 ? '#ef4444' : storageInfo.percentage > 60 ? '#f59e0b' : '#111827',
              borderRadius: 2,
              transition: 'width 0.6s ease',
            }} />
          </div>
        </Link>
      )}
    </aside>
  )
}
