'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Folder, MoreHorizontal, Pencil, Trash2, ExternalLink, Search, Copy, Check } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import Modal from '@/components/Modal'
import { type Folder as FolderType } from '@/lib/supabase'
import { formatDate } from '@/lib/utils'

export default function HomePage() {
  const [folders, setFolders] = useState<FolderType[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState('')
  const [menu, setMenu] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [supabaseError, setSupabaseError] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/folders')
      const data = await res.json()
      if (!res.ok || data?.error || !Array.isArray(data)) {
        setSupabaseError(true)
        setFolders([])
        setLoading(false)
        return
      }
      setFolders(data.filter((f: FolderType) => f?.id && f?.name))
      setSupabaseError(false)
    } catch {
      setSupabaseError(true)
      setFolders([])
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    const handler = () => setMenu(null)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  async function createFolder() {
    if (!newName.trim()) return
    setCreating(true)
    const res = await fetch('/api/folders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName }) })
    const folder = await res.json()
    setFolders(prev => [folder, ...prev])
    setNewName('')
    setShowCreate(false)
    setCreating(false)
  }

  async function trashFolder(id: string) {
    await fetch(`/api/folders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ deleted_at: new Date().toISOString() }) })
    setFolders(prev => prev.filter(f => f.id !== id))
    setMenu(null)
  }

  async function renameFolder() {
    if (!renaming) return
    await fetch(`/api/folders/${renaming.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: renaming.name }) })
    setFolders(prev => prev.map(f => f.id === renaming.id ? { ...f, name: renaming.name } : f))
    setRenaming(null)
  }

  function copyLink(slug: string) {
    const origin = window.location.origin
    navigator.clipboard.writeText(`${origin}/f/${slug}`)
    setCopied(slug)
    setTimeout(() => setCopied(null), 2000)
    setMenu(null)
  }

  const filtered = folders.filter(f => f?.name?.toLowerCase().includes(search.toLowerCase()))
  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', padding: 32 }}>
        {/* Supabase not configured banner */}
        {supabaseError && (
          <div style={{ marginBottom: 24, padding: '14px 18px', borderRadius: 12, background: '#fffbeb', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 18 }}>⚙️</span>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#92400e' }}>Variáveis de ambiente não configuradas no Vercel</p>
              <p style={{ fontSize: 13, color: '#b45309', marginTop: 2 }}>
                Vá em <strong>Vercel → Project → Settings → Environment Variables</strong> e adicione{' '}
                <code style={{ background: '#fef3c7', padding: '1px 5px', borderRadius: 4 }}>NEXT_PUBLIC_SUPABASE_URL</code> e{' '}
                <code style={{ background: '#fef3c7', padding: '1px 5px', borderRadius: 4 }}>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, depois faça Redeploy.
              </p>
            </div>
          </div>
        )}
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>LonDrive</h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 2 }}>{folders.length} pasta{folders.length !== 1 ? 's' : ''} salvas</p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} color="var(--text-tertiary)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar pastas..." style={{ paddingLeft: 36, paddingRight: 16, height: 38, borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 14, color: 'var(--text-primary)', outline: 'none', width: 220 }} />
            </div>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <Plus size={16} /> Nova Pasta
            </button>
          </div>
        </div>

        {/* Folders Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {[...Array(6)].map((_, i) => <div key={i} style={{ height: 100, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <Folder size={48} color="var(--text-tertiary)" style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--text-secondary)' }}>{search ? 'Nenhuma pasta encontrada' : 'Nenhuma pasta criada ainda'}</p>
            {!search && <p style={{ fontSize: 14, color: 'var(--text-tertiary)', marginTop: 8 }}>Crie sua primeira pasta para começar</p>}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {filtered.map(folder => (
              <div key={folder.id} className="card animate-in" style={{ padding: 20, position: 'relative', transition: 'box-shadow 0.15s, transform 0.15s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-md)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                  <Link href={`/f/${folder.slug}`} style={{ flex: 1, textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Folder size={20} color="#6b7280" />
                    </div>
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>{folder.name}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>{formatDate(folder.created_at)}</p>
                    </div>
                  </Link>
                  <div style={{ position: 'relative' }}>
                    <button onClick={e => { e.stopPropagation(); setMenu(menu === folder.id ? null : folder.id) }}
                      style={{ width: 28, height: 28, borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface-secondary)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                      <MoreHorizontal size={16} />
                    </button>
                    {menu === folder.id && (
                      <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', right: 0, top: 32, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, boxShadow: 'var(--shadow-lg)', zIndex: 20, minWidth: 180, overflow: 'hidden' }}>
                        {[
                          { icon: copied === folder.slug ? Check : Copy, label: copied === folder.slug ? 'Copiado!' : 'Copiar Link', action: () => copyLink(folder.slug), danger: false },
                          { icon: Pencil, label: 'Renomear', action: () => { setRenaming({ id: folder.id, name: folder.name }); setMenu(null) }, danger: false },
                        ].map(({ icon: Icon, label, action, danger }) => (
                          <button key={label} onClick={action} style={{ width: '100%', padding: '10px 14px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: danger ? '#ef4444' : 'var(--text-primary)' }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = danger ? '#fef2f2' : 'var(--surface-secondary)'}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                            <Icon size={14} /> {label}
                          </button>
                        ))}
                        <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                        <button onClick={() => trashFolder(folder.id)} style={{ width: '100%', padding: '10px 14px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#ef4444' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#fef2f2'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                          <Trash2 size={14} /> Mover p/ Lixeira
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <Link href={`/f/${folder.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4, overflow: 'hidden' }}>
                    <ExternalLink size={10} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{origin}/f/{folder.slug}</span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>

      {showCreate && (
        <Modal title="Nova Pasta" onClose={() => { setShowCreate(false); setNewName('') }} size="sm">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') createFolder() }} placeholder="Nome da pasta" style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', fontSize: 14, outline: 'none', background: 'var(--surface-secondary)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => { setShowCreate(false); setNewName('') }}>Cancelar</button>
              <button className="btn btn-primary" onClick={createFolder} disabled={creating || !newName.trim()}>{creating ? 'Criando...' : 'Criar Pasta'}</button>
            </div>
          </div>
        </Modal>
      )}

      {renaming && (
        <Modal title="Renomear Pasta" onClose={() => setRenaming(null)} size="sm">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <input autoFocus value={renaming.name} onChange={e => setRenaming({ ...renaming, name: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') renameFolder() }} style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', fontSize: 14, outline: 'none', background: 'var(--surface-secondary)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setRenaming(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={renameFolder}>Salvar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
