'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FolderOpen, Trash2, Database, LayoutGrid } from 'lucide-react'

const nav = [
  { href: '/', icon: LayoutGrid, label: 'Drive' },
  { href: '/trash', icon: Trash2, label: 'Lixeira' },
  { href: '/storage', icon: Database, label: 'Armazenamento' },
]

export default function Sidebar() {
  const path = usePathname()
  return (
    <aside style={{ width: 64, minHeight: '100vh', background: '#111827', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 20, paddingBottom: 20, gap: 8, flexShrink: 0 }}>
      <div style={{ width: 40, height: 40, background: 'rgba(255,255,255,0.12)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
        <FolderOpen size={20} color="white" />
      </div>
      {nav.map(({ href, icon: Icon, label }) => {
        const active = path === href
        return (
          <Link key={href} href={href} title={label} style={{ width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? 'rgba(255,255,255,0.15)' : 'transparent', transition: 'background 0.15s', textDecoration: 'none' }}
            onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)' }}
            onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}>
            <Icon size={20} color={active ? 'white' : 'rgba(255,255,255,0.5)'} />
          </Link>
        )
      })}
    </aside>
  )
}
