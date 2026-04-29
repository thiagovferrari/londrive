import { Image, FileText, Film, Music, File, Table, Presentation } from 'lucide-react'
import { getFileIcon } from '@/lib/utils'

const colors: Record<string, string> = {
  image: '#3b82f6',
  pdf: '#ef4444',
  doc: '#3b82f6',
  sheet: '#22c55e',
  slide: '#f59e0b',
  video: '#8b5cf6',
  audio: '#ec4899',
  file: '#6b7280',
}

const icons: Record<string, React.ElementType> = {
  image: Image,
  pdf: FileText,
  doc: FileText,
  sheet: Table,
  slide: Presentation,
  video: Film,
  audio: Music,
  file: File,
}

export default function FileIcon({ fileType, size = 20 }: { fileType: string; size?: number }) {
  const type = getFileIcon(fileType)
  const Icon = icons[type] || File
  const color = colors[type] || '#6b7280'
  return (
    <div style={{ width: size + 16, height: size + 16, borderRadius: 10, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={size} color={color} />
    </div>
  )
}
