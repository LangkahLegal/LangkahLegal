"use client";

import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { MaterialIcon, Button, LegalCard } from "@/components/ui";

const PRIVACY_CONTENT = [
  {
    title: "Cakupan Kebijakan",
    icon: "science",
    content:
      "Kebijakan ini menjelaskan pemrosesan data dalam prototipe akademik LangkahLegal. Prototipe bukan layanan hukum untuk masyarakat umum. Gunakan hanya data sintetis atau dummy; jangan masukkan data pribadi, perkara, percakapan, atau dokumen nyata.",
  },
  {
    title: "Data yang Diproses",
    icon: "dataset",
    content:
      "Untuk menjalankan demo, sistem dapat memproses nama dan email akun, foto profil, peran pengguna, isi chat AI, data konsultasi, dokumen unggahan, aktivitas teknis, serta data transaksi sandbox. Data yang diisi pengguna diproses sesuai fitur yang dipilih.",
  },
  {
    title: "Tujuan dan Dasar Pemrosesan",
    icon: "fact_check",
    content:
      "Data demo dipakai untuk membuat akun, menjalankan fitur, menjaga keamanan, menguji aplikasi, dan menangani permintaan pengguna. Pemrosesan dibatasi sesuai tujuan demo dan dapat didasarkan pada persetujuan, pelaksanaan fitur yang diminta, kewajiban hukum, atau kepentingan sah yang dinilai sesuai konteks.",
  },
  {
    title: "Pihak yang Membantu Pemrosesan",
    icon: "cloud",
    content:
      "Prototipe menggunakan Supabase untuk akun dan penyimpanan, Google Gemini serta Voyage AI untuk fitur AI, Midtrans sandbox untuk simulasi pembayaran, Brevo untuk email, dan penyedia deployment. Data demo dapat diproses pada infrastruktur di luar Indonesia; karena itu data nyata tidak boleh dimasukkan.",
  },
  {
    title: "AI dan Kerahasiaan",
    icon: "smart_toy",
    content:
      "Pesan ke fitur AI diproses oleh server dan penyedia AI, sehingga bukan komunikasi terenkripsi ujung-ke-ujung dan bukan komunikasi advokat–klien. Sistem mencoba menyamarkan sebagian informasi pribadi sebelum pemrosesan AI, tetapi penyamaran otomatis tidak selalu sempurna. Jawaban AI bukan nasihat hukum.",
  },
  {
    title: "Keamanan dan Insiden",
    icon: "lock_person",
    content:
      "Akses dan penyimpanan dilindungi dengan kontrol teknis yang tersedia untuk prototipe. Tidak ada sistem yang sepenuhnya bebas risiko. Jika terjadi insiden pelindungan data, tim akan mencatat, menangani, dan memberikan pemberitahuan sesuai kewajiban yang berlaku.",
  },
  {
    title: "Penyimpanan dan Penghapusan",
    icon: "delete_sweep",
    content:
      "Database, file, dan log demo direncanakan dihapus paling lambat 30 hari setelah nilai final atau lebih cepat saat tidak diperlukan. Proses ini masih dilakukan secara operasional oleh tim, bukan otomatis. Data tertentu dapat disimpan lebih lama jika diwajibkan hukum atau diperlukan untuk menyelesaikan masalah yang sah.",
  },
  {
    title: "Hak Pengguna",
    icon: "admin_panel_settings",
    content:
      "Sesuai ketentuan yang berlaku, pengguna dapat meminta informasi dan akses, memperbaiki data, menarik persetujuan, membatasi atau mengakhiri pemrosesan, serta meminta penghapusan. Beberapa hak dapat dibatasi jika ada kewajiban hukum atau data pihak lain yang harus dilindungi. Koreksi profil serta penghapusan chat atau dokumen tertentu tersedia di aplikasi.",
  },
  {
    title: "Permintaan dan Keluhan",
    icon: "contact_support",
    content: (
      <span>
        Permintaan privasi dan keluhan ditangani manual. Kirim jenis permintaan serta email akun ke{" "}
        <a className="text-primary hover:underline" href="mailto:langkahlegal@gmail.com?subject=Permintaan%20Privasi%20LangkahLegal">
          langkahlegal@gmail.com
        </a>. Tim dapat meminta verifikasi secukupnya untuk mencegah akses oleh pihak yang tidak berhak.
      </span>
    ),
  },
];

export default function PrivacyPage() {
  const router = useRouter();

  return (
    <div className="relative selection:bg-primary/30 bg-bg min-h-screen transition-colors duration-500 font-primary">
      <Navbar />

      <main className="pt-24 pb-16 overflow-x-hidden min-h-[80vh]">
        {/* Premium Hero Section - Compact */}
        <section className="relative pt-4 pb-8 px-6 lg:px-12 flex flex-col items-center text-center">
          <div className="absolute inset-0 bg-gradient-to-b from-primary-light/10 to-transparent -z-10" />
          <h1 className="text-3xl md:text-4xl font-black font-headline text-main mb-2 leading-tight tracking-tight">
            Kebijakan Privasi
          </h1>
          <p className="text-sm text-muted">
            Pembaruan Terakhir: 30 November 2026
          </p>
        </section>

        {/* Content Section - Designed like Cards - Compact */}
        <section className="px-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {PRIVACY_CONTENT.map((item, idx) => (
              <LegalCard key={idx} item={item} index={idx + 1} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
