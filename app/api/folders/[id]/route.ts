export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (body.name !== undefined) updates.name = body.name
  if (body.deleted_at !== undefined) updates.deleted_at = body.deleted_at
  const { data, error } = await supabase
    .from('folders')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  // Get all files to delete from storage
  const { data: files } = await supabase.from('files').select('file_url').eq('folder_id', id)
  if (files?.length) {
    const paths = files.map(f => {
      const url = f.file_url as string
      const parts = url.split('/drive-files/')
      return parts[1] ? decodeURIComponent(parts[1]) : ''
    }).filter(Boolean)
    if (paths.length) await supabase.storage.from('drive-files').remove(paths)
  }
  const { error } = await supabase.from('folders').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
