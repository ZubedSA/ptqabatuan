-- ==========================================================
-- Skema Tabel Activities (Kegiatan Santri) untuk Supabase
-- Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan
-- ==========================================================

-- 1. Buat Tabel public.activities
CREATE TABLE IF NOT EXISTS public.activities (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('harian', 'mingguan', 'bulanan', 'tahunan')),
  time_info text NOT NULL,
  day_info text,
  location text,
  description text NOT NULL,
  image_url text,
  order_num integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index untuk filter cepat berdasarkan kategori dan keaktifan
CREATE INDEX IF NOT EXISTS idx_activities_category ON public.activities (category);
CREATE INDEX IF NOT EXISTS idx_activities_order ON public.activities (order_num ASC);

-- 2. Aktifkan Row Level Security (RLS)
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- 3. Kebijakan RLS (Policy)
-- Publik dapat melihat kegiatan yang aktif
DROP POLICY IF EXISTS "Public can view activities" ON public.activities;
CREATE POLICY "Public can view activities" 
  ON public.activities 
  FOR SELECT 
  USING (true);

-- Admin terautentikasi dapat menambah data
DROP POLICY IF EXISTS "Admin can insert activities" ON public.activities;
CREATE POLICY "Admin can insert activities" 
  ON public.activities 
  FOR INSERT 
  TO authenticated 
  WITH CHECK (true);

-- Admin terautentikasi dapat mengupdate data
DROP POLICY IF EXISTS "Admin can update activities" ON public.activities;
CREATE POLICY "Admin can update activities" 
  ON public.activities 
  FOR UPDATE 
  TO authenticated 
  USING (true)
  WITH CHECK (true);

-- Admin terautentikasi dapat menghapus data
DROP POLICY IF EXISTS "Admin can delete activities" ON public.activities;
CREATE POLICY "Admin can delete activities" 
  ON public.activities 
  FOR DELETE 
  TO authenticated 
  USING (true);

-- 4. Initial Seed Data (Kegiatan Pondok yang Komprehensif)
INSERT INTO public.activities (title, category, time_info, day_info, location, description, order_num, is_active)
VALUES
  -- HARIAN
  ('Qiyamul Lail & Doa Bersama', 'harian', '03.30 - 04.30 WIB', 'Setiap Hari', 'Masjid Utama', 'Bangun dini hari, sholat tahajjud, sholat hajat, witir berjamaah, dan munajat serta istighotsah sebelum fajar.', 1, true),
  ('Sholat Shubuh & Setoran Ziyadah', 'harian', '04.30 - 06.00 WIB', 'Setiap Hari', 'Halaqah Tahfizh', 'Sholat Shubuh berjamaah, dilanjutkan setoran hafalan baru (ziyadah) kepada Asatidz pembimbing masing-masing halaqah.', 2, true),
  ('Muroja''ah Pagi & Sarapan', 'harian', '06.00 - 07.00 WIB', 'Setiap Hari', 'Asrama & Dapur Santri', 'Pengulangan hafalan mandiri, persiapan diri, serta makan pagi bersama santri.', 3, true),
  ('KBM Diniyah & Kajian Kitab Kuning', 'harian', '07.30 - 11.30 WIB', 'Sabtu - Kamis', 'Ruang Kelas / Gedung Belajar', 'Pembelajaran ilmu syar''i, fiqih, nahwu sharaf, aqidah akhlaq, dan tajwid terpadu.', 4, true),
  ('Sholat Dzuhur & Istirahat (Qoilulah)', 'harian', '11.45 - 13.30 WIB', 'Setiap Hari', 'Masjid & Asrama', 'Sholat Dzuhur berjamaah dilanjutkan istirahat siang (qoilulah) untuk memulihkan stamina santri.', 5, true),
  ('Tahsin & Pendalaman Tajwid', 'harian', '13.30 - 15.00 WIB', 'Sabtu - Kamis', 'Ruang Halaqah', 'Bimbingan makharijul huruf, sifat huruf, tartil, dan talaqqi riwayat Hafsh ''an ''Ashim.', 6, true),
  ('Sholat Ashar & Taqrir Hafalan', 'harian', '15.00 - 16.30 WIB', 'Setiap Hari', 'Masjid & Serambi Pondok', 'Sholat Ashar berjamaah, dilanjutkan taqrir (muroja''ah berpasangan sesama santri).', 7, true),
  ('Olahraga & Istirahat Sore', 'harian', '16.30 - 17.30 WIB', 'Setiap Hari', 'Halaman Pondok', 'Aktivitas fisik ringan santri, mandi, dan persiapan menyambut waktu Maghrib.', 8, true),
  ('Sholat Maghrib, Rotib & Simaan Ba''da Maghrib', 'harian', '17.45 - 19.30 WIB', 'Setiap Hari', 'Masjid Utama', 'Sholat Maghrib berjamaah, pembacaan wirid, dilanjutkan simaan Al-Qur''an.', 9, true),
  ('Sholat Isya'' & Makan Malam', 'harian', '19.30 - 20.30 WIB', 'Setiap Hari', 'Masjid & Ruang Makan', 'Sholat Isya'' berjamaah dilanjutkan santap malam bersama dengan penuh rasa kekeluargaan.', 10, true),
  ('Mudzakarah Malam & Belajar Mandiri', 'harian', '20.30 - 22.00 WIB', 'Setiap Hari', 'Asrama Santri', 'Mempersiapkan setoran hafalan esok hari serta pengulangan materi pelajaran diniyah.', 11, true),

  -- MINGGUAN
  ('Puasa Sunnah Senin & Kamis', 'mingguan', 'Sepanjang Hari', 'Senin & Kamis', 'Kompleks Pondok', 'Pembiasaan puasa sunnah bagi seluruh santri dan buka puasa bersama penuh keberkahan.', 1, true),
  ('Rotibul Haddad & Maulid Simthudduror / Diba''', 'mingguan', '19.45 - 21.00 WIB', 'Kamis Malam (Malam Jum''at)', 'Masjid Utama', 'Pembacaan dzikir Rotibul Haddad, sholawat, dan pembacaan kisah maulid Nabi Muhammad SAW.', 2, true),
  ('Muhadhoroh & Khitobah (Latihan Pidato 3 Bahasa)', 'mingguan', '20.30 - 22.00 WIB', 'Kamis Malam / Jum''at Pagi', 'Aula Utama Pondok', 'Latihan berpidato dan public speaking dalam Bahasa Arab, Bahasa Inggris, dan Bahasa Indonesia.', 3, true),
  ('Ro''an / Kerja Bakti Lingkungan', 'mingguan', '06.30 - 08.30 WIB', 'Jum''at Pagi', 'Area Pondok & Asrama', 'Menjaga kebersihan asrama, masjid, madrasah, dan lingkungan sekitar pesantren.', 4, true),
  ('Pengembangan Bakat & Olahraga Santri', 'mingguan', '15.30 - 17.00 WIB', 'Sabtu Sore', 'Lapangan Olahraga', 'Aktivitas ekstrakurikuler: futsal, seni bela diri, memanah, kaligrafi Islam, dan hadrah.', 5, true),
  ('Kajian Khusus Adab & Akhlaq Santri', 'mingguan', '06.00 - 07.15 WIB', 'Ahad Pagi', 'Masjid Utama', 'Kajian kitab Ta''limul Muta''allim dan Adab Hamalatil Qur''an bersama Pengasuh.', 6, true),

  -- BULANAN
  ('Tasmi'' & Simaan Al-Qur''an Kubro (Juz''iyah)', 'bulanan', '07.00 - Selesai', 'Ahad Pekan Pertama', 'Masjid & Halaqah', 'Ujian simaan hafalan 5 Juz, 10 Juz, hingga 15 Juz sekali duduk di hadapan dewan penguji.', 1, true),
  ('Evaluasi Target Ziyadah & Muroja''ah Santri', 'bulanan', 'Setiap Tanggal 15', 'Pertengahan Bulan', 'Kantor Pengasuhan', 'Pencatatan rekapitulasi mutaba''ah santri dan konseling motivasi capaian Al-Qur''an.', 2, true),
  ('Pertemuan Wali Santri (Sambangan Terjadwal)', 'bulanan', '08.00 - 16.00 WIB', 'Ahad Pekan Terakhir', 'Ruang Kunjungan Pondok', 'Kunjungan berkala orang tua/wali santri dan konsultasi perkembangan putra-putrinya.', 3, true),
  ('Mudzakarah Dewan Asatidz & Evaluasi Pengurus', 'bulanan', '20.00 - 22.00 WIB', 'Akhir Bulan', 'Ruang Rapat Pondok', 'Rapat koordinasi dewan guru dan pengurus untuk peningkatan mutu pendidikan pesantren.', 4, true),

  -- TAHUNAN
  ('Peringatan Hari Santri Nasional & 1 Muharram', 'tahunan', 'Menyesuaikan Agenda', 'Bulan Muharram & Oktober', 'Halaman Utama Pesantren', 'Pawai obor, istighotsah kebangsaan, apel akbar santri, dan santunan anak yatim.', 1, true),
  ('Peringatan Maulid Nabi Muhammad SAW & Isra Mi''raj', 'tahunan', 'Malam Puncak PHBI', 'Bulan Rabi''ul Awwal & Rajab', 'Masjid & Panggung Utama', 'Tabligh akbar mengundang para ulama, habaib, serta tokoh masyarakat sekitar.', 2, true),
  ('Khataman Akbar & Dzikir Menjelang Ramadhan', 'tahunan', 'Akhir Bulan Sya''ban', 'Bulan Sya''ban', 'Masjid Utama', 'Simaan 30 Juz sehari suntuk dalam rangka menyambut datangnya bulan suci Ramadhan.', 3, true),
  ('Program I''tikaf & Pesantren Ramadhan', 'tahunan', '10 Hari Terakhir Ramadhan', 'Bulan Ramadhan', 'Masjid & Asrama Pondok', 'Kajian intensif pasaran kitab kuning, tahsin Al-Qur''an kilat, dan perburuan Lailatul Qadar.', 4, true),
  ('Haflah Akhirussanah & Wisuda Huffazh Al-Qur''an', 'tahunan', 'Pagi - Siang Hari', 'Bulan Dzulqa''dah / Syawal', 'Panggung Terbuka Pondok', 'Prosesi wisuda khotmil qur''an 30 juz dan penganugerahan ijazah sanad hafalan santri.', 5, true),
  ('Rihlah Ilmiah & Ziarah Masyayikh', 'tahunan', '3 Hari 2 Malam', 'Pasca Ujian Akhir Tahun', 'Madura & Jawa Timur', 'Ziarah kubur para pendiri pondok pesantren dan ulama auliya'' Madura-Jawa.', 6, true)
ON CONFLICT DO NOTHING;

-- Notifikasi refresh schema jika didukung
NOTIFY pgrst, 'reload schema';
