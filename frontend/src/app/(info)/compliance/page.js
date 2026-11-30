"use client";

import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { MaterialIcon, Button, LegalCard } from "@/components/ui";

const COMPLIANCE_CONTENT = [
  {
    title: "Status Prototipe",
    icon: "science",
    content: "LangkahLegal merupakan prototipe akademik terbatas, bukan layanan publik atau komersial dan bukan penyedia nasihat hukum."
  },
  {
    title: "Perlindungan Data",
    icon: "policy",
    content: "Desain prototipe mempertimbangkan prinsip pelindungan data dan keamanan dasar. Penilaian ini tidak menyatakan kepatuhan hukum atau keamanan secara menyeluruh."
  },
  {
    title: "Profil Konsultan",
    icon: "verified",
    content: "Profil konsultan pada demo merupakan data dummy. Status profesi dan izin praktik nyata tidak diverifikasi untuk penggunaan layanan profesional."
  },
  {
    title: "Pembayaran",
    icon: "money_off",
    content: "Alur pembayaran hanya menggunakan Midtrans sandbox. Prototipe tidak menerima uang nyata dan belum menyediakan proses refund produksi."
  },
  {
    title: "Batas Pengujian",
    icon: "fact_check",
    content: "Kontrol source code diuji dalam lingkup proyek. Audit independen, pentest produksi, dan sertifikasi tidak dilakukan untuk demo mata kuliah."
  }
];

export default function CompliancePage() {
  const router = useRouter();

  return (
    <div className="relative selection:bg-primary/30 bg-bg min-h-screen transition-colors duration-500 font-primary">
      <Navbar />
      
      <main className="pt-24 pb-16 overflow-x-hidden min-h-[80vh]">
        {/* Premium Hero Section - Compact */}
        <section className="relative pt-4 pb-8 px-6 lg:px-12 flex flex-col items-center text-center">
          <div className="absolute inset-0 bg-gradient-to-b from-primary-light/10 to-transparent -z-10" />
          <h1 className="text-3xl md:text-4xl font-black font-headline text-main mb-2 leading-tight tracking-tight">
            Kepatuhan Hukum
          </h1>
          <p className="text-sm text-muted">
            Pembaruan Terakhir: 25 Mei 2026
          </p>
        </section>

        {/* Content Section - Designed like Cards - Compact */}
        <section className="px-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {COMPLIANCE_CONTENT.map((item, idx) => (
              <LegalCard key={idx} item={item} index={idx + 1} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
