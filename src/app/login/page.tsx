"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileText, Lock, Mail, Loader2, Shield, ArrowRight } from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Login gagal. Periksa email dan password Anda.");
        toast({
          title: "Gagal masuk",
          description: data.error || "Email atau password tidak sesuai.",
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
    <div className="flex min-h-screen flex-col justify-center bg-linear-to-br from-slate-950 via-slate-900 to-blue-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 ring-1 ring-blue-400/30">
            <FileText className="h-7 w-7 text-sky-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            E-Surat HIMAKOM
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Himpunan Mahasiswa Rekayasa Sistem Komputer
            <br />
            Universitas AKPRIND Indonesia
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white p-7 shadow-2xl">
          <div className="mb-6 flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Shield className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Login Pengurus & Admin
              </h2>
              <p className="text-xs text-slate-500">
                Akses generator surat resmi & arsip organisasi
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Email Pengurus
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@himakom.akprind.ac.id"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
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
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Sistem internal kesekretariatan HIMAKOM Universitas AKPRIND Indonesia.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
          <Loader2 className="h-6 w-6 animate-spin text-sky-400" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
