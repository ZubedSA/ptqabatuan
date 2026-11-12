"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BookOpen, Users, Award, Building2, ClipboardList, Navigation, Clock, Calendar, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { getDirectImageUrl } from "@/lib/utils";
import { DEFAULT_ACTIVITIES, Activity, ActivityCategory } from "@/lib/activities";

const stats = [
  { label: "Santri Aktif", value: "30+", icon: Users },
  { label: "Pengajar & Asatidz", value: "10+", icon: BookOpen },
  { label: "Santri Huffazh", value: "10+", icon: Award },
  { label: "Fasilitas Modern", value: "10+", icon: Building2 },
];

export default function HomeClient({
  initialPrograms = [],
  initialActivities = DEFAULT_ACTIVITIES
}: {
  initialPrograms?: any[];
  initialActivities?: Activity[];
} = {}) {
  const supabase = createClient();
  const [programs, setPrograms] = useState<any[]>(initialPrograms);
  const [loading, setLoading] = useState(initialPrograms.length === 0);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [activeCategory, setActiveCategory] = useState<ActivityCategory>("harian");

  useEffect(() => {
    if (initialPrograms.length > 0) return;

    const fetchHomeData = async () => {
      try {
        const { data: progData } = await supabase
          .from("educational_programs")
          .select("*")
          .order("created_at", { ascending: true })
          .limit(3);

        if (progData) setPrograms(progData);
      } catch (err) {
        console.error("Error fetching programs on home page:", err);
      }

      try {
        const { data: actData } = await supabase
          .from("activities")
          .select("*")
          .eq("is_active", true)
          .order("order_num", { ascending: true });

        if (actData && actData.length > 0) {
          setActivities(actData);
        } else {
          setActivities(DEFAULT_ACTIVITIES);
        }
      } catch (err) {
        setActivities(DEFAULT_ACTIVITIES);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#0a3822] via-primary to-[#051c11]">
          {/* Subtle pattern overlay */}
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]" />
        </div>

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto mt-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center"
          >
            <span className="text-[#D4AF37] tracking-[0.1em] sm:tracking-[0.2em] text-xs sm:text-sm md:text-base font-semibold uppercase mb-6 sm:mb-8 text-center leading-relaxed">
              PP. TAHFIZH QUR'AN AL-USYMUNI BATUAN
            </span>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 sm:mb-8 leading-tight sm:leading-snug font-serif text-center">
              Mencetak Generasi <span className="text-[#D4AF37]">Qur'ani</span> & Berakhlak Mulia
            </h1>

            <div className="w-16 sm:w-24 h-0.5 bg-[#D4AF37] mb-6 sm:mb-8" />

            <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-10 sm:mb-12 max-w-3xl mx-auto font-light leading-relaxed text-center">
              Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan mendidik santri menjadi hafizh qur'an yang taqwallah, berakhlaqul karimah, berilmu amaliyah beramal ilmiyah.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full sm:w-auto">
              <Link
                href="/ppdb"
                className="w-full sm:w-auto px-10 py-4 bg-[#D4AF37] text-[#0B3B24] font-bold text-sm tracking-wider uppercase hover:bg-[#F3CE56] transition-all transform hover:-translate-y-1 shadow-[0_4px_14px_0_rgba(212,175,55,0.39)]"
              >
                Daftar Sekarang
              </Link>
              <Link
                href="/profil"
                className="w-full sm:w-auto px-10 py-4 bg-transparent border border-white/40 text-white font-bold text-sm tracking-wider uppercase hover:bg-white/10 transition-all backdrop-blur-sm"
              >
                Jelajahi Profil
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Decorative Arabesque SVG could go here */}
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white dark:bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex flex-col items-center text-center p-6 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:shadow-xl hover:border-secondary/50 transition-all group"
              >
                <div className="h-14 w-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <stat.icon className="h-7 w-7" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{stat.value}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Definisi & Trilogi Santri Section */}
      <section className="py-24 bg-white dark:bg-background border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-stretch">

            {/* Kiri: Definisi Santri */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center text-center bg-gray-50/50 dark:bg-gray-900/30 p-8 sm:p-10 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm h-full"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-8">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Definisi Santri
              </div>

              {/* Arabic Quote */}
              <p
                className="text-xl sm:text-2xl font-arabic text-primary leading-loose text-center mb-8 tracking-wide select-none"
                dir="rtl"
              >
                بِشَاهِدِ حَالِهِ هُوَ مَنْ يَعْتَصِمُ بِحَبْلِ اللهِ اْلمَتِيْنِ، وَيَتَّبِعُ سنَّةَ الرَّسُوْلِ اْلاَمِيْنِ ﷺ ، وَلاَ يَمِيْلُ يُمْنَةً وَلاَيُسْرَةً فِي كُلِّ وَقْتٍ وَحِيْنٍ ، هَذَا مَعْنَاهُ بِالسِّيْرَةِ وَالْحَقِيْقَةِ لاَ يُبَدَّلُ وَلاَيُغَيَّرُ قَدِيْمًا وَحَدِيْثًا وَاللهُ اَعْلَمُ بِنَفْسِ اْلاَمْرِ وَحَقِيْقَةِ اْلحَالِ
              </p>

              {/* Decorative Divider */}
              <div className="flex items-center justify-center gap-3 mb-8 w-full">
                <div className="h-[1px] bg-[#D4AF37]/30 flex-1 max-w-[80px]" />
                <span className="text-[#D4AF37] text-sm">✦</span>
                <div className="h-[1px] bg-[#D4AF37]/30 flex-1 max-w-[80px]" />
              </div>

              {/* Indonesian Translation */}
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 font-sans italic leading-relaxed mb-8 flex-1">
                "Santri berdasarkan peninjauan tindak langkahnya adalah 'Orang yang berpegang teguh dengan Al-Qur'an dan mengikuti sunnah Rasul ﷺ serta teguh pendirian.' Ini adalah arti dengan bersandar sejarah dan kenyataan yang tidak dapat diganti dan diubah selama-lamanya."
              </p>

              {/* Author */}
              <span className="text-[#D4AF37] font-sans font-bold text-xs tracking-wider uppercase mt-auto">
                KH. Hasani Nawawi Sidogiri
              </span>
            </motion.div>

            {/* Kanan: Trilogi Santri */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="flex flex-col h-full bg-gradient-to-br from-[#0B3B24]/5 to-transparent dark:from-[#0B3B24]/10 p-8 sm:p-10 rounded-3xl border border-[#D4AF37]/20 shadow-sm"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/15 text-secondary font-semibold text-sm mb-8 self-center lg:self-start">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                Trilogi Santri
              </div>

              {/* Subtitle / Intro */}
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-8 text-center lg:text-left leading-relaxed">
                Tiga prinsip utama landasan langkah hidup dan pendidikan santri Pondok Pesantren Tahfizh Qur'an Al-Usymuni Batuan:
              </p>

              {/* Pillars list */}
              <div className="space-y-8 mb-8 flex-1">
                {[
                  { num: "01", title: "Taqwallah", desc: "Senantiasa meningkatkan ketakwaan dan menjaga hubungan dengan Allah SWT." },
                  { num: "02", title: "Berakhlakul Karimah", desc: "Membiasakan etika luhur, budi pekerti mulia, dan penghormatan kepada sesama." },
                  { num: "03", title: "Berilmu Amaliyah & Beramal Ilmiyah", desc: "Mengamalkan setiap ilmu yang didapat dan mendasari amal perbuatan dengan ilmu." }
                ].map((item, index) => (
                  <div key={index} className="flex gap-4 items-start group">
                    <span className="text-2xl sm:text-3xl font-bold text-[#D4AF37]/45 group-hover:text-[#D4AF37] transition-colors leading-none pt-0.5">
                      {item.num}
                    </span>
                    <div className="flex flex-col">
                      <h4 className="text-lg font-bold text-[#0B3B24] dark:text-white group-hover:text-secondary transition-colors leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Author */}
              <span className="text-[#D4AF37] font-sans font-bold text-xs tracking-wider uppercase mt-auto text-center lg:text-left">
                Drs. KH. Abdullah Cholil, M.Hum
              </span>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Sambutan Pengasuh */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl mb-10 lg:mb-0"
            >
              <img
                src="/pengasuh.jpeg"
                alt="Pengasuh Pondok"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8">
                <h3 className="text-2xl font-bold text-white">KH. Miftahul Arifin, Lc.</h3>
                <p className="text-secondary">Pengasuh PTQA BATUAN</p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-6">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Sambutan Pengasuh
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Membangun Peradaban Melalui Pendidikan Qur'ani
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                "Alhamdulillah, segala puji bagi Allah. Pondok Pesantren Tahfizh Qur'an Al-Usymuni hadir sebagai jawaban atas tantangan umat di era modern. Kami berkomitmen untuk tidak hanya mencetak penghafal Al-Qur'an, tetapi juga generasi yang memahami maknanya, mengamalkan isinya, dan berakhlak mulia di tengah masyarakat."
              </p>
              <p className="text-2xl font-arabic text-primary mb-8 text-right leading-loose" dir="rtl">
                خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
              </p>
              <p className="text-sm text-gray-500 italic text-right mb-8">
                "Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya." (HR. Bukhari)
              </p>
              <Link
                href="/profil"
                className="inline-flex items-center gap-2 text-primary font-bold hover:text-primary/80 transition-colors group"
              >
                Baca Selengkapnya
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Program Unggulan */}
      <section className="py-24 bg-white dark:bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">Program Unggulan</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Kurikulum integratif yang menggabungkan pendidikan salafiyah dan modern untuk mencetak santri yang tangguh.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {loading ? (
              <div className="col-span-3 text-center text-gray-500 py-10 font-medium">Memuat program...</div>
            ) : programs.length === 0 ? (
              <div className="col-span-3 text-center text-gray-500 py-10 font-medium">Belum ada program.</div>
            ) : (
              programs.map((program, index) => (
                <motion.div
                  key={program.id || program.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  className="group flex flex-col rounded-3xl overflow-hidden bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xl hover:shadow-2xl transition-all h-full"
                >
                  <div className="relative h-64 overflow-hidden bg-gray-200 dark:bg-gray-800 shrink-0">
                    {program.image_url ? (
                      <img
                        src={getDirectImageUrl(program.image_url)}
                        alt={program.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <BookOpen className="w-12 h-12 opacity-50" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <h3 className="absolute bottom-6 left-6 text-2xl font-bold text-white pr-6">{program.title}</h3>
                  </div>
                  <div className="p-8 flex flex-col flex-1">
                    <p className="text-gray-600 dark:text-gray-400 mb-6 line-clamp-3 leading-relaxed">{program.description}</p>
                    <div className="mt-auto">
                      <Link
                        href="/program"
                        className="inline-flex items-center gap-2 text-primary font-semibold hover:text-secondary transition-colors group/link"
                      >
                        Detail Program
                        <ArrowRight className="h-4 w-4 group-hover/link:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Agenda & Kegiatan Santri */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900/40 border-t border-gray-150 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-xs tracking-wider uppercase mb-4">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Jadwal & Rutinitas</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white font-serif">
                Kegiatan & Rutinitas Santri
              </h2>
              <p className="mt-3 text-base text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed">
                Pola pengasuhan 24 jam terpadu yang membiasakan santri hidup disiplin, istiqomah dalam ziyadah dan muroja'ah hafalan, serta berakhlakul karimah.
              </p>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {(["harian", "mingguan", "bulanan", "tahunan"] as ActivityCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer whitespace-nowrap ${
                    activeCategory === cat
                      ? "bg-[#0B3B24] text-white shadow-md shadow-[#0B3B24]/20"
                      : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 border border-gray-200 dark:border-gray-700"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {activities
              .filter((a) => a.category === activeCategory)
              .slice(0, 4)
              .map((act, idx) => (
                <motion.div
                  key={act.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-sm hover:shadow-xl hover:border-[#D4AF37]/40 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B3B24]/10 text-[#0B3B24] text-xs font-bold font-mono">
                        <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{act.time_info}</span>
                      </span>
                      <span className="text-[11px] font-bold text-[#D4AF37] font-mono">
                        #{String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2 leading-snug group-hover:text-primary transition-colors">
                      {act.title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-3 leading-relaxed mb-4">
                      {act.description}
                    </p>
                  </div>
                  {act.location && (
                    <div className="text-[11px] text-gray-500 flex items-center gap-1 pt-3 border-t border-gray-100 dark:border-gray-800">
                      <span className="font-medium text-gray-400">Lokasi:</span>
                      <span className="text-gray-700 dark:text-gray-300 truncate">{act.location}</span>
                    </div>
                  )}
                </motion.div>
              ))}
          </div>

          {/* Bottom Action */}
          <div className="text-center">
            <Link
              href="/kegiatan"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-white dark:bg-gray-800 border-2 border-[#0B3B24] text-[#0B3B24] dark:text-[#D4AF37] hover:bg-[#0B3B24] hover:text-white font-bold text-sm rounded-full transition-all shadow-sm hover:shadow-lg active:scale-95 group"
            >
              <span>Lihat Seluruh Jadwal Kegiatan & Agenda Santri</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA PPDB */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]" />
        </div>
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Mari Bergabung Bersama Kami
            </h2>
            <p className="text-xl text-gray-200 mb-10">
              Pendaftaran Santri Baru Tahun Ajaran 2026/2027 telah dibuka. Kuota terbatas.
            </p>
            <Link
              href="/ppdb"
              className="inline-block px-10 py-5 rounded-full bg-secondary text-primary font-bold text-xl hover:bg-white hover:text-primary transition-all shadow-xl shadow-secondary/20 transform hover:-translate-y-1"
            >
              Daftar PPDB Online Sekarang
            </Link>
          </motion.div>
        </div>
      </section>
      {/* Identitas Yayasan & Peta Lokasi */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Kartu Identitas Yayasan */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-[#0B3B24] rounded-3xl p-8 sm:p-10 shadow-2xl border border-[#D4AF37]/20 relative overflow-hidden"
            >
              {/* Ornamen latar belakang */}
              <div className="absolute top-0 right-0 opacity-10 transform translate-x-1/4 -translate-y-1/4">
                <ClipboardList className="w-64 h-64 text-[#D4AF37]" />
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-8">
                  <ClipboardList className="w-7 h-7 sm:w-8 sm:h-8 text-[#D4AF37]" />
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#D4AF37] font-serif">
                    Identitas Yayasan
                  </h3>
                </div>

                <div className="space-y-5 text-sm sm:text-base">
                  <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/10 pb-4 gap-2">
                    <span className="text-gray-400 font-medium tracking-wide">Nama Resmi</span>
                    <span className="text-white font-semibold text-left sm:text-right">Pondok Pesantren Tahfizh Qur'an<br className="hidden sm:block" />Al-Usymuni Batuan</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/10 pb-4 gap-2">
                    <span className="text-gray-400 font-medium tracking-wide">Nama Populer</span>
                    <span className="text-white font-semibold text-left sm:text-right">PTQA Batuan</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/10 pb-4 gap-2">
                    <span className="text-gray-400 font-medium tracking-wide">SK Kemenkumham</span>
                    <span className="text-white font-semibold text-left sm:text-right">AHU-0014517.AH.19.10.2021</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/10 pb-4 gap-2">
                    <span className="text-gray-400 font-medium tracking-wide">Tanggal SK</span>
                    <span className="text-white font-semibold text-left sm:text-right">19 Oktober 2021</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/10 pb-4 gap-2">
                    <span className="text-gray-400 font-medium tracking-wide">Kedudukan</span>
                    <span className="text-white font-semibold text-left sm:text-right">Jl. Raya Batuan, Sumenep,<br className="hidden sm:block" />Jawa Timur</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between pb-2 gap-2">
                    <span className="text-gray-400 font-medium tracking-wide">Email</span>
                    <span className="text-white font-semibold text-left sm:text-right">tahfizhquranbatuan@gmail.com</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Peta Lokasi */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-serif">Lokasi Kami</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Kunjungi pondok pesantren kami secara langsung.</p>
                </div>
                <a
                  href="https://maps.app.goo.gl/5VENRQEQD72ZCHQeA"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all"
                >
                  <Navigation className="w-4 h-4" />
                  Dapatkan Rute
                </a>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="rounded-3xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 bg-gray-200 h-[380px] relative"
              >
                <iframe
                  src="https://maps.google.com/maps?q=Ma'had%20Tahfizh%20Bahjatul%20Huffazh%20(Kompleks%20Al-Usymuni%20II)&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Peta Lokasi Pesantren"
                  className="absolute inset-0"
                />
              </motion.div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
