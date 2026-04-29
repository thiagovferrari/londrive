'use client'
import { useEffect, useState, useCallback } from 'react'
import { Trash2, RotateCcw, AlertTriangle } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import Modal from '@/components/Modal'
import { type Folder } from '@/lib/supabase'
import { formatDate } from '@/lib/utils'

export default function TrashPage() {
  const [folders, setFolders] = useState<Folder[]>([])
  const [loading, setLoading] = useState(true)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [confirmAll, setConfirmAll] = useState(false)

  const load = useCallback(async () => {
    const res = await fetch('/api/trash')
    const data = await res.json()
    setFolders(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function restore(id: string) {
    await fetch(`/api/folders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ deleted_at: null }) })
    setFolders(prev => prev.filter(f => f.id !== id))
  }

  async function deletePermanently(id: string) {
    await fetch(`/api/folders/${id}`, { method: 'DELETE' })
    setFolders(prev => prev.filter(f => f.id !== id))
    setConfirmId(null)
  }

  async function emptyTrash() {
    await Promise.all(folders.map(f => fetch(`/api/folders/${f.id}`, { method: 'DELETE' })))
    setFolders([])
    setConfirmAll(false)
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>Lixeira</h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 2 }}>{folders.length} pasta{folders.length !== 1 ? 's' : ''} na lixeira</p>
          </div>
          {folders.length > 0 && (
            <button className="btn btn-danger" onClick={() => setConfirmAll(true)}>
              <Trash2 size={14} /> Esvaziar Lixeira
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...Array(3)].map((_, i) => <div key={i} style={{ height: 68, borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--border)' }} />)}
          </div>
        ) : folders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <Trash2 size={48} color="var(--text-tertiary)" style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--text-secondary)' }}>Lixeira vazia</p>
            <p style={{ fontSize: 14, color: 'var(--text-tertiary)', marginTop: 8 }}>Pastas excluídas aparecem aqui</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {folders.map(folder => (
              <div key={folder.id} className="card animate-in" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Trash2 size={18} color="#ef4444" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{folder.name}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Excluído em {folder.deleted_at ? formatDate(folder.deleted_at) : '—'}</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-ghost" onClick={() => restore(folder.id)} style={{ padding: '6px 12px', fontSize: 13 }}>
                    <RotateCcw size={13} /> Restaurar
                  </button>
                  <button className="btn btn-danger" onClick={() => setConfirmId(folder.id)} style={{ padding: '6px 12px', fontSize: 13 }}>
                    <Trash2 size={13} /> Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {confirmId && (
        <Modal title="Excluir Permanentemente" onClose={() => setConfirmId(null)} size="sm">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', gap: 12, padding: 14, borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca' }}>
              <AlertTriangle size={18} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 14, color: '#991b1b', lineHeight: 1.5 }}>Esta ação é irreversível. A pasta e todos os seus arquivos serão excluídos permanentemente.</p>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmId(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => deletePermanently(confirmId)}>Excluir Permanentemente</button>
            </div>
          </div>
        </Modal>
      )}

      {confirmAll && (
        <Modal title="Esvaziar Lixeira" onClose={() => setConfirmAll(false)} size="sm">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', gap: 12, padding: 14, borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca' }}>
              <AlertTriangle size={18} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 14, color: '#991b1b', lineHeight: 1.5 }}>Todas as {folders.length} pasta{folders.length !== 1 ? 's' : ''} e seus arquivos serão excluídos permanentemente.</p>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmAll(false)}>Cancelar</button>
              <button className="btn btn-danger" onClick={emptyTrash}>Esvaziar Tudo</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
