import { Metadata } from "next";
import KegiatanClient from "@/components/kegiatan/KegiatanClient";

export const metadata: Metadata = {
  title: "Jadwal & Agenda Kegiatan Santri | PTQA Al-Usymuni Batuan",
  description: "Jadwal kegiatan harian, mingguan, bulanan, dan tahunan santri Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan, Sumenep.",
  keywords: [
    "kegiatan santri",
    "jadwal harian pondok",
    "rutinitas tahfizh",
    "kegiatan mingguan santri",
    "kegiatan bulanan pesantren",
    "haflah akhirussanah",
    "PTQA Al-Usymuni Batuan",
    "pesantren tahfizh sumenep"
  ],
  openGraph: {
    title: "Jadwal & Agenda Kegiatan Santri | PP. Tahfizh Qur'an Al-Usymuni",
    description: "Rangkaian rutinitas 24 jam dan agenda berkala santri penghafal Al-Qur'an di PP. Tahfizh Qur'an Al-Usymuni Batuan.",
    url: "/kegiatan",
    type: "website",
  },
};

export default function KegiatanPage() {
  return <KegiatanClient />;
}
