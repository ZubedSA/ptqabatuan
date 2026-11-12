"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getDirectImageUrl } from "@/lib/utils";
import { deleteFromGDrive } from "@/lib/upload";
import { Plus, Trash2, Loader2, Image as ImageIcon, Edit, Images } from "lucide-react";

export default function AdminGaleriPage() {
  const [gallery, setGallery] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchGallery = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("gallery")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (data) setGallery(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleDelete = async (item: any) => {
    if (!confirm(`Yakin ingin menghapus galeri "${item.title}" beserta seluruh fotonya?`)) return;
    
    // Collect all image URLs
    const allImages: string[] = [];
    if (item.image_url) allImages.push(item.image_url);
    if (Array.isArray(item.images)) {
      item.images.forEach((img: string) => {
        if (img && !allImages.includes(img)) allImages.push(img);
      });
    }

    // Delete all images from storage / Google Drive
    for (const url of allImages) {
      if (url.includes("drive.google.com")) {
        try {
          await deleteFromGDrive(url);
        } catch (err) {
          console.error("Gagal hapus dari Drive:", err);
        }
      }
      if (url.includes("supabase.co") && url.includes("/galeri/")) {
        const filePath = url.split("/galeri/")[1];
        if (filePath) {
          try {
            await supabase.storage.from("galeri").remove([filePath]);
          } catch (err) {
            console.error("Gagal hapus dari Supabase storage:", err);
          }
        }
      }
    }

    // Delete from database
    const { error } = await supabase.from("gallery").delete().eq("id", item.id);
    if (!error) {
      fetchGallery();
    } else {
      alert("Gagal menghapus galeri: " + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Galeri</h1>
          <p className="mt-1 text-sm text-gray-500">Kelola foto kegiatan dan fasilitas pondok.</p>
        </div>
        <Link
          href="/admin/galeri/tambah"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0a3822] text-white px-4 py-2.5 rounded-xl font-bold hover:bg-[#072718] transition-all text-sm shadow-sm"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Foto</span>
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-150 p-4 sm:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#0a3822] mb-4" />
            <p className="text-gray-500">Memuat data galeri...</p>
          </div>
        ) : gallery.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">Belum Ada Foto</h3>
            <p className="text-gray-500 text-sm mb-4">Galeri masih kosong. Mulai tambahkan foto kegiatan atau fasilitas.</p>
            <Link
              href="/admin/galeri/tambah"
              className="inline-flex items-center gap-2 bg-white text-[#0a3822] border border-[#0a3822] px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm"
            >
              <Plus className="w-4 h-4" />
              Upload Foto Pertama
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {gallery.map((item) => (
              <div key={item.id} className="group relative bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-square w-full relative overflow-hidden bg-gray-100">
                    <img 
                      src={getDirectImageUrl(item.image_url)} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Badge jumlah foto */}
                    {Array.isArray(item.images) && item.images.length > 1 && (
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/75 backdrop-blur-sm text-white text-[11px] font-semibold rounded-md flex items-center gap-1 z-10 shadow">
                        <Images className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{item.images.length} Foto</span>
                      </div>
                    )}
                  </div>

                  {/* Info Galeri */}
                  <div className="p-3">
                    <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-bold uppercase tracking-wider w-fit mb-1.5">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                  </div>
                </div>

                {/* Bar Tombol Aksi Bawah (Selalu Tampil Jelas di Mobile & Desktop) */}
                <div className="p-3 pt-0 mt-auto">
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <Link
                      href={`/admin/galeri/${item.id}/edit`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors border border-blue-200/60"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Link>
                    <button
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg transition-colors border border-red-200/60"
                      title="Hapus Galeri"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
