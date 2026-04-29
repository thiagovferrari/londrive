import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'LonDrive Folder'
export const size = { width: 1200, height: 630 }

export default function OGImage() {
  return new ImageResponse(
    <div style={{ background: '#f0f2f5', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: 48, fontWeight: 700, color: '#111827' }}>LonDrive</div>
    </div>
  )
}
