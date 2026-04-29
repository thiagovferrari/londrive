export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const folderId = req.nextUrl.searchParams.get('folder_id')
  if (!folderId) return NextResponse.json({ error: 'folder_id required' }, { status: 400 })
  const { data, error } = await supabase
    .from('files')
    .select('*')
    .eq('folder_id', folderId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { folder_id, name, original_name, file_url, file_type, file_size } = body
  const { data, error } = await supabase
    .from('files')
    .insert({ folder_id, name, original_name, file_url, file_type, file_size })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
