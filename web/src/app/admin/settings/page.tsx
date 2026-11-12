"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Settings, Lock, Unlock, Loader2, Save, CheckCircle2, AlertCircle } from "lucide-react";

export default function AdminSettingsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isPpdbOpen, setIsPpdbOpen] = useState(true);
  const [siteName, setSiteName] = useState("Pondok Pesantren Tahfizh Qur'an Al-Usymuni");
  const [phone, setPhone] = useState("6281717594886");
  const [email, setEmail] = useState("ptqabatuan@gmail.com");
  const [address, setAddress] = useState("Batuan, Sumenep, Madura, Jawa Timur");
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.from("settings").select("*").eq("id", 1).single();
        if (!error && data) {
          if (typeof data.is_ppdb_open === "boolean") setIsPpdbOpen(data.is_ppdb_open);
          if (data.site_name) setSiteName(data.site_name);
          if (data.phone) setPhone(data.phone);
          if (data.email) setEmail(data.email);
          if (data.address) setAddress(data.address);
        }
      } catch (err) {
        console.error("Fetch settings error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotification(null);

    try {
      const payload: any = {
        id: 1,
        is_ppdb_open: isPpdbOpen,
        site_name: siteName,
      };

      const { error } = await supabase
        .from("settings")
        .upsert(payload, { onConflict: "id" });

      if (error) {
        throw error;
      }

      setNotification({
        type: "success",
        message: "Pengaturan berhasil disimpan!",
      });
    } catch (err: any) {
      setNotification({
        type: "error",
        message: "Gagal menyimpan pengaturan: " + err.message,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B3B24]">Pengaturan Sistem</h1>
        <p className="mt-1 text-sm text-gray-500">Kelola status gerbang pendaftaran PPDB dan konfigurasi umum website.</p>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 border ${
            notification.type === "success"
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl p-12 border border-gray-150 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#0B3B24] mb-3" />
          <p className="text-gray-500 text-sm">Memuat pengaturan...</p>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Gerbang PPDB Card */}
          <div className="bg-white rounded-2xl p-6 border border-gray-150 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[#0B3B24]" />
                  Gerbang Pendaftaran Santri Baru (PPDB)
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Kontrol apakah calon santri dapat mengisi formulir pendaftaran di website atau formulir ditutup sementara.
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  isPpdbOpen
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-red-50 text-red-700 border-red-200"
                }`}
              >
                {isPpdbOpen ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Pendaftaran Dibuka
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Pendaftaran Ditutup
                  </>
                )}
              </span>
            </div>

            <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="text-sm font-semibold text-gray-900">Status Pendaftaran Online</span>
                <p className="text-xs text-gray-500">
                  {isPpdbOpen
                    ? "Saat ini formulir pendaftaran terbuka untuk umum di website."
                    : "Formulir pendaftaran ditutup. Pengunjung akan melihat pengumuman bahwa pendaftaran belum dibuka."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPpdbOpen(!isPpdbOpen)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  isPpdbOpen
                    ? "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                    : "bg-green-600 text-white hover:bg-green-700 shadow-md shadow-green-600/20"
                }`}
              >
                {isPpdbOpen ? (
                  <>
                    <Lock className="w-4 h-4" />
                    Tutup Pendaftaran
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4" />
                    Buka Pendaftaran
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Konfigurasi Identitas Pondok */}
          <div className="bg-white rounded-2xl p-6 border border-gray-150 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Informasi Lembaga</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Nama Pondok Pesantren
                </label>
                <input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0B3B24] focus:ring-1 focus:ring-[#0B3B24]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    No. WhatsApp Resmi
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-[#0B3B24] focus:ring-1 focus:ring-[#0B3B24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Email Resmi
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0B3B24] focus:ring-1 focus:ring-[#0B3B24]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Alamat Lengkap
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0B3B24] focus:ring-1 focus:ring-[#0B3B24]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0B3B24] hover:bg-[#072718] text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

