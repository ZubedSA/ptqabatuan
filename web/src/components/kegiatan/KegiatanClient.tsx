"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getDirectImageUrl } from "@/lib/utils";
import {
  Activity,
  ActivityCategory,
  ACTIVITY_CATEGORIES,
  DEFAULT_ACTIVITIES
} from "@/lib/activities";
import {
  Clock,
  Calendar,
  MapPin,
  Search,
  X,
  Sparkles,
  Loader2,
  ArrowRight,
  BookOpen,
  Sun,
  Moon,
  CalendarDays,
  Award,
  Layers,
  PhoneCall
} from "lucide-react";

export default function KegiatanClient() {
  const supabase = createClient();

  const [activities, setActivities] = useState<Activity[]>(DEFAULT_ACTIVITIES);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ActivityCategory>("harian");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<{ url: string; title: string } | null>(null);

  // Fetch activities from Supabase
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const { data, error } = await supabase
          .from("activities")
          .select("*")
          .eq("is_active", true)
          .order("order_num", { ascending: true })
          .order("created_at", { ascending: true });

        if (!error && data && data.length > 0) {
          setActivities(data);
        } else {
          // Gunakan default activities yang kaya dan teruji
          setActivities(DEFAULT_ACTIVITIES);
        }
      } catch (err) {
        console.warn("Menggunakan data default kegiatan karena:", err);
        setActivities(DEFAULT_ACTIVITIES);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  // Filter activities by active category & search
  const currentCategoryMeta = useMemo(() => {
    return ACTIVITY_CATEGORIES.find((c) => c.id === activeCategory) || ACTIVITY_CATEGORIES[0];
  }, [activeCategory]);

  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const matchCategory = act.category === activeCategory;
      const matchSearch =
        searchQuery === "" ||
        act.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        act.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (act.location && act.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (act.time_info && act.time_info.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (act.day_info && act.day_info.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchCategory && matchSearch;
    });
  }, [activities, activeCategory, searchQuery]);

  // Counts for tabs
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      harian: 0,
      mingguan: 0,
      bulanan: 0,
      tahunan: 0,
    };
    activities.forEach((a) => {
      if (counts[a.category] !== undefined) {
        counts[a.category]++;
      }
    });
    return counts;
  }, [activities]);

  const getCategoryIcon = (catId: ActivityCategory) => {
    switch (catId) {
      case "harian":
        return <Sun className="w-5 h-5 text-amber-500" />;
      case "mingguan":
        return <Calendar className="w-5 h-5 text-emerald-600" />;
      case "bulanan":
        return <Moon className="w-5 h-5 text-sky-500" />;
      case "tahunan":
        return <Award className="w-5 h-5 text-purple-600" />;
      default:
        return <Layers className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fafbfc] dark:bg-background">
      {/* ================= HERO SECTION ================= */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-gradient-to-br from-[#072718] via-[#0B3B24] to-[#051c11]">
        {/* Subtle Islamic Motif Background */}
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]" />

        {/* Glow ambient */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36rem] h-[36rem] bg-[#D4AF37]/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col items-center"
          >
            {/* Arabic Hadith / Quote */}
            <span
              className="text-lg sm:text-2xl text-[#D4AF37] mb-4 font-arabic leading-relaxed select-none"
              dir="rtl"
            >
              مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ
            </span>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold tracking-widest uppercase mb-4 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Jadwal & Agenda Santri</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5 font-serif leading-tight">
              Kegiatan Santri <span className="text-[#D4AF37]">PTQA Batuan</span>
            </h1>

            <div className="w-20 h-0.5 bg-[#D4AF37] mx-auto mb-5" />

            <p className="text-base sm:text-lg text-gray-200 max-w-3xl mx-auto font-light leading-relaxed">
              Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan menerapkan pola pendidikan 24 jam terpadu antara hafalan Al-Qur'an (Tahfizh), pendalaman kitab salaf (Diniyah), kedisiplinan ibadah, dan pembentukan akhlakul karimah.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ================= CATEGORY TABS & FILTER BAR ================= */}
      <section className="sticky top-16 z-30 bg-white/95 dark:bg-[#111]/95 backdrop-blur-md border-b border-gray-200/80 dark:border-white/10 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">

            {/* Category Switcher Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {ACTIVITY_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                const count = categoryCounts[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setActiveCategory(cat.id);
                    }}
                    className={`relative flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${isActive
                        ? "bg-[#0B3B24] text-white shadow-md shadow-[#0B3B24]/15"
                        : "bg-gray-50 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                  >
                    <span>{getCategoryIcon(cat.id)}</span>
                    <span>{cat.label.replace("Kegiatan ", "")}</span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-semibold transition-colors ${isActive
                          ? "bg-[#D4AF37] text-[#072718]"
                          : "bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-400"
                        }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Search */}
            <div className="relative min-w-[220px] sm:min-w-[280px]">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama kegiatan, jam, lokasi..."
                className="w-full pl-9.5 pr-8 py-2 text-xs sm:text-sm bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white dark:focus:bg-[#1a1a1a] focus:ring-2 focus:ring-[#0B3B24] outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ================= CATEGORY HEADER DESCRIPTION ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="bg-white dark:bg-[#141414] rounded-2xl p-6 sm:p-7 border border-gray-150 dark:border-white/5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#0B3B24]/10 dark:bg-white/5 flex items-center justify-center shrink-0 border border-[#0B3B24]/15">
              {getCategoryIcon(activeCategory)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#0B3B24] dark:text-white">
                  {currentCategoryMeta.label}
                </h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${currentCategoryMeta.badgeClass}`}>
                  {currentCategoryMeta.tagline}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 leading-relaxed max-w-3xl">
                {currentCategoryMeta.description}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-xs text-gray-500 font-semibold bg-gray-50 dark:bg-white/5 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10">
            {filteredActivities.length} Agenda Terjadwal
          </div>
        </div>
      </section>

      {/* ================= ACTIVITIES CONTENT ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-28">
            <Loader2 className="w-9 h-9 animate-spin text-[#0B3B24] mb-3" />
            <p className="text-sm font-medium text-gray-500">Memuat jadwal kegiatan santri...</p>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-[#141414] rounded-3xl border border-gray-150 dark:border-white/5 p-8">
            <Calendar className="w-14 h-14 text-gray-300 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
              Tidak Ada Kegiatan yang Cocok
            </h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
              {searchQuery
                ? `Tidak ditemukan kegiatan dengan kata kunci "${searchQuery}". Coba kata kunci lain atau bersihkan kotak pencarian.`
                : "Belum ada jadwal kegiatan untuk kategori ini."}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="px-5 py-2.5 bg-[#0B3B24] text-white text-xs font-bold rounded-xl hover:bg-[#072718] transition-all shadow-sm"
              >
                Tampilkan Semua Kegiatan
              </button>
            )}
          </div>
        ) : (
          /* ================= TIMELINE & CARD VIEW ================= */
          <div className="space-y-4">
            {activeCategory === "harian" ? (
              /* Chronological Daily Timeline */
              <div className="relative pl-6 sm:pl-8 before:content-[''] before:absolute before:left-3 sm:before:left-4 before:top-4 before:bottom-4 before:w-[2px] before:bg-gradient-to-b before:from-[#D4AF37] before:via-[#0B3B24]/40 before:to-[#D4AF37] space-y-4 sm:space-y-6">
                {filteredActivities.map((act, index) => (
                  <motion.div
                    key={act.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.4) }}
                    className="relative group"
                  >
                    {/* Timeline Node Dot */}
                    <div className="absolute -left-6 sm:-left-8 top-5 w-4 h-4 rounded-full bg-white dark:bg-[#111] border-3 border-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.4)] group-hover:scale-125 transition-transform" />

                    {/* Timeline Card */}
                    <div className="bg-white dark:bg-[#141414] rounded-2xl p-5 sm:p-6 border border-gray-150 dark:border-white/5 shadow-xs hover:shadow-md hover:border-[#D4AF37]/30 transition-all duration-300 flex flex-col md:flex-row gap-5 items-start">

                      {/* Left: Time Badge & Days */}
                      <div className="md:w-56 shrink-0 flex flex-col gap-1.5">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#0B3B24]/5 dark:bg-white/5 border border-[#0B3B24]/10 dark:border-white/10 text-[#0B3B24] dark:text-[#D4AF37] text-xs font-bold font-mono">
                          <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>{act.time_info}</span>
                        </div>
                        {act.day_info && (
                          <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1 pl-1">
                            <CalendarDays className="w-3 h-3 text-gray-400" />
                            {act.day_info}
                          </span>
                        )}
                        {act.location && (
                          <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1 pl-1">
                            <MapPin className="w-3 h-3 text-gray-400" />
                            {act.location}
                          </span>
                        )}
                      </div>

                      {/* Center: Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[11px] font-bold text-[#D4AF37] font-mono">
                            #{String(index + 1).padStart(2, "0")}
                          </span>
                          <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white leading-snug group-hover:text-[#0B3B24] dark:group-hover:text-[#D4AF37] transition-colors">
                            {act.title}
                          </h3>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                          {act.description}
                        </p>
                      </div>

                      {/* Right: Photo Preview if exists */}
                      {act.image_url && (
                        <div
                          onClick={() => setSelectedPhoto({ url: act.image_url!, title: act.title })}
                          className="w-full md:w-32 h-24 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10 shrink-0 cursor-pointer group/img relative"
                        >
                          <img
                            src={getDirectImageUrl(act.image_url)}
                            alt={act.title}
                            className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold">
                            Lihat Foto
                          </div>
                        </div>
                      )}

                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              /* Grid Cards for Mingguan, Bulanan, Tahunan */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredActivities.map((act, index) => (
                  <motion.div
                    key={act.id}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.4) }}
                    className="bg-white dark:bg-[#141414] rounded-2xl border border-gray-150 dark:border-white/5 shadow-xs hover:shadow-lg hover:border-[#D4AF37]/40 transition-all duration-300 flex flex-col overflow-hidden group"
                  >
                    {/* Cover photo if exists */}
                    {act.image_url && (
                      <div
                        onClick={() => setSelectedPhoto({ url: act.image_url!, title: act.title })}
                        className="relative h-44 bg-gray-100 overflow-hidden cursor-pointer"
                      >
                        <img
                          src={getDirectImageUrl(act.image_url)}
                          alt={act.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                          Dokumentasi
                        </div>
                      </div>
                    )}

                    <div className="p-6 flex flex-col flex-1">
                      {/* Badges bar */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B3B24]/10 text-[#0B3B24] dark:bg-white/10 dark:text-[#D4AF37] text-xs font-bold font-mono">
                          <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>{act.time_info}</span>
                        </span>
                        {act.day_info && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 text-[11px] font-medium">
                            <CalendarDays className="w-3 h-3 text-gray-400" />
                            <span>{act.day_info}</span>
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-snug group-hover:text-[#0B3B24] dark:group-hover:text-[#D4AF37] transition-colors">
                        {act.title}
                      </h3>

                      {/* Description */}
                      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4 flex-1 whitespace-pre-wrap">
                        {act.description}
                      </p>

                      {/* Footer: Location */}
                      {act.location && (
                        <div className="pt-3 border-t border-gray-100 dark:border-white/5 flex items-center justify-between text-xs text-gray-500">
                          <span className="flex items-center gap-1.5 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>{act.location}</span>
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono">
                            #{String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ================= BOTTOM CTA / INFO SECTION ================= */}
      <section className="bg-gradient-to-r from-[#072718] via-[#0B3B24] to-[#072718] text-white py-16 sm:py-20 border-t border-[#D4AF37]/20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-[#D4AF37] text-xs font-bold tracking-widest uppercase mb-4 border border-[#D4AF37]/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pendidikan Berkelanjutan</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif mb-4 leading-tight">
            Ingin Mengetahui Lebih Dekat Aktivitas Santri Kami?
          </h2>

          <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto mb-8 font-light leading-relaxed">
            Pintu silaturahmi selalu terbuka bagi orang tua dan calon wali santri yang ingin berkunjung dan berkonsultasi mengenai kurikulum hafalan Al-Qur'an serta pendaftaran santri baru.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/ppdb"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F3CE56] text-[#072718] font-bold text-sm shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
            >
              Daftar Santri Baru (PPDB)
            </Link>
            <Link
              href="/kontak"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm backdrop-blur-sm transition-all"
            >
              Hubungi Pengurus Pondok
            </Link>
          </div>
        </div>
      </section>

      {/* ================= PHOTO LIGHTBOX MODAL ================= */}
      <AnimatePresence>
        {selectedPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-3xl w-full bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10"
            >
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-black/60 hover:bg-black/90 text-white rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative aspect-[4/3] w-full">
                <img
                  src={getDirectImageUrl(selectedPhoto.url)}
                  alt={selectedPhoto.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-4 bg-gray-900 text-white text-sm font-semibold text-center">
                {selectedPhoto.title}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
