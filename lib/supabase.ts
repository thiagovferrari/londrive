import { createClient } from '@supabase/supabase-js'

const FALLBACK_URL = 'https://bctfvcevyfqcaoejumtu.supabase.co'
const FALLBACK_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJjdGZ2Y2V2eWZxY2FvZWp1bXR1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5MTEyMzYsImV4cCI6MjA4NjQ4NzIzNn0.0K9Q0JCu8bHNMHFX7oPO9QVjTWml3VXJnNC5XaaICUs'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_KEY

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
