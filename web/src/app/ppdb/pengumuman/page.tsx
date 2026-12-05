import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import PengumumanClient from "@/components/ppdb/PengumumanClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengumuman Kelulusan PPDB | PTQA Al-Usymuni Batuan",
  description: "Daftar pengumuman kelulusan dan verifikasi calon santri baru Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
  keywords: [
    "pengumuman ppdb",
    "hasil seleksi santri baru",
    "kelulusan PTQA Al-Usymuni"
  ],
  openGraph: {
    title: "Pengumuman Kelulusan PPDB | PTQA Al-Usymuni Batuan",
    description: "Pengumuman hasil seleksi dan verifikasi calon santri baru PTQA Al-Usymuni Batuan.",
    url: "/ppdb/pengumuman",
    type: "website",
  },
};

export default async function PPDBPengumumanPage() {
  const supabase = createClient();
  const { data: students } = await supabase
    .from("ppdb")
    .select("id, full_name, address, created_at")
    .eq("status", "verified")
    .order("full_name", { ascending: true });

  return <PengumumanClient initialStudents={students || []} />;
}
