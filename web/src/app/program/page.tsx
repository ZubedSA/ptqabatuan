import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import ProgramClient from "@/components/program/ProgramClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Program Pendidikan & Tahfizh | PTQA Al-Usymuni Batuan",
  description: "Program pendidikan unggulan tahfizh Al-Qur'an 30 Juz, kajian kitab kuning, bahasa Arab, dan pembinaan karakter santri di Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
  keywords: [
    "program tahfizh",
    "tahfizh 30 juz",
    "program santri",
    "pendidikan pesantren",
    "PTQA Al-Usymuni Batuan"
  ],
  openGraph: {
    title: "Program Pendidikan & Tahfizh | PTQA Al-Usymuni Batuan",
    description: "Kurikulum terpadu tahfizh Al-Qur'an, ilmu syariah, dan pembinaan akhlak mulia.",
    url: "/program",
    type: "website",
  },
};

export default async function ProgramPage() {
  const supabase = createClient();
  const { data: programs } = await supabase
    .from("educational_programs")
    .select("*")
    .order("created_at", { ascending: true });

  return <ProgramClient initialPrograms={programs || []} />;
}
