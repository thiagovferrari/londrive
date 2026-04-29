'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Upload, Plus, Trash2, Pencil, Copy, Check, X, Save, FileText, ExternalLink, MoreHorizontal, ChevronDown, ChevronUp } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import Modal from '@/components/Modal'
import FileIcon from '@/components/FileIcon'
import { type Folder, type FileRecord, type TextBlock } from '@/lib/supabase'
import { formatBytes, formatDate } from '@/lib/utils'

export default function FolderPage() {
  const { slug } = useParams<{ slug: string }>()
  const [folder, setFolder] = useState<Folder | null>(null)
  const [files, setFiles] = useState<FileRecord[]>([])
  const [blocks, setBlocks] = useState<TextBlock[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [fileMenu, setFileMenu] = useState<string | null>(null)
  const [renamingFile, setRenamingFile] = useState<{ id: string; name: string } | null>(null)
  const [editingBlock, setEditingBlock] = useState<string | null>(null)
  const [blockEdits, setBlockEdits] = useState<Record<string, { title: string; content: string }>>({})
  const [copied, setCopied] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [collapsedBlocks, setCollapsedBlocks] = useState<Set<string>>(new Set())
  const fileInputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    const res = await fetch('/api/folders')
    const all: Folder[] = await res.json()
    const found = all.find(f => f.slug === slug)
    if (!found) return
    setFolder(found)
    const [filesRes, blocksRes] = await Promise.all([
      fetch(`/api/files?folder_id=${found.id}`),
      fetch(`/api/text-blocks?folder_id=${found.id}`)
    ])
    setFiles(await filesRes.json())
    setBlocks(await blocksRes.json())
  }, [slug])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    const handler = () => setFileMenu(null)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  async function uploadFiles(fileList: FileList) {
    if (!folder || fileList.length === 0) return
    setUploading(true)
    setUploadProgress(0)
    const total = fileList.length
    for (let i = 0; i < total; i++) {
      const file = fileList[i]
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder_id', folder.id)
      try {
        const uploadRes = await fetch('/api/storage', { method: 'POST', body: formData })
        const { url, size, type, name: fileName } = await uploadRes.json()
        const fileRes = await fetch('/api/files', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folder_id: folder.id, name: fileName, original_name: fileName, file_url: url, file_type: type, file_size: size })
        })
        const newFile = await fileRes.json()
        setFiles(prev => [newFile, ...prev])
      } catch (e) { console.error('Upload failed', e) }
      setUploadProgress(Math.round(((i + 1) / total) * 100))
    }
    setUploading(false)
    setUploadProgress(0)
  }

  async function deleteFile(id: string) {
    await fetch(`/api/files/${id}`, { method: 'DELETE' })
    setFiles(prev => prev.filter(f => f.id !== id))
    setConfirmDelete(null)
  }

  async function renameFile() {
    if (!renamingFile) return
    await fetch(`/api/files/${renamingFile.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: renamingFile.name }) })
    setFiles(prev => prev.map(f => f.id === renamingFile.id ? { ...f, name: renamingFile.name } : f))
    setRenamingFile(null)
  }

  async function addBlock() {
    if (!folder) return
    const res = await fetch('/api/text-blocks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folder_id: folder.id, title: 'Novo Bloco', content: '' }) })
    const block = await res.json()
    setBlocks(prev => [...prev, block])
    setEditingBlock(block.id)
    setBlockEdits(prev => ({ ...prev, [block.id]: { title: block.title, content: block.content } }))
  }

  async function saveBlock(id: string) {
    const edit = blockEdits[id]
    if (!edit) return
    await fetch(`/api/text-blocks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edit) })
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...edit } : b))
    setEditingBlock(null)
  }

  async function deleteBlock(id: string) {
    await fetch(`/api/text-blocks/${id}`, { method: 'DELETE' })
    setBlocks(prev => prev.filter(b => b.id !== id))
  }

  function startEdit(block: TextBlock) {
    setEditingBlock(block.id)
    setBlockEdits(prev => ({ ...prev, [block.id]: { title: block.title, content: block.content } }))
  }

  function copyLink() {
    if (!folder) return
    navigator.clipboard.writeText(`${window.location.origin}/f/${folder.slug}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function toggleBlock(id: string) {
    setCollapsedBlocks(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }

  if (!folder) return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Pasta não encontrada</p>
      </div>
    </div>
  )

  const imageFiles = files.filter(f => f.file_type.startsWith('image/'))
  const otherFiles = files.filter(f => !f.file_type.startsWith('image/'))

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', padding: 32 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Link href="/" style={{ width: 36, height: 36, borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
              <ArrowLeft size={16} color="var(--text-secondary)" />
            </Link>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>{folder.name}</h1>
              <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>{files.length} arquivo{files.length !== 1 ? 's' : ''} · {blocks.length} bloco{blocks.length !== 1 ? 's' : ''} de texto</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost" onClick={copyLink} style={{ gap: 6 }}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copiado!' : 'Copiar Link'}
            </button>
            <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              <Upload size={14} /> {uploading ? `Enviando... ${uploadProgress}%` : 'Enviar Arquivos'}
            </button>
          </div>
        </div>

        {/* URL Bar */}
        <div className="card" style={{ padding: '10px 16px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
          <ExternalLink size={14} color="var(--text-tertiary)" />
          <a href={`/f/${folder.slug}`} target="_blank" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none', flex: 1 }}>
            {typeof window !== 'undefined' ? window.location.origin : ''}/f/{folder.slug}
          </a>
          <button onClick={copyLink} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
            {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>

        {/* Drop Zone */}
        <div className={`drop-zone${dragging ? ' active' : ''}`} style={{ padding: 32, textAlign: 'center', marginBottom: 28, cursor: 'pointer' }}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); uploadFiles(e.dataTransfer.files) }}>
          <Upload size={24} color={dragging ? 'var(--accent)' : 'var(--text-tertiary)'} style={{ margin: '0 auto 8px' }} />
          <p style={{ fontSize: 14, fontWeight: 500, color: dragging ? 'var(--accent)' : 'var(--text-secondary)' }}>
            {uploading ? `Enviando arquivos... ${uploadProgress}%` : 'Arraste arquivos aqui ou clique para selecionar'}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 4 }}>Imagens, PDFs, documentos e mais</p>
          {uploading && (
            <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden', marginTop: 16, maxWidth: 300, margin: '16px auto 0' }}>
              <div style={{ height: '100%', width: `${uploadProgress}%`, background: 'var(--accent)', borderRadius: 2, transition: 'width 0.2s' }} />
            </div>
          )}
        </div>
        <input ref={fileInputRef} type="file" multiple style={{ display: 'none' }} onChange={e => { if (e.target.files) { uploadFiles(e.target.files); e.target.value = '' } }} />

        {/* Image Gallery */}
        {imageFiles.length > 0 && (
          <section style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Imagens ({imageFiles.length})</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
              {imageFiles.map(file => (
                <div key={file.id} className="card" style={{ overflow: 'hidden', position: 'relative' }}
                  onMouseEnter={e => { const overlay = (e.currentTarget as HTMLElement).querySelector('.img-overlay') as HTMLElement; if (overlay) overlay.style.opacity = '1' }}
                  onMouseLeave={e => { const overlay = (e.currentTarget as HTMLElement).querySelector('.img-overlay') as HTMLElement; if (overlay) overlay.style.opacity = '0' }}>
                  <a href={file.file_url} target="_blank" rel="noopener noreferrer">
                    <img src={file.file_url} alt={file.name} style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }} loading="lazy" />
                  </a>
                  <div style={{ padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{file.name}</span>
                    <div style={{ position: 'relative' }}>
                      <button onClick={e => { e.stopPropagation(); setFileMenu(fileMenu === file.id ? null : file.id) }}
                        style={{ width: 24, height: 24, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <MoreHorizontal size={14} color="var(--text-tertiary)" />
                      </button>
                      {fileMenu === file.id && <FileContextMenu file={file} onRename={() => { setRenamingFile({ id: file.id, name: file.name }); setFileMenu(null) }} onDelete={() => { setConfirmDelete(file.id); setFileMenu(null) }} />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Other Files */}
        {otherFiles.length > 0 && (
          <section style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Arquivos ({otherFiles.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {otherFiles.map(file => (
                <div key={file.id} className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <FileIcon fileType={file.file_type} size={18} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <a href={file.file_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                      <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</p>
                    </a>
                    <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{formatBytes(file.file_size)} · {formatDate(file.created_at)}</p>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <button onClick={e => { e.stopPropagation(); setFileMenu(fileMenu === file.id ? null : file.id) }}
                      style={{ width: 28, height: 28, borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MoreHorizontal size={16} color="var(--text-tertiary)" />
                    </button>
                    {fileMenu === file.id && <FileContextMenu file={file} onRename={() => { setRenamingFile({ id: file.id, name: file.name }); setFileMenu(null) }} onDelete={() => { setConfirmDelete(file.id); setFileMenu(null) }} />}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {files.length === 0 && !uploading && (
          <div style={{ textAlign: 'center', padding: '32px 0', marginBottom: 32 }}>
            <p style={{ fontSize: 14, color: 'var(--text-tertiary)' }}>Nenhum arquivo ainda. Faça upload acima.</p>
          </div>
        )}

        {/* Text Blocks */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Blocos de Texto ({blocks.length})</h2>
            <button className="btn btn-ghost" onClick={addBlock} style={{ padding: '6px 14px', fontSize: 13 }}>
              <Plus size={14} /> Novo Bloco
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {blocks.map(block => (
              <div key={block.id} className="card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: collapsedBlocks.has(block.id) ? 'none' : '1px solid var(--border)' }}>
                  <FileText size={16} color="var(--text-tertiary)" />
                  {editingBlock === block.id ? (
                    <input value={blockEdits[block.id]?.title || ''} onChange={e => setBlockEdits(prev => ({ ...prev, [block.id]: { ...prev[block.id], title: e.target.value } }))}
                      style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', outline: 'none' }} />
                  ) : (
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{block.title}</span>
                  )}
                  <div style={{ display: 'flex', gap: 6 }}>
                    {editingBlock === block.id ? (
                      <>
                        <button onClick={() => saveBlock(block.id)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6, border: 'none', background: 'var(--accent)', color: 'white', cursor: 'pointer', fontSize: 12 }}><Save size={12} /> Salvar</button>
                        <button onClick={() => setEditingBlock(null)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}><X size={12} /></button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(block)} style={{ width: 28, height: 28, borderRadius: 7, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}><Pencil size={13} /></button>
                        <button onClick={() => deleteBlock(block.id)} style={{ width: 28, height: 28, borderRadius: 7, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}><Trash2 size={13} /></button>
                      </>
                    )}
                    <button onClick={() => toggleBlock(block.id)} style={{ width: 28, height: 28, borderRadius: 7, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
                      {collapsedBlocks.has(block.id) ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                    </button>
                  </div>
                </div>
                {!collapsedBlocks.has(block.id) && (
                  <div style={{ padding: 16 }}>
                    {editingBlock === block.id ? (
                      <textarea value={blockEdits[block.id]?.content || ''} onChange={e => setBlockEdits(prev => ({ ...prev, [block.id]: { ...prev[block.id], content: e.target.value } }))}
                        placeholder="Escreva aqui..." rows={6}
                        style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 14, color: 'var(--text-primary)', outline: 'none', resize: 'vertical', lineHeight: 1.7 }} />
                    ) : (
                      <p style={{ fontSize: 14, color: block.content ? 'var(--text-primary)' : 'var(--text-tertiary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                        {block.content || 'Sem conteúdo. Clique em editar para escrever.'}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
            {blocks.length === 0 && (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <p style={{ fontSize: 14, color: 'var(--text-tertiary)' }}>Nenhum bloco de texto. Crie um acima.</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {renamingFile && (
        <Modal title="Renomear Arquivo" onClose={() => setRenamingFile(null)} size="sm">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <input autoFocus value={renamingFile.name} onChange={e => setRenamingFile({ ...renamingFile, name: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') renameFile() }} style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', fontSize: 14, outline: 'none', background: 'var(--surface-secondary)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setRenamingFile(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={renameFile}>Salvar</button>
            </div>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Excluir Arquivo" onClose={() => setConfirmDelete(null)} size="sm">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Tem certeza? O arquivo será excluído permanentemente.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => deleteFile(confirmDelete)}>Excluir</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function FileContextMenu({ file, onRename, onDelete }: { file: FileRecord; onRename: () => void; onDelete: () => void }) {
  return (
    <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', right: 0, top: 32, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, boxShadow: 'var(--shadow-lg)', zIndex: 20, minWidth: 160, overflow: 'hidden' }}>
      <a href={file.file_url} target="_blank" rel="noopener noreferrer" style={{ width: '100%', padding: '10px 14px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-primary)', textDecoration: 'none' }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface-secondary)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
        <ExternalLink size={13} /> Abrir
      </a>
      <button onClick={onRename} style={{ width: '100%', padding: '10px 14px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-primary)' }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface-secondary)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
        <Pencil size={13} /> Renomear
      </button>
      <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
      <button onClick={onDelete} style={{ width: '100%', padding: '10px 14px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#ef4444' }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#fef2f2'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
        <Trash2 size={13} /> Excluir
      </button>
    </div>
  )
}
