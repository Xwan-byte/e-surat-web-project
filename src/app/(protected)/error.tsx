"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isDbConnection =
    error.message?.includes("Can't reach database server") ||
    error.name === "PrismaClientInitializationError";

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-6 text-center shadow-xs">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[#DFC0C4] bg-[#FAF0F1] text-[#7D212B]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2 className="font-display text-lg font-bold text-[#24201B]">
          {isDbConnection
            ? "Koneksi Database Terputus Sementara"
            : "Terjadi Kesalahan Sistem"}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6B6257]">
          {isDbConnection
            ? "Server belum dapat menjangkau database Supabase (koneksi internet atau pooler sedang sibuk). Silakan coba muat ulang."
            : "Terjadi kendala saat memuat halaman ini. Silakan coba kembali."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#232F3E] px-4 py-2 text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]"
        >
          <RefreshCw className="h-4 w-4" />
          Coba Muat Ulang
        </button>
      </div>
    </div>
  );
}
