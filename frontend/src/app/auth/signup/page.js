"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { getAppOrigin } from "@/lib/appOrigin";

// Import Komponen Signup
import SignupHeader from "@/components/auth/signup/SignupHeader";
import SignupForm from "@/components/auth/signup/SignupForm";
import SocialSignup from "@/components/auth/signup/SocialSignup";
import SignupFooter from "@/components/auth/signup/SignupFooter";
import AuthBrand from "@/components/auth/AuthBrand";
import { MIN_PASSWORD_LENGTH } from "@/lib/passwordRules";

export default function SignupPage() {
  const [selectedRole, setSelectedRole] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  useEffect(() => {
    const pendingRole = sessionStorage.getItem("pending_role");
    if (!pendingRole) {
      router.replace("/auth/role");
      return;
    }
    setSelectedRole(pendingRole);
  }, [router]);

  const isConsultant = selectedRole === "konsultan";

  const headerContent = {
    title: isConsultant ? "Daftar sebagai Konsultan" : "Daftar sebagai Client",
    subtitle: isConsultant
      ? "Bergabunglah dengan jaringan pakar hukum kami dan mulai berikan konsultasi profesional."
      : "Daftar sekarang dan cari konsultan hukum terbaik untuk kebutuhan Anda.",
  };

  const handleSignup = async (formData) => {
    if ((formData.password || "").length < MIN_PASSWORD_LENGTH) {
      setErrorMsg(`Password minimal ${MIN_PASSWORD_LENGTH} karakter.`);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg("Password dan konfirmasi password tidak cocok.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      await authService.signUpWithPassword({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        role: selectedRole,
      });

      sessionStorage.setItem(
        "pending_auth",
        JSON.stringify({
          email: formData.email,
          role: selectedRole,
          flow: "signup",
        }),
      );
      sessionStorage.removeItem("pending_role");

      router.push("/auth/verify");
    } catch (err) {
      setErrorMsg(err?.message || "Gagal mendaftar. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      if (selectedRole) {
        sessionStorage.setItem(
          "pending_auth",
          JSON.stringify({
            role: selectedRole,
            flow: "oauth_signup",
          }),
        );
      }
      await authService.signInWithGoogle({
        redirectTo: `${getAppOrigin()}/auth/callback`,
      });
    } catch (err) {
      setErrorMsg(err?.message || "Gagal login dengan Google.");
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center px-6 py-12 md:pt-24 bg-bg text-main overflow-x-hidden transition-colors duration-500">
      <AuthBrand />
      <main className="relative z-10 w-full max-w-[400px] mx-auto">
        <SignupHeader
          title={headerContent.title}
          subtitle={headerContent.subtitle}
        />

        <section className="mt-8">
          <SignupForm
            onSubmit={handleSignup}
            isLoading={isLoading}
            errorMsg={errorMsg}
          />

          <SocialSignup onGoogleSignup={handleGoogleSignup} />
        </section>

        <SignupFooter />
      </main>
    </div>
  );
}
