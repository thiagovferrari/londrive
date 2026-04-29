-- Create folders table
CREATE TABLE IF NOT EXISTS folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Create files table
CREATE TABLE IF NOT EXISTS files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folder_id UUID REFERENCES folders(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Create text_blocks table
CREATE TABLE IF NOT EXISTS text_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folder_id UUID REFERENCES folders(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled',
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('drive-files', 'drive-files', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Public read" ON storage.objects FOR SELECT USING (bucket_id = 'drive-files');
CREATE POLICY "Public upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'drive-files');
CREATE POLICY "Public delete" ON storage.objects FOR DELETE USING (bucket_id = 'drive-files');
CREATE POLICY "Public update" ON storage.objects FOR UPDATE USING (bucket_id = 'drive-files');

-- RLS policies for folders
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public folders" ON folders FOR ALL USING (true) WITH CHECK (true);

-- RLS policies for files
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public files" ON files FOR ALL USING (true) WITH CHECK (true);

-- RLS policies for text_blocks
ALTER TABLE text_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public text_blocks" ON text_blocks FOR ALL USING (true) WITH CHECK (true);
