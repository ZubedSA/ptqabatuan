import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import ProfilClient from "@/components/profil/ProfilClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil & Sejarah Lembaga | PTQA Al-Usymuni Batuan",
  description: "Profil lengkap, sejarah pendirian, visi misi, struktur dewan asatidz, dan capaian santri huffazh Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan, Sumenep.",
  keywords: [
    "profil pesantren",
    "sejarah al-usymuni",
    "visi misi tahfizh",
    "dewan asatidz",
    "santri huffazh",
    "PTQA Al-Usymuni Batuan"
  ],
  openGraph: {
    title: "Profil & Sejarah Lembaga | PTQA Al-Usymuni Batuan",
    description: "Mengenal lebih dekat Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan, sejarah, visi misi, asatidz, dan santri huffazh.",
    url: "/profil",
    type: "website",
  },
};

export default async function ProfilPage() {
  const supabase = createClient();

  const [rolesRes, staffRes, huffazhRes] = await Promise.all([
    supabase.from("staff_roles").select("*").order("priority", { ascending: true }),
    supabase.from("staffs").select("*").order("name", { ascending: true }),
    supabase.from("huffazh").select("*").order("category", { ascending: true }).order("memorized_juz", { ascending: false }).order("name", { ascending: true }),
  ]);

  return (
    <ProfilClient
      initialRoles={rolesRes.data || []}
      initialStaffs={staffRes.data || []}
      initialHuffazh={huffazhRes.data || []}
    />
  );
}
