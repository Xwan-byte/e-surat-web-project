"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FileText,
  UserPlus,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";

export default function RegisterPage() {
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [registered, setRegistered] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Pendaftaran gagal.");
        toast({
          title: "Pendaftaran gagal",
          description: data.error || "Periksa kembali data pendaftaran Anda.",
          type: "error",
        });
        return;
      }

      setRegistered(true);
      toast({
        title: "Pendaftaran terkirim",
        description: "Akun Anda menunggu aktivasi oleh Admin.",
        type: "success",
      });
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server.");
      toast({
        title: "Terjadi kesalahan",
        description: "Gagal menghubungi server pendaftaran.",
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
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-[#9A7B3E]/40 bg-[#232F3E] text-[#D8BE83] shadow-xs">
            <FileText className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#24201B]">
            E-Surat HIMAKOM
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#6B6257]">
            Pendaftaran Akun Pengurus Organisasi
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] shadow-xs">
          <div className="h-[3px] w-full bg-[#232F3E]" />
          <div className="p-7">
            {registered ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#B9D1C0] bg-[#F4F9F5] text-[#2E6240]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="font-display text-lg font-bold text-[#24201B]">
                  Pendaftaran Berhasil
                </h2>
                <p className="text-sm leading-relaxed text-[#574F46]">
                  Akun dengan email <strong>{email}</strong> telah terdaftar
                  sebagai <strong>Pengurus (User Biasa)</strong> dan saat ini
                  menunggu persetujuan serta aktivasi dari <strong>Admin</strong>.
                </p>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#232F3E] px-4 py-2.5 text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Halaman Login
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-5 flex items-center gap-3 border-b border-[#EAE3D6] pb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] text-[#232F3E]">
                    <UserPlus className="h-4 w-4 text-[#7A6030]" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#24201B]">
                      Daftar Akun Baru
                    </h2>
                    <p className="text-xs text-[#6B6257]">
                      Akun baru memerlukan aktivasi Admin sebelum digunakan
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
                      htmlFor="name"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#574F46]"
                    >
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
                      <input
                        id="name"
                        type="text"
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] py-2.5 pr-4 pl-10 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#574F46]"
                    >
                      Email Pengurus
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
                      <input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] py-2.5 pr-4 pl-10 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="password"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#574F46]"
                    >
                      Password (Min. 8 Karakter)
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] py-2.5 pr-10 pl-10 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#8C8275] transition-colors hover:text-[#24201B]"
                        aria-label={
                          showPassword
                            ? "Sembunyikan password"
                            : "Tampilkan password"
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

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#574F46]"
                    >
                      Konfirmasi Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
                      <input
                        id="confirmPassword"
                        type={showConfirm ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] py-2.5 pr-10 pl-10 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#8C8275] transition-colors hover:text-[#24201B]"
                        aria-label={
                          showConfirm
                            ? "Sembunyikan konfirmasi password"
                            : "Tampilkan konfirmasi password"
                        }
                      >
                        {showConfirm ? (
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
                        Mendaftarkan...
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        Daftarkan Akun
                      </>
                    )}
                  </motion.button>
                </form>

                <div className="mt-5 border-t border-[#EAE3D6] pt-4 text-center text-xs text-[#6B6257]">
                  Sudah memiliki akun aktif?{" "}
                  <Link
                    href="/login"
                    className="font-semibold text-[#5C1D24] hover:underline"
                  >
                    Masuk di sini
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
