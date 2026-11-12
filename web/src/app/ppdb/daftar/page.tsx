import { Metadata } from "next";
import DaftarClient from "@/components/ppdb/DaftarClient";

export const metadata: Metadata = {
  title: "Formulir Pendaftaran Santri Baru Online | PTQA Al-Usymuni Batuan",
  description: "Formulir pendaftaran online santri baru Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan, Sumenep. Lengkapi biodata dan berkas pendaftaran.",
  keywords: [
    "formulir ppdb",
    "daftar santri online",
    "pendaftaran al-usymuni",
    "form santri baru tahfizh"
  ],
  openGraph: {
    title: "Formulir Pendaftaran Santri Baru Online | PTQA Al-Usymuni Batuan",
    description: "Isi formulir pendaftaran santri baru Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan.",
    url: "/ppdb/daftar",
    type: "website",
  },
};

export default function PPDBRegistrationPage() {
  return <DaftarClient />;
}
