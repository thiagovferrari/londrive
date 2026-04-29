'use client'
import { useEffect, useState } from 'react'
import { Database, HardDrive, AlertCircle } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import { formatBytes } from '@/lib/utils'

interface StorageInfo { used: number; limit: number; percentage: number }

export default function StoragePage() {
  const [info, setInfo] = useState<StorageInfo | null>(null)

  useEffect(() => {
    fetch('/api/storage').then(r => r.json()).then(setInfo)
  }, [])

  const color = !info ? '#6b7280' : info.percentage > 80 ? '#ef4444' : info.percentage > 60 ? '#f59e0b' : '#22c55e'
  const label = !info ? '' : info.percentage > 80 ? 'Crítico' : info.percentage > 60 ? 'Atenção' : 'Normal'

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', padding: 32 }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>Armazenamento</h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 2 }}>Uso do espaço no Supabase Storage</p>
        </div>

        {!info ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
            <p style={{ color: 'var(--text-tertiary)' }}>Carregando...</p>
          </div>
        ) : (
          <div style={{ maxWidth: 600 }}>
            <div className="card" style={{ padding: 28, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Database size={24} color={color} />
                </div>
                <div>
                  <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>{info.percentage.toFixed(1)}% utilizado</p>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{formatBytes(info.used)} de {formatBytes(info.limit)}</p>
                </div>
                <div style={{ marginLeft: 'auto', padding: '4px 12px', borderRadius: 100, background: `${color}18`, border: `1px solid ${color}33` }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color }}>{label}</span>
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ height: 12, background: 'var(--border)', borderRadius: 6, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${info.percentage}%`, background: color, borderRadius: 6, transition: 'width 0.8s cubic-bezier(0.34,1.56,0.64,1)' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-tertiary)' }}>
                <span>0 B</span>
                <span>{formatBytes(info.limit)}</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { label: 'Usado', value: formatBytes(info.used), icon: HardDrive, color: color },
                { label: 'Disponível', value: formatBytes(info.limit - info.used), icon: HardDrive, color: '#22c55e' },
              ].map(({ label: l, value, icon: Icon, color: c }) => (
                <div key={l} className="card" style={{ padding: 20 }}>
                  <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 8, fontWeight: 500 }}>{l.toUpperCase()}</p>
                  <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>{value}</p>
                </div>
              ))}
            </div>

            {info.percentage > 80 && (
              <div style={{ marginTop: 20, padding: 16, borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca', display: 'flex', gap: 12 }}>
                <AlertCircle size={18} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 14, color: '#991b1b', lineHeight: 1.5 }}>Seu armazenamento está quase cheio. Considere excluir arquivos ou atualizar seu plano no Supabase.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
