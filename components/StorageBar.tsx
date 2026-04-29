'use client'
import { useEffect, useState } from 'react'
import { formatBytes } from '@/lib/utils'

interface StorageInfo { used: number; limit: number; percentage: number }

export default function StorageBar() {
  const [info, setInfo] = useState<StorageInfo | null>(null)

  useEffect(() => {
    fetch('/api/storage').then(r => r.json()).then(setInfo)
  }, [])

  if (!info) return null

  const color = info.percentage > 80 ? '#ef4444' : info.percentage > 60 ? '#f59e0b' : '#22c55e'

  return (
    <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
      <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 6, fontWeight: 500 }}>ARMAZENAMENTO</div>
      <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden', marginBottom: 6 }}>
        <div style={{ height: '100%', width: `${info.percentage}%`, background: color, borderRadius: 2, transition: 'width 0.5s ease' }} />
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
        {formatBytes(info.used)} / {formatBytes(info.limit)} ({info.percentage.toFixed(1)}%)
      </div>
    </div>
  )
}
