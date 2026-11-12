# Panduan Skema & Migrasi Supabase (PTQA Al-Usymuni Batuan)

Direktori ini berisi seluruh skrip migrasi SQL resmi untuk database Supabase Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.

## 🚀 Urutan Eksekusi di Supabase SQL Editor

Jika Anda baru menyiapkan project Supabase dari awal, jalankan skrip SQL berikut secara berurutan pada menu **SQL Editor**:

| No | File | Deskripsi / Modul |
|---|---|---|
| **01** | `01_initial_schema.sql` | Tabel dasar: `ppdb`, `articles`, `gallery`, `contact_messages`, dan trigger pembaruan waktu `updated_at`. |
| **02** | `02_programs_schema.sql` | Tabel `educational_programs` (Program Pendidikan & Tahfizh). |
| **03** | `03_donations_schema.sql` | Tabel `donation_campaigns` & `donations` (Program Donasi & Wakaf). |
| **04** | `04_donations_images.sql` | Penambahan kolom `images` (JSONB) pada `donation_campaigns` untuk multi-foto/galeri. |
| **05** | `05_activities_schema.sql` | Tabel `activities` (Jadwal rutinitas santri: Harian, Mingguan, Bulanan, Tahunan). |
| **06** | `06_news_schema.sql` | Tabel `news` (Berita & Informasi Pesantren). |
| **07** | `07_huffazh_schema.sql` | Tabel `huffazh` (Data santri penghafal Al-Qur'an & capaian juz). |
| **08** | `08_huffazh_category.sql` | Penambahan kolom kategori jenjang tahfizh pada tabel `huffazh`. |
| **09** | `09_staff_roles_schema.sql` | Tabel `staffs` & `staff_roles` (Pengurus & Dewan Asatidz). |
| **10** | `10_staff_roles_parallel.sql` | Dukungan multi-jabatan/peran paralel bagi asatidz. |
| **11** | `11_ppdb_toggle.sql` | Tabel `system_settings` (Konfigurasi buka/tutup pendaftaran PPDB online). |
| **17** | `17_gallery_multiple_images.sql` | Penambahan kolom `images` (JSONB) pada `gallery` untuk mendukung banyak foto dalam 1 judul/album. |

---

## 🔒 Row Level Security (RLS) & Policies

Setelah tabel dibuat, jalankan skrip kebijakan keamanan berikut untuk membatasi hak akses publik dan admin:

| No | File | Deskripsi |
|---|---|---|
| **12** | `12_articles_policy.sql` | Kebijakan RLS tabel `articles` (Publik: baca artikel terbit; Admin: full akses CRUD). |
| **13** | `13_gallery_policy.sql` | Kebijakan RLS tabel `gallery` (Publik: baca galeri; Admin: full akses CRUD). |
| **14** | `14_staffs_policy.sql` | Kebijakan RLS tabel `staffs` (Publik: baca staff; Admin: full akses CRUD). |

---

## 📁 Storage Buckets

Jalankan skrip berikut untuk membuat storage bucket di Supabase Storage beserta policy upload/download-nya:

| No | File | Bucket Name | Deskripsi |
|---|---|---|---|
| **15** | `15_storage_gallery.sql` | `gallery` | Menyimpan file foto dokumentasi & fasilitas. |
| **16** | `16_storage_ppdb.sql` | `ppdb` | Menyimpan berkas pendaftaran calon santri (KK, Akta, Pas Foto, Bukti Bayar). |

---

## 💡 Catatan Pemeliharaan
- Jika terjadi error perizinan saat menyimpan pengaturan PPDB di admin panel, jalankan ulang `11_ppdb_toggle.sql`.
- Jika terjadi error saat mengelola agenda kegiatan di admin panel, pastikan `05_activities_schema.sql` sudah dieksekusi.

