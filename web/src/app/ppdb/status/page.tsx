import { Metadata } from "next";
import StatusClient from "@/components/ppdb/StatusClient";

export const metadata: Metadata = {
  title: "Cek Status Pendaftaran PPDB | PTQA Al-Usymuni Batuan",
  description: "Cek status verifikasi pendaftaran calon santri baru PPDB Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan secara online dengan nomor WhatsApp.",
  keywords: [
    "cek status ppdb",
    "status santri baru",
    "verifikasi ppdb al-usymuni"
  ],
  openGraph: {
    title: "Cek Status Pendaftaran PPDB | PTQA Al-Usymuni Batuan",
    description: "Cek status pendaftaran santri baru dengan nomor WhatsApp Anda.",
    url: "/ppdb/status",
    type: "website",
  },
};

export default function PPDBStatusPage() {
  return <StatusClient />;
}
