import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import PpdbClient from "@/components/ppdb/PpdbClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pendaftaran Santri Baru (PPDB) Online | PTQA Al-Usymuni Batuan",
  description: "Portal resmi Penerimaan Peserta Didik Baru (PPDB) Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan. Informasi alur pendaftaran, persyaratan, dan formulir online.",
  keywords: [
    "PPDB pesantren",
    "pendaftaran santri baru",
    "PPDB PTQA Al-Usymuni",
    "masuk pondok tahfizh",
    "syarat pendaftaran pesantren sumenep"
  ],
  openGraph: {
    title: "Penerimaan Peserta Didik Baru (PPDB) Online | PTQA Al-Usymuni Batuan",
    description: "Daftarkan putra-putri Anda menjadi penghafal Al-Qur'an di Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
    url: "/ppdb",
    type: "website",
  },
};

export default async function PPDBPage() {
  const supabase = createClient();
  let isOpen = true;
  try {
    const { data } = await supabase.from("settings").select("is_ppdb_open").eq("id", 1).single();
    if (data && typeof data.is_ppdb_open === "boolean") {
      isOpen = data.is_ppdb_open;
    }
  } catch (e) {
    console.error("Error loading PPDB status:", e);
  }

  return <PpdbClient initialIsOpen={isOpen} />;
}
