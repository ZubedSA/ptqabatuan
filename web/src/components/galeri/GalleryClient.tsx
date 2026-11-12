"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { getDirectImageUrl } from "@/lib/utils";
import { Loader2, X, Image as ImageIcon, ZoomIn, Share2, ChevronLeft, ChevronRight, Images } from "lucide-react";

export default function GalleryClient({ initialId }: { initialId?: string }) {
  const supabase = createClient();
  const [gallery, setGallery] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>(["Semua"]);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Derive photo array from selected gallery album
  const photoList: string[] = (selectedImage?.images && Array.isArray(selectedImage.images) && selectedImage.images.length > 0)
    ? selectedImage.images
    : (selectedImage?.image_url ? [selectedImage.image_url] : []);
  const currentPhotoUrl = photoList[activePhotoIndex] || selectedImage?.image_url || "";

  const openLightbox = (item: any, initialIndex: number = 0) => {
    setSelectedImage(item);
    setActivePhotoIndex(initialIndex);
  };

  const handlePrevPhoto = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (photoList.length <= 1) return;
    setActivePhotoIndex((prev) => (prev > 0 ? prev - 1 : photoList.length - 1));
  };

  const handleNextPhoto = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (photoList.length <= 1) return;
    setActivePhotoIndex((prev) => (prev < photoList.length - 1 ? prev + 1 : 0));
  };

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const { data } = await supabase
          .from("gallery")
          .select("*")
          .order("created_at", { ascending: false });

        if (data) {
          setGallery(data);
          const uniqueCats = Array.from(new Set(data.map(d => d.category).filter(Boolean))) as string[];
          setCategories(["Semua", ...uniqueCats]);

          if (initialId) {
            const found = data.find(item => String(item.id) === String(initialId));
            if (found) {
              setSelectedImage(found);
              setActivePhotoIndex(0);
            }
          }
        }
      } catch (err) {
        console.error("Error fetching gallery:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchGallery();
  }, [initialId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedImage(null);
      if (e.key === "ArrowLeft" && photoList.length > 1) {
        setActivePhotoIndex((prev) => (prev > 0 ? prev - 1 : photoList.length - 1));
      }
      if (e.key === "ArrowRight" && photoList.length > 1) {
        setActivePhotoIndex((prev) => (prev < photoList.length - 1 ? prev + 1 : 0));
      }
    };
    if (selectedImage) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedImage, photoList.length]);

  const handleShareItem = (item: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const shareUrl = `${window.location.origin}/galeri?id=${item.id}`;
    const shareText = `${item.title}\n\nDokumentasi Galeri PTQA Batuan:\n`;
    
    if (navigator.share) {
      navigator.share({
        title: item.title,
        text: shareText,
        url: shareUrl,
      }).catch(() => {});
    } else {
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + shareUrl)}`;
      window.open(waUrl, "_blank");
    }
  };

  const filteredGallery = selectedCategory === "Semua"
    ? gallery
    : gallery.filter(item => item.category === selectedCategory);

  return (
    <div className="flex flex-col min-h-screen pb-12 bg-white dark:bg-background">

      {/* Header Section */}
      <section className="relative pt-24 pb-16 overflow-hidden bg-gray-50 dark:bg-gray-900/50">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#0a3822]/5 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-6">
            <ImageIcon className="w-4 h-4" />
            Dokumentasi & Visual
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 font-serif leading-tight"
          >
            Galeri <span className="text-[#D4AF37]">Pesantren</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed"
          >
            Melihat lebih dekat fasilitas, momen kebersamaan, dan berbagai kegiatan edukatif serta spiritual santri.
          </motion.p>
        </div>
      </section>

      {/* Filter Section */}
      <section className="py-8 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex overflow-x-auto pb-4 md:pb-0 scrollbar-hide justify-start md:justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${selectedCategory === cat
                    ? "bg-[#0a3822] text-white shadow-[0_4px_14px_rgba(10,56,34,0.3)] transform scale-105"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Masonry/Grid Gallery Content */}
      <section className="py-16 flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
            <p className="text-gray-500 font-medium animate-pulse">Memuat foto...</p>
          </div>
        ) : filteredGallery.length === 0 ? (
          <div className="text-center py-24 bg-gray-50 dark:bg-gray-800/30 rounded-3xl border border-gray-100 dark:border-gray-800">
            <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Tidak Ditemukan</h3>
            <p className="text-gray-500">Belum ada foto yang sesuai dengan filter kategori ini.</p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <AnimatePresence>
              {filteredGallery.map((item, idx) => (
                <GalleryCard
                  key={item.id}
                  item={item}
                  idx={idx}
                  onOpenLightbox={openLightbox}
                  onShare={handleShareItem}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm p-3 sm:p-6 md:p-10"
            onClick={() => setSelectedImage(null)}
          >
            {/* Close Button */}
            <button
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-colors z-50 cursor-pointer backdrop-blur-md border border-white/10 shadow-lg"
              onClick={(e) => { e.stopPropagation(); setSelectedImage(null); }}
              title="Tutup (Esc)"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Previous Button (if > 1 photo) */}
            {photoList.length > 1 && (
              <button
                type="button"
                className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-13 sm:h-13 bg-black/60 hover:bg-black/90 text-white rounded-full flex items-center justify-center transition-all z-50 backdrop-blur-md cursor-pointer border border-white/20 shadow-2xl hover:scale-105"
                onClick={handlePrevPhoto}
                title="Foto Sebelumnya (Panah Kiri)"
              >
                <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}

            {/* Next Button (if > 1 photo) */}
            {photoList.length > 1 && (
              <button
                type="button"
                className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-13 sm:h-13 bg-black/60 hover:bg-black/90 text-white rounded-full flex items-center justify-center transition-all z-50 backdrop-blur-md cursor-pointer border border-white/20 shadow-2xl hover:scale-105"
                onClick={handleNextPhoto}
                title="Foto Berikutnya (Panah Kanan)"
              >
                <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative max-w-5xl w-full max-h-[92vh] flex flex-col items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Main Photo View */}
              <div className="relative w-full flex items-center justify-center max-h-[60vh] sm:max-h-[68vh] overflow-hidden">
                <img
                  key={currentPhotoUrl}
                  src={getDirectImageUrl(currentPhotoUrl)}
                  alt={selectedImage.title}
                  className="max-w-full max-h-[60vh] sm:max-h-[68vh] object-contain rounded-lg shadow-2xl select-none"
                />
              </div>

              {/* Thumbnails strip (if album has multiple photos) */}
              {photoList.length > 1 && (
                <div className="flex items-center justify-center gap-2 overflow-x-auto max-w-full px-2 py-2 scrollbar-hide mt-3">
                  {photoList.map((photoUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setActivePhotoIndex(idx); }}
                      className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        idx === activePhotoIndex
                          ? "border-[#D4AF37] scale-105 shadow-lg shadow-[#D4AF37]/40 opacity-100"
                          : "border-white/20 opacity-50 hover:opacity-90"
                      }`}
                      title={`Foto ke-${idx + 1}`}
                    >
                      <img src={getDirectImageUrl(photoUrl)} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Metadata and Controls */}
              <div className="w-full mt-3 text-center">
                <div className="flex items-center justify-center gap-2 flex-wrap mb-2">
                  <span className="inline-block px-3 py-0.5 bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider rounded-full">
                    {selectedImage.category}
                  </span>
                  {photoList.length > 1 && (
                    <span className="inline-flex items-center gap-1 px-3 py-0.5 bg-white/10 text-white border border-white/20 text-xs font-medium rounded-full">
                      <Images className="w-3 h-3 text-[#D4AF37]" />
                      Foto {activePhotoIndex + 1} dari {photoList.length}
                    </span>
                  )}
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white mb-1.5 px-4">{selectedImage.title}</h3>
                <p className="text-gray-400 text-xs sm:text-sm mb-3">
                  Diunggah pada {new Date(selectedImage.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <button
                  onClick={() => handleShareItem(selectedImage)}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs sm:text-sm rounded-full transition-all shadow-lg cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share Album Ini ke WhatsApp</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Komponen Kartu Galeri yang mendukung geser foto langsung di halaman tanpa harus klik
function GalleryCard({
  item,
  idx,
  onOpenLightbox,
  onShare,
}: {
  item: any;
  idx: number;
  onOpenLightbox: (item: any, initialIndex: number) => void;
  onShare: (item: any, e: React.MouseEvent) => void;
}) {
  const photos: string[] =
    item.images && Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : item.image_url
      ? [item.image_url]
      : [];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 35;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance && photos.length > 1) {
      // Geser ke kiri -> foto berikutnya
      setCurrentIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
    } else if (distance < -minSwipeDistance && photos.length > 1) {
      // Geser ke kanan -> foto sebelumnya
      setCurrentIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
    }
  };

  const activePhoto = photos[currentIdx] || item.image_url || "";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.4, delay: idx * 0.05 }}
      className="group flex flex-col cursor-pointer relative rounded-[1.25rem] overflow-hidden bg-white dark:bg-gray-800 shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border border-gray-300 dark:border-gray-600 hover:border-[#D4AF37] dark:hover:border-[#D4AF37]"
      onClick={() => onOpenLightbox(item, currentIdx)}
    >
      <div
        className="aspect-[4/3] w-full relative overflow-hidden bg-gray-100 dark:bg-gray-900 select-none"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <img
          key={activePhoto}
          src={getDirectImageUrl(activePhoto)}
          alt={item.title}
          className="w-full h-full object-cover transform transition-all duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Tombol Geser Kiri (Prev) langsung pada kartu */}
        {photos.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-9 md:h-9 bg-black/60 hover:bg-black/90 text-white rounded-full flex items-center justify-center transition-all z-20 backdrop-blur-sm cursor-pointer shadow-lg opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:scale-110"
            title="Geser ke foto sebelumnya"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Tombol Geser Kanan (Next) langsung pada kartu */}
        {photos.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-9 md:h-9 bg-black/60 hover:bg-black/90 text-white rounded-full flex items-center justify-center transition-all z-20 backdrop-blur-sm cursor-pointer shadow-lg opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:scale-110"
            title="Geser ke foto berikutnya"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Badge nomor foto yang sedang aktif */}
        {photos.length > 1 && (
          <div className="absolute top-3 left-3 px-2 py-0.5 bg-black/75 backdrop-blur-sm text-white text-[11px] font-semibold rounded-md flex items-center gap-1 z-20 shadow">
            <Images className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{currentIdx + 1} / {photos.length} Foto</span>
          </div>
        )}

        {/* Indikator titik (dots) di bawah foto kartu */}
        {photos.length > 1 && (
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 z-20 bg-black/50 px-2 py-1 rounded-full backdrop-blur-sm">
            {photos.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIdx(i);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === currentIdx ? "w-4 bg-[#D4AF37]" : "w-1.5 bg-white/60 hover:bg-white"
                }`}
                title={`Lihat foto ${i + 1}`}
              />
            ))}
          </div>
        )}

        {/* Zoom icon fullscreen hint */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
          <div className="w-10 h-10 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center transform scale-50 group-hover:scale-100 transition-transform duration-300 shadow">
            <ZoomIn className="w-5 h-5 text-white drop-shadow-md" />
          </div>
        </div>
      </div>

      <div className="p-5 md:p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-block px-2.5 py-1 bg-[#D4AF37]/10 text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider rounded-md">
            {item.category}
          </span>
          <button
            onClick={(e) => onShare(item, e)}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#25D366]/10 hover:bg-[#25D366] text-[#25D366] hover:text-white text-[11px] font-bold rounded-lg transition-all cursor-pointer"
            title="Share ke WhatsApp"
          >
            <Share2 className="w-3 h-3" />
            <span>WA</span>
          </button>
        </div>
        <h3 className="text-gray-900 dark:text-white text-base md:text-lg font-bold line-clamp-2 leading-snug group-hover:text-[#0a3822] dark:group-hover:text-[#D4AF37] transition-colors">
          {item.title}
        </h3>
      </div>
    </motion.div>
  );
}
