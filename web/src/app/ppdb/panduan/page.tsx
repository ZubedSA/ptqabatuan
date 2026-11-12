import { Metadata } from "next";
import PanduanClient from "@/components/ppdb/PanduanClient";

export const metadata: Metadata = {
  title: "Panduan & Syarat Pendaftaran PPDB | PTQA Al-Usymuni Batuan",
  description: "Petunjuk teknis, syarat administrasi, rincian biaya pendidikan, dan jadwal tahapan PPDB Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
  keywords: [
    "syarat ppdb pesantren",
    "biaya masuk pondok tahfizh",
    "jadwal pendaftaran santri",
    "panduan PPDB PTQA Al-Usymuni"
  ],
  openGraph: {
    title: "Panduan & Syarat Pendaftaran PPDB | PTQA Al-Usymuni Batuan",
    description: "Petunjuk teknis, syarat administrasi, dan rincian biaya pendaftaran santri baru.",
    url: "/ppdb/panduan",
    type: "website",
  },
};

export default function PPDBPanduanPage() {
  return <PanduanClient />;
}
