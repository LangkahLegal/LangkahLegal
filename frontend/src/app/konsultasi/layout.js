import AuthGuard from "@/components/auth/AuthGuard";

export default function KonsultasiLayout({ children }) {
  return <AuthGuard>{children}</AuthGuard>;
}
