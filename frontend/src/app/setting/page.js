"use client";

import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import { clearAuthSession } from "@/lib/authStorage";

// Import Layout Components
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";

// Import Local Components & Hooks
import ProfileCard from "@/components/setting/ProfileCard";
import SettingsGroup from "@/components/setting/SettingsGroup";
import { useTheme } from "@/providers/ThemeProvider";
import { useConfirm } from "@/providers/FeedbackProvider";

export default function SettingPage() {
  const router = useRouter();
  const askConfirm = useConfirm();
  const queryClient = useQueryClient();

  // Ambil state tema dari Provider
  const { theme, setTheme } = useTheme();

  // --- 1. Fetch User Profile ---
  const { data: user, isLoading } = useQuery({
    queryKey: ["userProfile"],
    queryFn: userService.getFullProfile,
    select: (data) => ({
      name: data?.nama || data?.nama_lengkap || "User",
      email: data?.email || "",
      foto_profil: data?.foto_profil || data?.avatar || "",
      role: data?.role || "client",
      status_verifikasi: data?.status_verifikasi,
    }),
  });

const logoutMutation = useMutation({
  mutationFn: authService.logout,
  onSuccess: () => {
    queryClient.clear();
    clearAuthSession();
    window.location.href = "/auth/login";
  },
  onError: (err) => {
    console.error("Gagal logout:", err);
    clearAuthSession();
    window.location.href = "/auth/login";
  },
});

  const userRole = user?.role || "client";

  // --- 3. Logic Toggle Tema ---
  const toggleTheme = () => {
    const nextTheme =
      theme === "theme-white-modern" ? "dark-tech" : "theme-white-modern";
    setTheme(nextTheme);
  };

  const handleContainerClick = (e) => {
    if (e.target === e.currentTarget) {
      toggleTheme();
    }
  };

  // --- 4. Konfigurasi Item Pengaturan ---
  const ACCOUNT_SETTINGS = [
    {
      id: "profile",
      icon: "person",
      label: "Profil Saya",
      description: "Kelola data pribadi Anda",
      path: "/setting/profile",
      tone: "primary",
    },
    {
      id: "theme",
      icon: "contrast",
      label: "Tema Aplikasi",
      description:
        theme === "theme-white-modern"
          ? "Mode Terang (Aktif)"
          : "Mode Gelap (Aktif)",
      onClick: toggleTheme,
      tone: "secondary",
    },
    {
      id: "security",
      icon: "lock",
      label: "Keamanan & Sandi",
      description: "Perbarui sandi anda",
      path: "/setting/security",
      tone: "success",
    },
  ];

  const INFO_SETTINGS = [
    {
      id: "privacy",
      icon: "policy",
      label: "Privasi & Data Saya",
      description: "Lihat penggunaan data dan kanal permintaan",
      path: "/privacy",
      tone: "primary",
    },
    {
      id: "about",
      icon: "info",
      label: "Tentang LangkahLegal",
      description: "Versi 2.4.0 (Stable)",
      path: "/setting/about",
      tone: "accent",
    },
    {
      id: "logout",
      icon: "logout",
      label: "Keluar",
      description: "Hapus sesi dari perangkat ini",
      variant: "danger",
      onClick: async () => {
        const yakin = await askConfirm({
          title: "Keluar dari akun?",
          message: "Apakah Anda yakin ingin keluar?",
          confirmLabel: "Ya, keluar",
          danger: true,
        });
        if (yakin) logoutMutation.mutate();
      },
    },
  ];

  return (
    <AppShell
      role={userRole}
      onShellClick={handleContainerClick}
      className="overflow-hidden cursor-default"
      contentClassName="w-full"
      pointerPassThrough
    >
          <PageHeader
            title="Pengaturan"
            onSettingsClick={() => router.push("/setting")}
          />

          <main className="flex-1 overflow-y-auto px-6 py-5 lg:px-8 lg:py-6 pb-28 lg:pb-10 scroll-smooth w-full">
            <div className="max-w-3xl mx-auto w-full space-y-6 animate-fade-in">
              {/* --- Profile Section --- */}
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                  <p className="text-[10px] font-bold tracking-widest text-muted uppercase animate-pulse">
                    Loading Profile...
                  </p>
                </div>
              ) : user ? (
                <ProfileCard user={user} />
              ) : (
                <div className="text-center py-10 text-muted italic text-sm">
                  Profil tidak ditemukan.
                </div>
              )}

              {/* --- Settings Groups --- */}
              <SettingsGroup
                title="Akun & Preferensi"
                items={ACCOUNT_SETTINGS}
              />

              <div
                className={
                  logoutMutation.isPending
                    ? "opacity-50 pointer-events-none"
                    : ""
                }
              >
                <SettingsGroup title="Informasi" items={INFO_SETTINGS} />
              </div>
            </div>
          </main>
    </AppShell>
  );
}
