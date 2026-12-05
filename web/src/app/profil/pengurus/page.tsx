import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import PengurusClient from "@/components/profil/PengurusClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Struktur Kepengurusan & Asatidz | PTQA Al-Usymuni Batuan",
  description: "Susunan struktur pengurus, dewan masyayikh, pengasuh, dan dewan asatidz Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan, Sumenep.",
  keywords: [
    "pengurus pesantren",
    "dewan asatidz",
    "masyayikh",
    "struktur pondok",
    "PTQA Al-Usymuni Batuan"
  ],
  openGraph: {
    title: "Struktur Kepengurusan & Asatidz | PTQA Al-Usymuni Batuan",
    description: "Susunan kepengurusan dan dewan asatidz Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
    url: "/profil/pengurus",
    type: "website",
  },
};

export default async function DetailPengurusPage() {
  const supabase = createClient();

  const [rolesRes, staffRes] = await Promise.all([
    supabase.from("staff_roles").select("*").order("priority", { ascending: true }),
    supabase.from("staffs").select("*").order("name", { ascending: true }),
  ]);

  return (
    <PengurusClient
      initialRoles={rolesRes.data || []}
      initialStaffs={staffRes.data || []}
    />
  );
}
