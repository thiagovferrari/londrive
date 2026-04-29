export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const folderId = req.nextUrl.searchParams.get('folder_id')
  if (!folderId) return NextResponse.json({ error: 'folder_id required' }, { status: 400 })
  const { data, error } = await supabase
    .from('text_blocks')
    .select('*')
    .eq('folder_id', folderId)
    .order('created_at', { ascending: true })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const { folder_id, title, content } = await req.json()
  const { data, error } = await supabase
    .from('text_blocks')
    .insert({ folder_id, title: title || 'Untitled', content: content || '' })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
