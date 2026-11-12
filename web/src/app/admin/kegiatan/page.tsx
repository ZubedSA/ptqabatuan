"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getDirectImageUrl } from "@/lib/utils";
import { uploadToGDrive, deleteFromGDrive, SUPPORTED_IMAGE_ACCEPT, ensureWebImage } from "@/lib/upload";
import { 
  Activity, 
  ActivityCategory, 
  ACTIVITY_CATEGORIES, 
  DEFAULT_ACTIVITIES 
} from "@/lib/activities";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Loader2, 
  X, 
  Upload, 
  Calendar, 
  Clock, 
  MapPin, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Copy, 
  Check, 
  RefreshCw,
  Sparkles,
  ArrowUpDown
} from "lucide-react";

export default function AdminKegiatanPage() {
  const supabase = createClient();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  // Filters & Search
  const [activeTab, setActiveTab] = useState<"semua" | ActivityCategory>("semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Activity | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ActivityCategory>("harian");
  const [timeInfo, setTimeInfo] = useState("");
  const [dayInfo, setDayInfo] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [orderNum, setOrderNum] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState<string>("");

  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  // Copy SQL feedback
  const [copiedSql, setCopiedSql] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Fetch activities from Supabase
  const fetchActivities = async () => {
    setLoading(true);
    setDbError(null);
    try {
      const { data, error } = await supabase
        .from("activities")
        .select("*")
        .order("order_num", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) {
        console.warn("Gagal mengambil data activities dari Supabase:", error.message);
        setDbError(error.message);
        setIsUsingFallback(true);
        // Gunakan default activities sebagai fallback
        setActivities(DEFAULT_ACTIVITIES);
      } else if (!data || data.length === 0) {
        setIsUsingFallback(false);
        setActivities([]);
      } else {
        setIsUsingFallback(false);
        setActivities(data);
      }
    } catch (err: any) {
      console.error("Unexpected error fetching activities:", err);
      setDbError(err.message || "Terjadi kesalahan saat memuat data.");
      setIsUsingFallback(true);
      setActivities(DEFAULT_ACTIVITIES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // Filtered Activities
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const matchCategory = activeTab === "semua" || act.category === activeTab;
      const matchSearch =
        searchQuery === "" ||
        act.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        act.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (act.location && act.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (act.time_info && act.time_info.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (act.day_info && act.day_info.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchCategory && matchSearch;
    });
  }, [activities, activeTab, searchQuery]);

  // Counts for each tab
  const tabCounts = useMemo(() => {
    const counts = {
      semua: activities.length,
      harian: activities.filter((a) => a.category === "harian").length,
      mingguan: activities.filter((a) => a.category === "mingguan").length,
      bulanan: activities.filter((a) => a.category === "bulanan").length,
      tahunan: activities.filter((a) => a.category === "tahunan").length,
    };
    return counts;
  }, [activities]);

  // Open modal for create
  const handleOpenCreate = () => {
    setEditingItem(null);
    setTitle("");
    setCategory(activeTab === "semua" ? "harian" : activeTab);
    setTimeInfo("");
    setDayInfo("");
    setLocation("");
    setDescription("");
    // Automatic next order number
    const currentMaxOrder = activities.length > 0 ? Math.max(...activities.map((a) => a.order_num || 0)) : 0;
    setOrderNum(currentMaxOrder + 1);
    setIsActive(true);
    setImageUrl("");
    setSelectedFile(null);
    setLocalPreview("");
    setModalOpen(true);
  };

  // Open modal for edit
  const handleOpenEdit = (act: Activity) => {
    setEditingItem(act);
    setTitle(act.title);
    setCategory(act.category);
    setTimeInfo(act.time_info || "");
    setDayInfo(act.day_info || "");
    setLocation(act.location || "");
    setDescription(act.description || "");
    setOrderNum(act.order_num || 1);
    setIsActive(act.is_active !== false);
    setImageUrl(act.image_url || "");
    setSelectedFile(null);
    setLocalPreview(act.image_url ? getDirectImageUrl(act.image_url) : "");
    setModalOpen(true);
  };

  // Handle image file change
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    const file = await ensureWebImage(rawFile);
    setSelectedFile(file);
    if (localPreview && !localPreview.startsWith("http")) {
      URL.revokeObjectURL(localPreview);
    }
    const preview = URL.createObjectURL(file);
    setLocalPreview(preview);
  };

  // Submit form (create / update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !timeInfo.trim() || !description.trim()) {
      alert("Harap lengkapi judul, waktu, dan deskripsi kegiatan.");
      return;
    }

    setSubmitting(true);
    try {
      let finalImageUrl = imageUrl;

      // Upload image to Google Drive if a new file is chosen
      if (selectedFile) {
        setUploading(true);
        try {
          const { url } = await uploadToGDrive(selectedFile, "kegiatan");
          finalImageUrl = url;
          // Delete old image if it was a GDrive image and we're replacing it
          if (editingItem?.image_url && editingItem.image_url.includes("drive.google.com")) {
            await deleteFromGDrive(editingItem.image_url);
          }
        } catch (uploadErr: any) {
          alert("Gagal mengunggah foto kegiatan ke Google Drive: " + uploadErr.message);
          setSubmitting(false);
          setUploading(false);
          return;
        } finally {
          setUploading(false);
        }
      }

      const payload = {
        title: title.trim(),
        category,
        time_info: timeInfo.trim(),
        day_info: dayInfo.trim() || null,
        location: location.trim() || null,
        description: description.trim(),
        order_num: Number(orderNum) || 0,
        is_active: isActive,
        image_url: finalImageUrl || null,
        updated_at: new Date().toISOString(),
      };

      if (editingItem) {
        // Update
        const { error } = await supabase
          .from("activities")
          .update(payload)
          .eq("id", editingItem.id);

        if (error) {
          // If in fallback mode or error, update locally
          if (isUsingFallback) {
            setActivities((prev) =>
              prev.map((item) =>
                item.id === editingItem.id ? { ...item, ...payload } : item
              )
            );
          } else {
            throw error;
          }
        } else {
          await fetchActivities();
        }
      } else {
        // Insert
        const { error } = await supabase.from("activities").insert([payload]);

        if (error) {
          // If in fallback mode, add locally
          if (isUsingFallback) {
            const newItem: Activity = {
              id: "local-" + Date.now(),
              ...payload,
              created_at: new Date().toISOString(),
            };
            setActivities((prev) => [...prev, newItem]);
          } else {
            throw error;
          }
        } else {
          await fetchActivities();
        }
      }

      setModalOpen(false);
    } catch (err: any) {
      alert("Gagal menyimpan kegiatan: " + (err.message || err));
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle quick active status
  const handleToggleActive = async (act: Activity) => {
    const updatedStatus = !act.is_active;

    // Optimistic UI update
    setActivities((prev) =>
      prev.map((item) =>
        item.id === act.id ? { ...item, is_active: updatedStatus } : item
      )
    );

    if (!isUsingFallback) {
      const { error } = await supabase
        .from("activities")
        .update({ is_active: updatedStatus, updated_at: new Date().toISOString() })
        .eq("id", act.id);

      if (error) {
        console.error("Gagal mengubah status aktif:", error.message);
        // Rollback if error
        fetchActivities();
      }
    }
  };

  // Delete activity
  const handleDelete = async (act: Activity) => {
    if (!confirm(`Yakin ingin menghapus kegiatan "${act.title}"?`)) return;

    // If has Google Drive image, delete it
    if (act.image_url && act.image_url.includes("drive.google.com")) {
      await deleteFromGDrive(act.image_url);
    }

    if (isUsingFallback) {
      setActivities((prev) => prev.filter((item) => item.id !== act.id));
    } else {
      const { error } = await supabase.from("activities").delete().eq("id", act.id);
      if (error) {
        alert("Gagal menghapus: " + error.message);
      } else {
        fetchActivities();
      }
    }
  };

  // Seed default activities to database
  const handleSeedDatabase = async () => {
    if (!confirm("Isi database Supabase dengan 27 kegiatan standar bawaan pondok?")) return;
    setSeeding(true);
    try {
      const formatted = DEFAULT_ACTIVITIES.map((act) => ({
        title: act.title,
        category: act.category,
        time_info: act.time_info,
        day_info: act.day_info,
        location: act.location,
        description: act.description,
        order_num: act.order_num,
        is_active: act.is_active,
      }));

      const { error } = await supabase.from("activities").insert(formatted);
      if (error) throw error;

      alert("Berhasil mengisi data kegiatan ke database Supabase!");
      setIsUsingFallback(false);
      await fetchActivities();
    } catch (err: any) {
      alert("Gagal mengisi data: " + err.message + "\n\nPastikan tabel 'activities' sudah dibuat di Supabase SQL Editor dengan menjalankan file 'supabase/migrations/05_activities_schema.sql'.");
    } finally {
      setSeeding(false);
    }
  };

  // Copy SQL script notice
  const handleCopySqlNotice = () => {
    const text = `-- Silakan buka Supabase Dashboard > SQL Editor, lalu jalankan isi file:
-- supabase/migrations/05_activities_schema.sql`;
    navigator.clipboard.writeText(text);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notice if Table Needs Setup in Supabase */}
      {dbError && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4.5 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-amber-900">Perhatian: Tabel Database Supabase Belum Siap</h4>
              <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
                Tabel <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-semibold">public.activities</code> belum dibuat di Supabase ({dbError}). Sistem saat ini menggunakan data bawaan terintegrasi (fallback mode).
              </p>
              <p className="text-xs text-amber-800 font-medium mt-1">
                Jalankan script <span className="font-mono font-bold">supabase/migrations/05_activities_schema.sql</span> di SQL Editor Supabase agar perubahan tersimpan permanen.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopySqlNotice}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl transition-all"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSql ? "Disalin!" : "Petunjuk SQL"}</span>
            </button>
            <button
              onClick={fetchActivities}
              className="inline-flex items-center justify-center p-2 text-amber-800 hover:bg-amber-100 rounded-xl transition-all"
              title="Coba Muat Ulang"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 font-sans">Manajemen Kegiatan Santri</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0B3B24]/10 text-[#0B3B24]">
              {activities.length} Kegiatan
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Kelola jadwal rutinitas harian, mingguan, bulanan, dan tahunan santri untuk tampil di website.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          {activities.length === 0 && !loading && (
            <button
              onClick={handleSeedDatabase}
              disabled={seeding}
              className="inline-flex items-center justify-center gap-1.5 bg-white border border-[#D4AF37] text-[#0B3B24] px-3.5 py-2 rounded-xl text-sm font-semibold hover:bg-[#D4AF37]/10 transition-all shadow-sm disabled:opacity-50"
            >
              {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-[#D4AF37]" />}
              <span>Isi Data Bawaan</span>
            </button>
          )}

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 bg-[#0B3B24] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#072718] transition-all shadow-sm active:scale-95"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {ACTIVITY_CATEGORIES.map((cat) => {
          const count = activities.filter((a) => a.category === cat.id).length;
          const isSelected = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveTab(isSelected ? "semua" : cat.id)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                isSelected
                  ? "bg-white border-[#0B3B24] ring-2 ring-[#0B3B24]/15 shadow-md"
                  : "bg-white border-gray-150 hover:border-gray-300 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${cat.badgeClass}`}>
                  {cat.label.replace("Kegiatan ", "")}
                </span>
                <span className="text-xl font-bold text-gray-900">{count}</span>
              </div>
              <p className="text-xs text-gray-500 line-clamp-1">{cat.tagline}</p>
            </button>
          );
        })}
      </div>

      {/* Tabs Filter & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setActiveTab("semua")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "semua"
                ? "bg-[#0B3B24] text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            }`}
          >
            Semua ({tabCounts.semua})
          </button>
          {ACTIVITY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === cat.id
                  ? "bg-[#0B3B24] text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              }`}
            >
              {cat.label.replace("Kegiatan ", "")} ({tabCounts[cat.id]})
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kegiatan, waktu, lokasi..."
            className="w-full pl-9.5 pr-4 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0B3B24] focus:border-[#0B3B24] outline-none transition-all"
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

      {/* Main Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-gray-150">
          <Loader2 className="w-8 h-8 animate-spin text-[#0B3B24] mb-3" />
          <p className="text-sm font-medium text-gray-500">Memuat data kegiatan santri...</p>
        </div>
      ) : filteredActivities.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-150 p-8 shadow-sm">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            {searchQuery ? "Tidak Ada Kegiatan yang Cocok" : "Belum Ada Data Kegiatan"}
          </h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto mb-5">
            {searchQuery
              ? `Tidak ditemukan kegiatan dengan kata kunci "${searchQuery}". Coba kata kunci lain atau bersihkan pencarian.`
              : "Mulai tambahkan jadwal kegiatan rutin pondok agar dapat dilihat oleh wali santri dan pengunjung website."}
          </p>
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery("")}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition-all"
            >
              Reset Pencarian
            </button>
          ) : (
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={handleSeedDatabase}
                disabled={seeding}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#D4AF37] text-[#0B3B24] text-xs font-bold rounded-xl hover:bg-[#D4AF37]/10 transition-all shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Muat Kegiatan Standar</span>
              </button>
              <button
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0B3B24] text-white text-xs font-bold rounded-xl hover:bg-[#072718] transition-all shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kegiatan Baru</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left">
              <thead className="bg-gray-50/80">
                <tr>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-16 text-center">
                    Urutan
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Nama Kegiatan
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Kategori
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Waktu & Periode
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Lokasi
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider text-center">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredActivities.map((act) => {
                  const catMeta = ACTIVITY_CATEGORIES.find((c) => c.id === act.category);
                  return (
                    <tr key={act.id} className="hover:bg-gray-50/70 transition-colors">
                      {/* Order Number */}
                      <td className="px-5 py-4 text-center font-mono text-xs font-semibold text-gray-400">
                        {act.order_num ?? 0}
                      </td>

                      {/* Title & Preview Image */}
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-3">
                          {act.image_url ? (
                            <img
                              src={getDirectImageUrl(act.image_url)}
                              alt={act.title}
                              className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200 shrink-0">
                              <Calendar className="w-5 h-5 text-gray-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-gray-900 leading-snug">{act.title}</h4>
                            <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{act.description}</p>
                          </div>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                            catMeta?.badgeClass || "bg-gray-50 text-gray-600 border-gray-200"
                          }`}
                        >
                          {act.category}
                        </span>
                      </td>

                      {/* Time & Day Info */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-gray-800 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            {act.time_info}
                          </span>
                          {act.day_info && (
                            <span className="text-[11px] text-gray-500 mt-0.5">
                              {act.day_info}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Location */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        {act.location ? (
                          <span className="text-xs text-gray-600 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <span>{act.location}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400 italic">-</span>
                        )}
                      </td>

                      {/* Status Toggle */}
                      <td className="px-5 py-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(act)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            act.is_active !== false
                              ? "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200"
                          }`}
                          title="Klik untuk mengubah status aktif"
                        >
                          {act.is_active !== false ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                              <span>Aktif</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-gray-400" />
                              <span>Nonaktif</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(act)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Kegiatan"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(act)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Kegiatan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: Tambah / Edit Kegiatan */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-150 w-full max-w-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-4 sm:py-5 bg-[#072718] text-white flex items-center justify-between border-b border-[#D4AF37]/20">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="font-bold text-sm sm:text-base text-white">
                  {editingItem ? "Edit Kegiatan Santri" : "Tambah Kegiatan Baru"}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                title="Tutup Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-5 max-h-[82vh] overflow-y-auto">
              {/* Category & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1 space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Kategori <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0B3B24] focus:border-[#0B3B24] outline-none"
                    required
                  >
                    <option value="harian">Harian</option>
                    <option value="mingguan">Mingguan</option>
                    <option value="bulanan">Bulanan</option>
                    <option value="tahunan">Tahunan</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nama Kegiatan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Sholat Shubuh & Setoran Ziyadah"
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0B3B24] focus:border-[#0B3B24] outline-none"
                  />
                </div>
              </div>

              {/* Time & Day Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Waktu / Jam <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={timeInfo}
                    onChange={(e) => setTimeInfo(e.target.value)}
                    placeholder="Contoh: 04.30 - 06.00 WIB atau 19.45 - 21.00 WIB"
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0B3B24] focus:border-[#0B3B24] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Hari / Periode
                  </label>
                  <input
                    type="text"
                    value={dayInfo}
                    onChange={(e) => setDayInfo(e.target.value)}
                    placeholder="Contoh: Setiap Hari / Kamis Malam / Ahad Pekan ke-1"
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0B3B24] focus:border-[#0B3B24] outline-none"
                  />
                </div>
              </div>

              {/* Location & Order Num */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Lokasi / Tempat
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Masjid Utama / Aula Pondok / Halaqah"
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0B3B24] focus:border-[#0B3B24] outline-none"
                  />
                </div>

                <div className="sm:col-span-1 space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Urutan Tampilan
                  </label>
                  <input
                    type="number"
                    value={orderNum}
                    onChange={(e) => setOrderNum(parseInt(e.target.value) || 0)}
                    min={0}
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0B3B24] focus:border-[#0B3B24] outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Deskripsi / Rincian Kegiatan <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan secara ringkas tata cara pelaksanaan kegiatan santri..."
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0B3B24] focus:border-[#0B3B24] outline-none resize-none"
                />
              </div>

              {/* Photo Upload & Preview */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Foto Dokumentasi (Opsional)
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl border-2 border-dashed border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center shrink-0">
                    {uploading ? (
                      <Loader2 className="w-6 h-6 animate-spin text-[#0B3B24]" />
                    ) : localPreview ? (
                      <img src={localPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Calendar className="w-8 h-8 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5 w-full">
                    <input
                      type="file"
                      accept={SUPPORTED_IMAGE_ACCEPT}
                      onChange={handleFileChange}
                      disabled={uploading}
                      className="block w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#0B3B24]/10 file:text-[#0B3B24] hover:file:bg-[#0B3B24]/20 cursor-pointer"
                    />
                    <p className="text-[11px] text-gray-400">
                      Format: Semua format gambar (JPG, PNG, WEBP, HEIC/HEIF). Otomatis dikompres & disimpan ke Google Drive.
                    </p>
                    {localPreview && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setLocalPreview("");
                          setImageUrl("");
                        }}
                        className="text-xs text-red-600 hover:text-red-700 font-semibold cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-[#0B3B24] rounded border-gray-300 focus:ring-[#0B3B24] cursor-pointer"
                />
                <label htmlFor="isActive" className="text-sm font-semibold text-gray-700 cursor-pointer select-none">
                  Tampilkan di Website (Status Aktif)
                </label>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 text-xs sm:text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer text-center"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#0B3B24] hover:bg-[#072718] rounded-xl transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {submitting || uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{uploading ? "Mengunggah Foto..." : "Menyimpan..."}</span>
                    </>
                  ) : (
                    <span>{editingItem ? "Simpan Perubahan" : "Tambahkan Kegiatan"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
