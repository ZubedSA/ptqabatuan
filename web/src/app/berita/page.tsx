import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import BeritaListClient from "@/components/berita/BeritaListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Warta & Kabar Pesantren | PTQA Al-Usymuni Batuan",
  description: "Kumpulan informasi, agenda kegiatan, pengumuman, dan kabar terkini dari Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan, Sumenep.",
  keywords: [
    "berita pesantren",
    "kabar pondok tahfizh",
    "warta PTQA Al-Usymuni",
    "informasi santri sumenep",
    "berita al-usymuni batuan"
  ],
  openGraph: {
    title: "Warta & Kabar Pesantren | PTQA Al-Usymuni Batuan",
    description: "Kumpulan informasi, kabar kegiatan santri, dan berita terkini Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
    url: "/berita",
    type: "website",
  },
};

export default async function BeritaPage() {
  const supabase = createClient();
  const { data: news } = await supabase
    .from("news")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  return <BeritaListClient initialNews={news || []} />;
}
