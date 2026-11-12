-- Migration 17: Menambahkan kolom images (jsonb) pada tabel gallery untuk multi-foto dalam 1 judul/album
-- Jalankan skrip ini di SQL Editor Supabase Studio

DO $$ 
BEGIN
  -- Tambah kolom images jika belum ada (Array JSON untuk menyimpan banyak foto dari Google Drive)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'gallery' AND column_name = 'images'
  ) THEN
    ALTER TABLE public.gallery ADD COLUMN images jsonb DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- Sinkronkan data lama yang hanya memiliki image_url ke dalam kolom images (sebagai array 1 item)
UPDATE public.gallery 
SET images = jsonb_build_array(image_url) 
WHERE (images IS NULL OR images = '[]'::jsonb) AND image_url IS NOT NULL AND image_url != '';

-- Memaksa Supabase memperbarui schema cache
NOTIFY pgrst, 'reload schema';

