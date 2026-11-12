"use client";

import { useState, useEffect, useId, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getDirectImageUrl } from "@/lib/utils";
import { uploadToGDrive, SUPPORTED_IMAGE_ACCEPT } from "@/lib/upload";
import { 
  ArrowLeft, 
  Save, 
  Loader2, 
  Upload, 
  Trash2, 
  Star, 
  Plus, 
  Image as ImageIcon 
} from "lucide-react";

export default function EditGaleriPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const supabase = createClient();
  const fileInputId = useId();

  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [existingCategories, setExistingCategories] = useState<string[]>([]);

  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Kegiatan Santri");
  const [customCategory, setCustomCategory] = useState("");
  const [isCustomCategory, setIsCustomCategory] = useState(false);

  // Images state (multi-foto)
  const [images, setImages] = useState<string[]>([]);
  const [manualUrl, setManualUrl] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch categories
        const { data: catData } = await supabase.from("gallery").select("category");
        if (catData) {
          const uniqueCats = Array.from(new Set(catData.map(d => d.category).filter(Boolean))) as string[];
          setExistingCategories(uniqueCats);
        }

        // 2. Fetch current gallery item
        const { data, error } = await supabase
          .from("gallery")
          .select("*")
          .eq("id", resolvedParams.id)
          .single();

        if (error || !data) {
          alert("Galeri tidak ditemukan!");
          router.replace("/admin/galeri");
          return;
        }

        setTitle(data.title || "");
        setCategory(data.category || "Kegiatan Santri");

        // Parse images array
        let imgList: string[] = [];
        if (Array.isArray(data.images) && data.images.length > 0) {
          imgList = data.images;
        } else if (data.image_url) {
          imgList = [data.image_url];
        }
        setImages(imgList);

      } catch (err) {
        console.error("Error loading gallery item:", err);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchData();
  }, [resolvedParams.id, router]);

  // Upload banyak file foto sekaligus ke Google Drive
  const handleMultipleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const newUploadedUrls: string[] = [];
    const totalFiles = files.length;

    try {
      for (let i = 0; i < totalFiles; i++) {
        const file = files[i];
        setUploadProgress(`Mengunggah foto ${i + 1} dari ${totalFiles}: ${file.name}...`);
        const { url } = await uploadToGDrive(file, "galeri");
        if (url) {
          newUploadedUrls.push(url);
        }
      }

      setImages((prev) => [...prev, ...newUploadedUrls]);
    } catch (err: any) {
      alert("Gagal mengunggah foto ke Google Drive: " + err.message);
    } finally {
      setUploading(false);
      setUploadProgress("");
      e.target.value = "";
    }
  };

  // Tambah manual link URL Google Drive
  const handleAddManualUrl = () => {
    if (!manualUrl.trim()) return;
    setImages((prev) => [...prev, manualUrl.trim()]);
    setManualUrl("");
  };

  // Hapus foto dari daftar
  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Jadikan foto tertentu sebagai Cover utama (index 0)
  const handleSetCover = (indexToCover: number) => {
    if (indexToCover === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const selected = copy.splice(indexToCover, 1)[0];
      copy.unshift(selected);
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Mohon isi judul dokumentasi galeri!");
      return;
    }

    if (images.length === 0) {
      alert("Mohon sertakan minimal 1 foto untuk judul galeri ini!");
      return;
    }

    setLoading(true);

    const finalCategory = isCustomCategory ? customCategory.trim() : category;

    const payload = {
      title: title.trim(),
      category: finalCategory || "Kegiatan Santri",
      image_url: images[0], // Foto utama sebagai cover
      images: images,       // Seluruh foto dalam album ini
    };

    const { error } = await supabase
      .from("gallery")
      .update(payload)
      .eq("id", resolvedParams.id);

    if (error) {
      if (error.message.includes("'images'") || error.message.includes("schema cache")) {
        alert("Pemberitahuan: Kolom 'images' belum ada di database Supabase Anda.\n\nSilakan buka Supabase Dashboard -> SQL Editor, lalu jalankan skrip migrasi '17_gallery_multiple_images.sql' agar database mendukung penyimpanan multi-foto dalam 1 judul.");
      } else {
        alert("Gagal memperbarui galeri: " + error.message);
      }
      setLoading(false);
    } else {
      router.push("/admin/galeri");
      router.refresh();
    }
  };

  const defaultCategories = ["Kegiatan Santri", "Fasilitas", "Prestasi", "Haflah", "Kunjungan"];
  const allCategories = Array.from(new Set([...defaultCategories, ...existingCategories]));

  if (initialLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#0a3822] mb-3" />
        <p className="text-gray-500 text-sm">Memuat data galeri...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/galeri"
          className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Dokumentasi Galeri</h1>
          <p className="text-sm text-gray-500">Kelola judul, kategori, dan koleksi foto dalam album ini.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6">
        
        {/* Info Dasar */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Judul Dokumentasi / Album <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0a3822] focus:border-[#0a3822] outline-none text-base"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Kategori Galeri</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={isCustomCategory ? "custom" : category}
                onChange={(e) => {
                  if (e.target.value === "custom") {
                    setIsCustomCategory(true);
                  } else {
                    setIsCustomCategory(false);
                    setCategory(e.target.value);
                  }
                }}
                className="w-full sm:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0a3822] focus:border-[#0a3822] outline-none bg-white text-sm"
              >
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="custom">+ Buat Kategori Baru...</option>
              </select>

              {isCustomCategory && (
                <input
                  type="text"
                  placeholder="Ketik kategori baru..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full sm:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0a3822] focus:border-[#0a3822] outline-none text-sm"
                  autoFocus
                />
              )}
            </div>
          </div>
        </div>

        {/* Section Upload Banyak Foto */}
        <div className="pt-4 border-t border-gray-100 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#0a3822]" /> Daftar Foto Album
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Bisa tambah foto baru (format JPG, PNG, HEIC/iPhone). Foto akan diunggah otomatis ke Google Drive.
              </p>
            </div>
            <span className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full w-fit">
              {images.length} Foto dalam Album
            </span>
          </div>

          {/* Tombol Upload Drag/Pick Area */}
          <div className="space-y-3">
            <label
              htmlFor={fileInputId}
              className={`flex items-center justify-center gap-2 px-4 py-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                uploading
                  ? "bg-gray-100 border-gray-300 cursor-not-allowed"
                  : "border-[#0a3822]/40 bg-[#0a3822]/5 hover:bg-[#0a3822]/10 hover:border-[#0a3822]"
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-[#0a3822]" />
                  <span className="text-sm font-medium text-gray-700">{uploadProgress || "Mengunggah foto..."}</span>
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 text-[#0a3822]" />
                  <span className="text-sm font-bold text-[#0a3822]">
                    + Tambah Foto Baru ke Album Ini
                  </span>
                </>
              )}
              <input
                id={fileInputId}
                type="file"
                accept={SUPPORTED_IMAGE_ACCEPT}
                multiple
                onChange={handleMultipleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {/* Opsi Manual URL Google Drive */}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Atau tempel link URL foto Google Drive secara manual..."
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddManualUrl();
                  }
                }}
                className="flex-1 px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0a3822] outline-none"
              />
              <button
                type="button"
                onClick={handleAddManualUrl}
                disabled={!manualUrl.trim()}
                className="w-full sm:w-auto px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> <span>Tambah</span>
              </button>
            </div>
          </div>

          {/* Grid Preview Foto-Foto */}
          {images.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
              {images.map((imgUrl, idx) => (
                <div
                  key={idx}
                  className={`relative group rounded-xl overflow-hidden border-2 shadow-sm transition-all bg-gray-50 flex flex-col ${
                    idx === 0 ? "border-[#0a3822] ring-2 ring-[#0a3822]/20" : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="aspect-[4/3] w-full bg-gray-100 overflow-hidden relative">
                    <img
                      src={getDirectImageUrl(imgUrl)}
                      alt={`Foto ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />

                    {/* Badge Cover Utama */}
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 bg-[#0a3822] text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> Foto Utama
                      </span>
                    )}

                    {/* Action Overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() => handleSetCover(idx)}
                          title="Jadikan Foto Utama (Cover)"
                          className="p-1.5 bg-white text-gray-800 rounded-lg hover:bg-yellow-50 hover:text-yellow-700 transition-colors text-xs font-medium shadow cursor-pointer"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        title="Hapus Foto dari Album Ini"
                        className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-xs font-medium shadow cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-1.5 text-center bg-white border-t border-gray-100 flex items-center justify-between px-2">
                    <span className="text-[11px] text-gray-500 font-medium">Foto #{idx + 1}</span>
                    {idx === 0 ? (
                      <span className="text-[10px] text-[#0a3822] font-bold">Cover</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetCover(idx)}
                        className="text-[10px] text-gray-400 hover:text-[#0a3822] font-semibold"
                      >
                        Set Cover
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 px-4 text-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <ImageIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-500">Belum ada foto dalam album ini.</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-6 border-t border-gray-100">
          <Link
            href="/admin/galeri"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors text-sm text-center"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading || uploading || images.length === 0}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0a3822] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#072718] transition-all disabled:opacity-50 text-sm shadow-sm cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Perbarui ({images.length} Foto)</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}

