import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Folder = {
  id: string
  name: string
  slug: string
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export type FileRecord = {
  id: string
  folder_id: string
  name: string
  original_name: string
  file_url: string
  file_type: string
  file_size: number
  created_at: string
  deleted_at: string | null
}

export type TextBlock = {
  id: string
  folder_id: string
  title: string
  content: string
  created_at: string
  updated_at: string
}
