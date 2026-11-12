import { Metadata } from "next";
import KontakClient from "@/components/kontak/KontakClient";

export const metadata: Metadata = {
  title: "Hubungi Kami & Lokasi | PTQA Al-Usymuni Batuan",
  description: "Informasi kontak, nomor WhatsApp resmi, alamat lengkap, dan denah lokasi Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan, Sumenep, Madura.",
  keywords: [
    "kontak al-usymuni",
    "lokasi pesantren batuan",
    "alamat PTQA sumenep",
    "whatsapp pesantren",
    "hubungi PTQA Al-Usymuni"
  ],
  openGraph: {
    title: "Hubungi Kami & Lokasi | PTQA Al-Usymuni Batuan",
    description: "Informasi kontak, WhatsApp resmi, dan lokasi Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
    url: "/kontak",
    type: "website",
  },
};

export default function KontakPage() {
  return <KontakClient />;
}
