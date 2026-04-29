export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const updates: Record<string, unknown> = {}
  if (body.name !== undefined) updates.name = body.name
  if (body.deleted_at !== undefined) updates.deleted_at = body.deleted_at
  const { data, error } = await supabase.from('files').update(updates).eq('id', id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: file } = await supabase.from('files').select('file_url').eq('id', id).single()
  if (file?.file_url) {
    const url = file.file_url as string
    const parts = url.split('/drive-files/')
    const path = parts[1] ? decodeURIComponent(parts[1]) : ''
    if (path) await supabase.storage.from('drive-files').remove([path])
  }
  const { error } = await supabase.from('files').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
