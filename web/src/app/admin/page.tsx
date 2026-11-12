"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { 
  Loader2, 
  Users, 
  Heart, 
  Image as ImageIcon, 
  FileText, 
  Calendar, 
  Award, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ArrowRight, 
  Plus, 
  Lock, 
  Unlock, 
  Phone, 
  AlertTriangle,
  ExternalLink,
  BookOpen
} from "lucide-react";

export default function AdminDashboard() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [togglingPpdb, setTogglingPpdb] = useState(false);

  // Stats Data
  const [stats, setStats] = useState({
    ppdbTotal: 0,
    ppdbPending: 0,
    ppdbVerified: 0,
    isPpdbOpen: true,
    totalDonations: 0,
    donationsPendingCount: 0,
    donationsPendingSum: 0,
    articlesCount: 0,
    newsCount: 0,
    galleryCount: 0,
    activitiesCount: 0,
    huffazhCount: 0,
    staffCount: 0,
  });

  const [recentApplicants, setRecentApplicants] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. PPDB Stats & Settings
      let ppdbTotal = 0;
      let ppdbPending = 0;
      let ppdbVerified = 0;
      let isPpdbOpen = true;

      try {
        const { count } = await supabase.from("ppdb").select("*", { count: "exact", head: true });
        if (count !== null) ppdbTotal = count;

        const { count: pendingCount } = await supabase.from("ppdb").select("*", { count: "exact", head: true }).eq("status", "pending");
        if (pendingCount !== null) ppdbPending = pendingCount;

        const { count: verifiedCount } = await supabase.from("ppdb").select("*", { count: "exact", head: true }).eq("status", "verified");
        if (verifiedCount !== null) ppdbVerified = verifiedCount;

        const { data: settingsData } = await supabase.from("settings").select("is_ppdb_open").eq("id", 1).single();
        if (settingsData && typeof settingsData.is_ppdb_open === "boolean") {
          isPpdbOpen = settingsData.is_ppdb_open;
        }
      } catch (err) {
        console.error("PPDB stats error:", err);
      }

      // 2. Donations Stats
      let totalDonations = 0;
      let donationsPendingCount = 0;
      let donationsPendingSum = 0;

      try {
        const { data: verifiedDonations } = await supabase
          .from("donations")
          .select("amount")
          .eq("status", "verified");
        if (verifiedDonations) {
          totalDonations = verifiedDonations.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
        }

        const { data: pendingDonations } = await supabase
          .from("donations")
          .select("amount")
          .eq("status", "pending");
        if (pendingDonations) {
          donationsPendingCount = pendingDonations.length;
          donationsPendingSum = pendingDonations.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
        }
      } catch (err) {
        console.error("Donations stats error:", err);
      }

      // 3. Articles & News
      let articlesCount = 0;
      let newsCount = 0;
      try {
        const { count: aCount } = await supabase.from("articles").select("*", { count: "exact", head: true });
        if (aCount !== null) articlesCount = aCount;

        const { count: nCount } = await supabase.from("news").select("*", { count: "exact", head: true });
        if (nCount !== null) newsCount = nCount;
      } catch (err) {
        console.error("Articles/News stats error:", err);
      }

      // 4. Gallery Count
      let galleryCount = 0;
      try {
        const { count: gCount } = await supabase.from("gallery").select("*", { count: "exact", head: true });
        if (gCount !== null) galleryCount = gCount;
      } catch (err) {
        console.error("Gallery stats error:", err);
      }

      // 5. Activities Count
      let activitiesCount = 0;
      try {
        const { count: actCount } = await supabase.from("activities").select("*", { count: "exact", head: true });
        if (actCount !== null) activitiesCount = actCount;
      } catch (err) {
        console.error("Activities stats error:", err);
      }

      // 6. Huffazh & Staff Count
      let huffazhCount = 0;
      let staffCount = 0;
      try {
        const { count: hCount } = await supabase.from("huffazh").select("*", { count: "exact", head: true });
        if (hCount !== null) huffazhCount = hCount;

        const { count: sCount } = await supabase.from("staffs").select("*", { count: "exact", head: true });
        if (sCount !== null) staffCount = sCount;
      } catch (err) {
        console.error("Huffazh/Staff stats error:", err);
      }

      setStats({
        ppdbTotal,
        ppdbPending,
        ppdbVerified,
        isPpdbOpen,
        totalDonations,
        donationsPendingCount,
        donationsPendingSum,
        articlesCount,
        newsCount,
        galleryCount,
        activitiesCount,
        huffazhCount,
        staffCount,
      });

      // 7. Recent 5 PPDB Applicants
      try {
        const { data: recent, error: recentErr } = await supabase
          .from("ppdb")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(5);

        if (!recentErr && recent) {
          setRecentApplicants(recent);
        }
      } catch (err) {
        console.error("Recent PPDB error:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Toggle Buka/Tutup PPDB langsung dari dashboard
  const handleTogglePPDB = async () => {
    const nextState = !stats.isPpdbOpen;
    const actionText = nextState ? "MEMBUKA" : "MENUTUP";
    if (!confirm(`Yakin ingin ${actionText} pendaftaran PPDB untuk calon santri baru di website?`)) return;

    setTogglingPpdb(true);
    try {
      const { error } = await supabase
        .from("settings")
        .upsert({ id: 1, is_ppdb_open: nextState }, { onConflict: "id" });

      if (error) {
        alert("Gagal mengubah status PPDB: " + error.message);
      } else {
        setStats((prev) => ({ ...prev, isPpdbOpen: nextState }));
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setTogglingPpdb(false);
    }
  };

  // Aksi cepat verifikasi santri dari dashboard
  const handleQuickStatus = async (id: string, newStatus: string) => {
    const label = newStatus === "verified" ? "Verifikasi" : "Tolak";
    if (!confirm(`${label} pendaftar ini sekarang?`)) return;

    const { error } = await supabase.from("ppdb").update({ status: newStatus }).eq("id", id);
    if (!error) {
      fetchDashboardData();
    } else {
      alert("Gagal memperbarui status: " + error.message);
    }
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID").format(num);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-8">
      {/* Header Dashboard & Quick Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-150">
        <div>
          <h1 className="text-2xl font-bold text-[#0B3B24]">Dashboard Utama</h1>
          <p className="mt-1 text-sm text-gray-500">
            Pusat kendali dan ringkasan data operasional Pondok Pesantren Tahfizh Qur'an Al-Usymuni.
          </p>
        </div>

        {/* Gerbang PPDB Quick Switch */}
        <div className="flex items-center gap-3 bg-white p-2.5 px-4 rounded-2xl border border-gray-200 shadow-sm w-fit">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Status PPDB Online</span>
            <span className={`text-xs font-bold flex items-center gap-1.5 ${stats.isPpdbOpen ? "text-green-700" : "text-red-700"}`}>
              <span className={`w-2 h-2 rounded-full ${stats.isPpdbOpen ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
              {stats.isPpdbOpen ? "Pendaftaran DIBUKA" : "Pendaftaran DITUTUP"}
            </span>
          </div>

          <button
            onClick={handleTogglePPDB}
            disabled={togglingPpdb}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
              stats.isPpdbOpen
                ? "bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                : "bg-green-600 hover:bg-green-700 text-white shadow-sm"
            }`}
            title="Klik untuk membuka atau menutup formulir PPDB di website"
          >
            {togglingPpdb ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : stats.isPpdbOpen ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Tutup</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5" />
                <span>Buka</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Banner Peringatan Tindakan Perlu Verifikasi */}
      <div className="space-y-3">
        {stats.ppdbPending > 0 && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm">Pendaftaran PPDB Menunggu Verifikasi</h4>
                <p className="text-xs text-amber-700">
                  Terdapat <strong>{stats.ppdbPending} calon santri baru</strong> yang berkasnya belum diverifikasi.
                </p>
              </div>
            </div>
            <Link
              href="/admin/ppdb"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shrink-0 shadow-sm"
            >
              <span>Verifikasi PPDB</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {stats.donationsPendingCount > 0 && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-blue-900 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center shrink-0 text-blue-700">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm">Donasi Baru Menunggu Verifikasi</h4>
                <p className="text-xs text-blue-700">
                  Terdapat <strong>{stats.donationsPendingCount} donasi baru</strong> (Total: Rp {formatRupiah(stats.donationsPendingSum)}) menunggu pemeriksaan bukti transfer.
                </p>
              </div>
            </div>
            <Link
              href="/admin/donasi/verifikasi"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors shrink-0 shadow-sm"
            >
              <span>Periksa Donasi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Grid Stats Cards - Realtime & Clickable */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* 1. PPDB */}
        <Link
          href="/admin/ppdb"
          className="group p-5 bg-gradient-to-br from-[#0B3B24] to-[#072718] text-white rounded-2xl border border-[#D4AF37]/30 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">Pendaftar PPDB</span>
              <Users className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="mt-2 text-2xl font-bold leading-none">
              {loading ? <Loader2 className="w-5 h-5 animate-spin my-1" /> : stats.ppdbTotal}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/70">
            <span>{stats.ppdbPending > 0 ? `${stats.ppdbPending} Menunggu` : "Semua Terverifikasi"}</span>
            <span className="group-hover:translate-x-0.5 transition-transform text-[#D4AF37]">&rarr;</span>
          </div>
        </Link>

        {/* 2. Donasi */}
        <Link
          href="/admin/donasi"
          className="group p-5 bg-white text-gray-900 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Donasi</span>
              <Heart className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-xl font-bold text-gray-900 leading-tight">
              {loading ? <Loader2 className="w-5 h-5 animate-spin my-1" /> : `Rp ${formatRupiah(stats.totalDonations)}`}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span>{stats.donationsPendingCount > 0 ? `${stats.donationsPendingCount} perlu cek` : "Donasi terverifikasi"}</span>
            <span className="group-hover:translate-x-0.5 transition-transform text-[#0B3B24]">&rarr;</span>
          </div>
        </Link>

        {/* 3. Galeri */}
        <Link
          href="/admin/galeri"
          className="group p-5 bg-white text-gray-900 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Galeri Foto</span>
              <ImageIcon className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-gray-900 leading-none">
              {loading ? <Loader2 className="w-5 h-5 animate-spin my-1" /> : stats.galleryCount}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span>Album dokumentasi</span>
            <span className="group-hover:translate-x-0.5 transition-transform text-[#0B3B24]">&rarr;</span>
          </div>
        </Link>

        {/* 4. Berita & Artikel */}
        <Link
          href="/admin/berita"
          className="group p-5 bg-white text-gray-900 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Berita & Artikel</span>
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-gray-900 leading-none">
              {loading ? <Loader2 className="w-5 h-5 animate-spin my-1" /> : `${stats.newsCount + stats.articlesCount}`}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span>{stats.newsCount} Berita, {stats.articlesCount} Artikel</span>
            <span className="group-hover:translate-x-0.5 transition-transform text-[#0B3B24]">&rarr;</span>
          </div>
        </Link>

        {/* 5. Kegiatan */}
        <Link
          href="/admin/kegiatan"
          className="group p-5 bg-white text-gray-900 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Kegiatan Santri</span>
              <Calendar className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-gray-900 leading-none">
              {loading ? <Loader2 className="w-5 h-5 animate-spin my-1" /> : stats.activitiesCount}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span>Jadwal aktif</span>
            <span className="group-hover:translate-x-0.5 transition-transform text-[#0B3B24]">&rarr;</span>
          </div>
        </Link>

        {/* 6. Huffazh */}
        <Link
          href="/admin/huffazh"
          className="group p-5 bg-white text-gray-900 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Santri Huffazh</span>
              <Award className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-gray-900 leading-none">
              {loading ? <Loader2 className="w-5 h-5 animate-spin my-1" /> : stats.huffazhCount}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span>Penghafal Qur'an</span>
            <span className="group-hover:translate-x-0.5 transition-transform text-[#0B3B24]">&rarr;</span>
          </div>
        </Link>
      </div>

      {/* Menu Aksi Cepat Admin */}
      <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Aksi Cepat Admin</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link
            href="/admin/ppdb"
            className="p-3 bg-gray-50 hover:bg-[#0B3B24]/5 border border-gray-200/80 hover:border-[#0B3B24]/30 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-gray-800 transition-all"
          >
            <Users className="w-4 h-4 text-[#0B3B24]" />
            <span>Kelola PPDB</span>
          </Link>
          <Link
            href="/admin/galeri/tambah"
            className="p-3 bg-gray-50 hover:bg-[#0B3B24]/5 border border-gray-200/80 hover:border-[#0B3B24]/30 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-gray-800 transition-all"
          >
            <Plus className="w-4 h-4 text-purple-600" />
            <span>Upload Galeri</span>
          </Link>
          <Link
            href="/admin/berita/tambah"
            className="p-3 bg-gray-50 hover:bg-[#0B3B24]/5 border border-gray-200/80 hover:border-[#0B3B24]/30 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-gray-800 transition-all"
          >
            <Plus className="w-4 h-4 text-blue-600" />
            <span>Tulis Berita</span>
          </Link>
          <Link
            href="/admin/artikel/tambah"
            className="p-3 bg-gray-50 hover:bg-[#0B3B24]/5 border border-gray-200/80 hover:border-[#0B3B24]/30 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-gray-800 transition-all"
          >
            <Plus className="w-4 h-4 text-emerald-600" />
            <span>Tulis Artikel</span>
          </Link>
          <Link
            href="/admin/kegiatan"
            className="p-3 bg-gray-50 hover:bg-[#0B3B24]/5 border border-gray-200/80 hover:border-[#0B3B24]/30 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-gray-800 transition-all"
          >
            <Calendar className="w-4 h-4 text-amber-600" />
            <span>Jadwal Kegiatan</span>
          </Link>
          <Link
            href="/admin/settings"
            className="p-3 bg-gray-50 hover:bg-[#0B3B24]/5 border border-gray-200/80 hover:border-[#0B3B24]/30 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-gray-800 transition-all"
          >
            <Lock className="w-4 h-4 text-gray-600" />
            <span>Pengaturan</span>
          </Link>
        </div>
      </div>

      {/* Tabel Pendaftaran PPDB Terbaru - Sinkronisasi Penuh */}
      <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-gray-150 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0B3B24] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0B3B24]" />
              Pendaftaran PPDB Terbaru
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Calon santri baru yang baru saja mendaftar melalui website.</p>
          </div>

          <Link
            href="/admin/ppdb"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3B24] hover:text-[#D4AF37] transition-colors"
          >
            <span>Lihat Semua ({stats.ppdbTotal} Santri)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-7 h-7 animate-spin text-[#0B3B24]" />
            <span className="text-sm font-medium">Memuat data pendaftar...</span>
          </div>
        ) : recentApplicants.length === 0 ? (
          <div className="text-center py-16 text-gray-400 font-medium">
            <div className="h-12 w-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3 border border-gray-100">
              <Users className="w-6 h-6 text-gray-300" />
            </div>
            <span>Belum ada data pendaftar baru masuk</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">Tanggal</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">Nama Santri</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">Nama Wali</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">Kontak WA</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentApplicants.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900">{item.full_name}</div>
                      <div className="text-xs text-gray-500">{item.gender === "L" ? "Laki-laki" : item.gender === "P" ? "Perempuan" : ""}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.parent_name || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.phone ? (
                        <a
                          href={`https://wa.me/${item.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-semibold rounded-lg transition-colors border border-green-200/60"
                          title="Hubungi via WhatsApp"
                        >
                          <Phone className="w-3 h-3 text-green-600" />
                          <span>{item.phone}</span>
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.status === "pending" || !item.status ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-800 border border-yellow-200">
                          <Clock className="w-3 h-3 text-yellow-600" />
                          Menunggu
                        </span>
                      ) : item.status === "verified" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-800 border border-green-200">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          Terverifikasi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
                          <XCircle className="w-3 h-3 text-red-600" />
                          Ditolak
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                      <div className="flex items-center justify-end gap-1.5">
                        {item.status !== "verified" && (
                          <button
                            onClick={() => handleQuickStatus(item.id, "verified")}
                            className="p-1.5 text-green-700 hover:bg-green-50 rounded-lg transition-colors border border-green-200"
                            title="Verifikasi Calon Santri Ini"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        {item.status !== "rejected" && (
                          <button
                            onClick={() => handleQuickStatus(item.id, "rejected")}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
                            title="Tolak Pendaftaran"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        <Link
                          href="/admin/ppdb"
                          className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                          title="Buka Halaman PPDB Lengkap"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
