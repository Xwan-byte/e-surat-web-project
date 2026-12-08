"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  Lock,
  User,
  Loader2,
  Shield,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";
import { AppLogo } from "@/components/ui/app-logo";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [appLogoDataUrl, setAppLogoDataUrl] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/branding")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.appLogoDataUrl) setAppLogoDataUrl(data.appLogoDataUrl);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error || "Login gagal. Periksa username dan password Anda."
        );
        toast({
          title: "Gagal masuk",
          description: data.error || "Username atau password tidak sesuai.",
          type: "error",
        });
        return;
      }

      toast({
        title: "Login berhasil",
        description: `Selamat datang kembali, ${data.user?.name || "Pengurus"}.`,
        type: "success",
      });

      const redirectTo = searchParams.get("redirect") || "/dashboard";
      router.push(redirectTo.startsWith("/") ? redirectTo : "/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server.");
      toast({
        title: "Terjadi kesalahan",
        description: "Gagal menghubungi server autentikasi.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F5F1E8] px-4 py-12 text-[#24201B] sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-md"
      >
        <div className="mb-7 text-center">
          <AppLogo logoDataUrl={appLogoDataUrl} size="lg" />
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#24201B]">
            E-Surat HIMAKOM
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#6B6257]">
            Himpunan Mahasiswa Rekayasa Sistem Komputer
            <br />
            Universitas AKPRIND Indonesia
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] shadow-xs">
          <div className="h-[3px] w-full bg-[#232F3E]" />
          <div className="p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-[#EAE3D6] pb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] text-[#232F3E]">
                <Shield className="h-4 w-4 text-[#7A6030]" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#24201B]">
                  Login Pengurus & Panitia
                </h2>
                <p className="text-xs text-[#6B6257]">
                  Masuk sebagai Sekretaris Umum atau Sekretaris Panitia
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-lg border border-[#DFC0C4] bg-[#FCF4F5] px-3.5 py-2.5 text-xs font-medium text-[#7D212B]">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#574F46]"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
                  <input
                    id="username"
                    type="text"
                    required
                    autoComplete="username"
                    placeholder="Masukkan username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] py-2.5 pr-4 pl-10 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#574F46]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] py-2.5 pr-10 pl-10 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#8C8275] transition-colors hover:text-[#24201B]"
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Tampilkan password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#232F3E] px-4 py-2.5 text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memverifikasi...
                  </>
                ) : (
                  <>
                    Masuk ke Sistem
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-5 border-t border-[#EAE3D6] pt-4 text-center text-xs text-[#6B6257]">
              Sekretaris Panitia belum punya akun?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#5C1D24] hover:underline"
              >
                Daftar akun panitia
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#6B6257]">
          Sistem internal kesekretariatan HIMAKOM Universitas AKPRIND Indonesia.
        </p>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F1E8] text-[#24201B]">
          <Loader2 className="h-6 w-6 animate-spin text-[#232F3E]" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
