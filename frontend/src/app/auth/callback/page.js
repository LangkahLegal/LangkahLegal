"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";

// Import Komponen Modular
import CallbackBackground from "@/components/auth/callback/CallbackBackground";
import CallbackLoading from "@/components/auth/callback/CallbackLoading";
import CallbackError from "@/components/auth/callback/CallbackError";

export default function AuthCallbackPage() {
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const finalizeLogin = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const errorParam = urlParams.get("error_description") || urlParams.get("error");

        if (errorParam) {
          setError(decodeURIComponent(errorParam));
          return;
        }

        const code = urlParams.get("code");

        if (!code) {
          router.replace("/auth/login");
          return;
        }

        const session = await authService.exchangeCode(code);

        if (!session) {
          router.replace("/auth/login");
          return;
        }

        const pending = sessionStorage.getItem("pending_auth");
        const pendingAuth = pending ? JSON.parse(pending) : null;
        sessionStorage.removeItem("pending_auth");

        const nextPath = urlParams.get("next");
        const isInternalPath =
          nextPath?.startsWith("/") && !nextPath.startsWith("//") && !nextPath.startsWith("/\\");
        if (isInternalPath) {
          router.replace(nextPath);
          return;
        }

        let profile = await authService.getProfile();
        let role = profile?.role;

        if (!role) {
          role = pendingAuth?.flow === "oauth_signup" && pendingAuth?.role
            ? pendingAuth.role
            : "client";
          profile = await authService.updateRole(role);
          role = profile?.role || role;
        }

        if (role === "admin") {
          router.replace("/dashboard/admin");
        } else if (role === "konsultan") {
          router.replace("/dashboard/consultant");
        } else {
          router.replace("/dashboard/client");
        }
      } catch (err) {
        setError(err?.message || "Gagal memproses login.");
      }
    };

    finalizeLogin();
  }, [router]);

  return (
    <div className="relative h-[100dvh] w-full flex flex-col items-center justify-center bg-bg px-6 overflow-hidden">
      <CallbackBackground />

      <main className="relative z-10 w-full max-w-[400px] text-center">
        {error ? (
          <CallbackError
            error={error}
            onRetry={() => router.replace("/auth/login")}
          />
        ) : (
          <CallbackLoading />
        )}
      </main>
    </div>
  );
}
