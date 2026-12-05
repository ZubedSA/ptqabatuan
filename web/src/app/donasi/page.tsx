import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import DonasiListClient from "@/components/donasi/DonasiListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Donasi & Wakaf | PTQA Al-Usymuni Batuan",
  description: "Salurkan infaq, sedekah, dan wakaf terbaik Anda untuk pembangunan fasilitas santri dan kemaslahatan Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
  keywords: [
    "donasi santri",
    "wakaf pesantren",
    "sedekah jariyah",
    "infaq tahfizh",
    "PTQA Al-Usymuni Batuan",
    "bantuan pondok pesantren"
  ],
  openGraph: {
    title: "Donasi & Wakaf Pondok Pesantren Tahfizh Qur'an Al-Usymuni",
    description: "Ambil bagian dalam mencetak generasi Qur'ani melalui infaq dan wakaf jariyah terbaik Anda.",
    url: "/donasi",
    type: "website",
  },
};

export default async function DonasiPage() {
  const supabase = createClient();
  const { data: campaigns } = await supabase
    .from("donation_campaigns")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return <DonasiListClient initialCampaigns={campaigns || []} />;
}
