export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File
  const folderId = formData.get('folder_id') as string
  if (!file || !folderId) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  const ext = file.name.split('.').pop()
  const timestamp = Date.now()
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `${folderId}/${timestamp}_${safeName}`
  const arrayBuffer = await file.arrayBuffer()
  const buffer = new Uint8Array(arrayBuffer)
  const { error: uploadError } = await supabase.storage
    .from('drive-files')
    .upload(path, buffer, { contentType: file.type, upsert: false })
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 })
  const { data: urlData } = supabase.storage.from('drive-files').getPublicUrl(path)
  return NextResponse.json({ url: urlData.publicUrl, path, size: file.size, type: file.type, name: file.name })
}

export async function GET() {
  // Get storage usage stats
  const { data: files } = await supabase.from('files').select('file_size').is('deleted_at', null)
  const totalUsed = files?.reduce((acc, f) => acc + (f.file_size || 0), 0) || 0
  // Supabase free tier: 1GB storage
  const totalLimit = 1 * 1024 * 1024 * 1024
  const percentage = Math.min((totalUsed / totalLimit) * 100, 100)
  return NextResponse.json({ used: totalUsed, limit: totalLimit, percentage: parseFloat(percentage.toFixed(2)) })
}
