"use client";

import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { MaterialIcon, Button, LegalCard } from "@/components/ui";

const TERMS_CONTENT = [
  {
    title: "Tentang Prototipe",
    icon: "science",
    content:
      "LangkahLegal adalah prototipe akademik untuk demonstrasi mata kuliah. Platform ini bukan layanan hukum komersial, kantor advokat, atau pengganti konsultasi dengan advokat yang berwenang.",
  },
  {
    title: "Penggunaan yang Diizinkan",
    icon: "rule",
    content: (
      <ul className="list-disc pl-5 space-y-1 marker:text-primary">
        <li>Gunakan akun dan data sintetis atau dummy saja.</li>
        <li>Jangan unggah identitas, perkara, percakapan, atau dokumen nyata.</li>
        <li>Jangan memakai platform untuk tindakan melanggar hukum, merugikan orang lain, atau mengganggu keamanan sistem.</li>
        <li>Jaga kerahasiaan akun dan berikan informasi demo yang akurat.</li>
      </ul>
    ),
  },
  {
    title: "Fitur AI",
    icon: "smart_toy",
    content:
      "Jawaban AI hanya memberi informasi hukum umum untuk keperluan demo. Jawaban dapat keliru, tidak lengkap, atau tidak sesuai keadaan terbaru. Periksa kembali sumbernya dan jangan gunakan jawaban AI sebagai dasar keputusan hukum.",
  },
  {
    title: "Profil Konsultan dan Konsultasi",
    icon: "person_search",
    content:
      "Profil konsultan, status verifikasi, jadwal, dan konsultasi dalam prototipe memakai data dummy. Fitur ini tidak membentuk hubungan advokat–klien dan tidak menjamin kerahasiaan profesi sebagaimana hubungan dengan advokat nyata.",
  },
  {
    title: "Pembayaran Demo",
    icon: "payments",
    content:
      "Seluruh alur pembayaran memakai Midtrans sandbox. Tidak ada uang nyata yang diterima dan tidak ada layanan refund produksi. Jangan memasukkan kartu, rekening, atau data keuangan nyata.",
  },
  {
    title: "Hak Kekayaan Intelektual",
    icon: "copyright",
    content:
      "Kode, tampilan, merek, dan materi demo tetap menjadi milik pemegang hak masing-masing. Pengguna bertanggung jawab memastikan materi yang diunggah tidak melanggar hak pihak lain.",
  },
  {
    title: "Keamanan dan Ketersediaan",
    icon: "security",
    content:
      "Tim menerapkan pengamanan dasar sesuai kebutuhan prototipe, tetapi tidak menjamin sistem selalu tersedia atau bebas dari kesalahan dan risiko keamanan. Laporkan masalah melalui kontak yang tersedia agar dapat ditangani.",
  },
  {
    title: "Tanggung Jawab dan Keluhan",
    icon: "gavel",
    content: (
      <span>
        Batas prototipe ini tidak menghapus tanggung jawab yang tetap berlaku menurut hukum. Untuk pertanyaan, keluhan, atau permintaan terkait penggunaan platform, hubungi{" "}
        <a className="text-primary hover:underline" href="mailto:langkahlegal@gmail.com?subject=Keluhan%20LangkahLegal">
          langkahlegal@gmail.com
        </a>.
      </span>
    ),
  },
];

export default function TermsPage() {
  const router = useRouter();
  
  return (
    <div className="relative selection:bg-primary/30 bg-bg min-h-screen transition-colors duration-500 font-primary">
      <Navbar />
      
      <main className="pt-24 pb-16 overflow-x-hidden min-h-[80vh]">
        {/* Premium Hero Section - Compact */}
        <section className="relative pt-4 pb-8 px-6 lg:px-12 flex flex-col items-center text-center">
          <div className="absolute inset-0 bg-gradient-to-b from-primary-light/10 to-transparent -z-10" />
          <h1 className="text-3xl md:text-4xl font-black font-headline text-main mb-2 leading-tight tracking-tight">
            Syarat & Ketentuan
          </h1>
          <p className="text-sm text-muted">
            Pembaruan Terakhir: 30 November 2026
          </p>
        </section>

        {/* Content Section - Designed like Cards - Compact */}
        <section className="px-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {TERMS_CONTENT.map((item, idx) => (
              <LegalCard key={idx} item={item} index={idx + 1} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
