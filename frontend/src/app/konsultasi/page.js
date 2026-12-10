"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import ConsultationCard from "@/components/dashboard/ConsultationCard";
import { EmptyState } from "@/components/ui";
import { consultationService } from "@/services/consultation.service";

const GRID = "grid grid-cols-1 lg:grid-cols-2 gap-4";

export default function KonsultasiPage() {
  const router = useRouter();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["myConsultations"],
    queryFn: consultationService.getConsultations,
  });

  const renderContent = () => {
    if (isPending) {
      return (
        <div
          className="flex flex-col items-center justify-center py-20 gap-5"
          role="status"
          data-testid="konsultasi-loading"
        >
          <div className="w-13 h-13 border-[4px] border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-muted text-[10px] font-bold tracking-widest uppercase animate-pulse">
            Memuat Konsultasi...
          </p>
        </div>
      );
    }

    // Request selesai
    if (!data) {
      return (
        <EmptyState
          className="py-16"
          icon="error"
          title="Gagal Memuat Konsultasi"
          description="Periksa koneksi Anda lalu coba lagi."
          actionLabel="Coba Lagi"
          actionIcon="refresh"
          onAction={() => refetch()}
          testId="konsultasi-error"
        />
      );
    }

    if (data.length === 0) {
      return (
        <EmptyState
          className="py-16"
          icon="history"
          title="Belum Ada Riwayat Konsultasi"
          description="Kamu belum memiliki riwayat sesi konsultasi. Temukan konsultan hukum profesional untuk mulai berkonsultasi."
          actionLabel="Cari Konsultan"
          actionIcon="search"
          onAction={() => router.push("/explore")}
          testId="konsultasi-empty"
        />
      );
    }

    return (
      <div className={GRID} data-testid="konsultasi-list">
        {[...data]
          .sort((a, b) => b.id_pengajuan - a.id_pengajuan)
          .map((item) => (
            <ConsultationCard key={item.id_pengajuan} data={item} role="client" />
          ))}
      </div>
    );
  };

  return (
    <AppShell role="client" testId="konsultasi-page">
      <PageHeader title="Konsultasi Saya" />
      <main className="w-full max-w-6xl mx-auto px-6 py-5 lg:px-8 lg:py-6 pb-28 lg:pb-10 space-y-5">
        {renderContent()}
      </main>
    </AppShell>
  );
}
