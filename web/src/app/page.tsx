import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import HomeClient from "@/components/home/HomeClient";
import { DEFAULT_ACTIVITIES } from "@/lib/activities";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan - Berakhlak & Berprestasi",
  description: "Website resmi Pondok Pesantren Tahfizh Qur'an (PTQA) Al-Usymuni Batuan, Sumenep. Mencetak generasi penghafal Al-Qur'an mutqin yang berakhlakul karimah, berilmu amaliah, dan siap berkhidmah untuk umat.",
  keywords: [
    "Pondok Pesantren Tahfizh",
    "PTQA Al-Usymuni Batuan",
    "Tahfizh Quran Sumenep",
    "Pesantren Madura",
    "PPDB Pesantren",
    "Sekolah Penghafal Al-Quran"
  ],
  openGraph: {
    title: "Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan",
    description: "Mencetak generasi penghafal Al-Qur'an mutqin yang berakhlakul karimah dan siap berkhidmah untuk umat.",
    url: "/",
    type: "website",
  },
};

export default async function HomePage() {
  const supabase = createClient();

  const [progRes, actRes] = await Promise.all([
    supabase
      .from("educational_programs")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(3),
    supabase
      .from("activities")
      .select("*")
      .eq("is_active", true)
      .order("order_num", { ascending: true }),
  ]);

  const initialPrograms = progRes.data || [];
  const initialActivities = actRes.data && actRes.data.length > 0 ? actRes.data : DEFAULT_ACTIVITIES;

  return (
    <HomeClient
      initialPrograms={initialPrograms}
      initialActivities={initialActivities}
    />
  );
}
