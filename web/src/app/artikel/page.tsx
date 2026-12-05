import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import ArtikelListClient from "@/components/artikel/ArtikelListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kajian & Artikel Islami | PTQA Al-Usymuni Batuan",
  description: "Kumpulan artikel kajian Islam, nasihat, pemikiran, panduan Al-Qur'an, dan wawasan keislaman dari asatidz dan santri Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
  keywords: [
    "artikel islami",
    "kajian tahfizh",
    "nasihat agama",
    "tahfizh al-quran",
    "dakwah pesantren",
    "PTQA Al-Usymuni Batuan"
  ],
  openGraph: {
    title: "Kajian & Artikel Islami | PTQA Al-Usymuni Batuan",
    description: "Kumpulan artikel kajian Islam, tadabbur Al-Qur'an, dan wawasan keislaman dari Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
    url: "/artikel",
    type: "website",
  },
};

export default async function ArtikelPage() {
  const supabase = createClient();
  const { data: articles } = await supabase
    .from("articles")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  return <ArtikelListClient initialArticles={articles || []} />;
}
