"use client";

import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { MaterialIcon, Button, LegalCard } from "@/components/ui";

const PRIVACY_CONTENT = [
  {
    title: "Ruang Lingkup Prototipe",
    icon: "science",
    content: "LangkahLegal adalah prototipe akademik untuk mata kuliah, bukan layanan hukum. Gunakan hanya data sintetis; jangan masukkan identitas, perkara, percakapan, atau dokumen nyata."
  },
  {
    title: "Data dan Tujuan",
    icon: "dataset",
    content: "Prototipe dapat memproses profil akun, isi chat AI, data konsultasi, dokumen unggahan, data teknis, dan transaksi sandbox untuk mendemonstrasikan fitur aplikasi."
  },
  {
    title: "Penyedia Layanan",
    icon: "cloud",
    content: "Data demo dapat diproses oleh Supabase, Google Gemini, Voyage AI, Midtrans sandbox, Brevo, dan penyedia deployment. Layanan cloud tersebut dapat memproses data di luar Indonesia."
  },
  {
    title: "Keamanan dan AI",
    icon: "lock_person",
    content: "Akses aplikasi dan penyimpanan dibatasi dengan kontrol teknis yang tersedia. Komunikasi tidak menggunakan enkripsi ujung-ke-ujung karena server dan penyedia AI perlu memproses isi. Keluaran AI wajib diverifikasi dan bukan nasihat hukum."
  },
  {
    title: "Retensi Demo",
    icon: "delete_sweep",
    content: "Database, storage, dan log demo direncanakan dihapus paling lambat 30 hari setelah nilai final atau segera saat tidak lagi diperlukan. Penghapusan ini merupakan tindakan operasional tim, bukan fitur otomatis."
  },
  {
    title: "Hak dan Kontak",
    icon: "admin_panel_settings",
    content: (
      <span>
        Koreksi profil serta penghapusan chat atau dokumen tertentu tersedia di aplikasi. Untuk meminta akses, koreksi, pembatasan, atau penghapusan data demo lain, hubungi{" "}
        <a className="text-primary hover:underline" href="mailto:halo@langkahlegal.id?subject=Permintaan%20Privasi%20LangkahLegal">
          halo@langkahlegal.id
        </a>. Permintaan ditangani manual sesuai cakupan prototipe dan kewajiban penyimpanan yang berlaku.
      </span>
    )
  }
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
