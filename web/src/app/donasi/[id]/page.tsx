import { Metadata } from "next";
import { createClient } from "@/lib/supabase/client";
import { getDirectImageUrl } from "@/lib/utils";
import DonasiDetailClient from "@/components/donasi/DonasiDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const supabase = createClient();
  const { data: campaign } = await supabase
    .from("donation_campaigns")
    .select("*")
    .eq("id", id)
    .single();

  if (!campaign) {
    return {
      title: "Program Donasi Tidak Ditemukan | PTQA Al-Usymuni",
      description: "Program donasi dan wakaf Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
    };
  }

  const primaryImage = campaign.image_url || (Array.isArray(campaign.images) && campaign.images[0]) || "";
  const imageUrl = primaryImage ? getDirectImageUrl(primaryImage) : "";
  const description = campaign.description
    ? campaign.description.replace(/<[^>]*>?/gm, "").slice(0, 160)
    : "Salurkan infaq, donasi, dan wakaf terbaik Anda untuk Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.";

  return {
    title: `${campaign.title} | Donasi & Wakaf PTQA Al-Usymuni`,
    description,
    openGraph: {
      title: `${campaign.title} | Donasi PTQA Al-Usymuni`,
      description,
      url: `/donasi/${id}`,
      images: imageUrl ? [{ url: imageUrl, width: 1200, height: 630, alt: campaign.title }] : [],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: campaign.title,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function DetailDonasiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createClient();
  const { data: campaign } = await supabase
    .from("donation_campaigns")
    .select("*")
    .eq("id", id)
    .single();

  return <DonasiDetailClient id={id} initialCampaign={campaign} />;
}
