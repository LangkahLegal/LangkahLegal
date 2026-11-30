"use client";

import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { MaterialIcon, Button, LegalCard } from "@/components/ui";

const COMPLIANCE_CONTENT = [
  {
    title: "Status dan Batas Penilaian",
    icon: "science",
    content:
      "LangkahLegal adalah prototipe akademik terbatas, bukan layanan publik atau komersial. Halaman ini menjelaskan acuan desain, bukan sertifikat atau pernyataan bahwa seluruh kewajiban hukum sudah dipenuhi.",
  },
  {
    title: "Pelindungan Data Pribadi",
    icon: "policy",
    content:
      "Desain mengacu pada prinsip UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi: tujuan yang jelas, data secukupnya, transparansi, keamanan, retensi terbatas, dan penghormatan hak pengguna. Karena demo hanya boleh memakai data sintetis, proses hak dan penghapusan data lain masih ditangani manual.",
  },
  {
    title: "Sistem dan Transaksi Elektronik",
    icon: "dns",
    content:
      "UU ITE dan PP No. 71 Tahun 2019 menjadi acuan untuk informasi layanan yang jelas serta sistem yang andal, aman, dan dapat dipertanggungjawabkan. Status dan kewajiban pendaftaran PSE belum ditetapkan karena prototipe belum dioperasikan sebagai layanan publik.",
  },
  {
    title: "Penggunaan AI yang Bertanggung Jawab",
    icon: "smart_toy",
    content:
      "Fitur AI mengikuti arah etika SE Menkominfo No. 9 Tahun 2023, terutama transparansi, keamanan, pelindungan data, dan akuntabilitas. AI hanya mendukung pencarian informasi umum; AI bukan advokat, tidak mengambil keputusan hukum, dan hasilnya tetap perlu diperiksa manusia.",
  },
  {
    title: "Profesi Advokat",
    icon: "gavel",
    content:
      "UU No. 18 Tahun 2003 tentang Advokat menjadi acuan saat layanan melibatkan advokat nyata. Pada demo, profil konsultan dan status verifikasi adalah data dummy. Interaksi demo tidak membentuk hubungan advokat–klien dan tidak boleh dianggap sebagai jasa hukum profesional.",
  },
  {
    title: "Informasi untuk Pengguna",
    icon: "consumer_affairs",
    content:
      "Prinsip UU No. 8 Tahun 1999 tentang Perlindungan Konsumen digunakan untuk menjaga informasi tetap benar, jelas, tidak menyesatkan, dan mudah dipahami. Batas layanan dijelaskan tanpa menghapus tanggung jawab yang tetap berlaku menurut hukum.",
  },
  {
    title: "Pembayaran dan Pengujian",
    icon: "payments",
    content:
      "Pembayaran hanya disimulasikan melalui Midtrans sandbox; tidak ada uang nyata atau refund produksi. Pengujian dilakukan dalam lingkup proyek. Audit independen, pentest produksi, sertifikasi, dan penilaian kepatuhan menyeluruh belum dilakukan.",
  },
  {
    title: "Referensi yang Belum Diverifikasi",
    icon: "warning",
    content:
      "Salinan yang berjudul PP No. 33 Tahun 2026 masih berstatus BELUM TERVERIFIKASI. Dokumen tersebut tidak dipakai sebagai dasar kewajiban aktif atau klaim kepatuhan LangkahLegal.",
  },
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
            Kepatuhan Regulasi
          </h1>
          <p className="text-sm text-muted">
            Pembaruan Terakhir: 30 November 2026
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
