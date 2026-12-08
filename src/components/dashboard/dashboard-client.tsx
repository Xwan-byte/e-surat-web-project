"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FileText,
  FilePlus2,
  Building2,
  Package,
  MailOpen,
  ClipboardCheck,
  Wallet,
  ArrowRight,
  History,
  Settings,
  Users,
  FileSpreadsheet,
  Loader2,
  Search,
} from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";
import {
  FadeIn,
  MotionCard,
  StaggerContainer,
} from "@/components/ui/motion-primitives";
import {
  LETTER_CATEGORY_LIST,
  LETTER_CATEGORY_REGISTRY,
} from "@/lib/letters/categories";
import { formatIndonesianScheduleDate } from "@/lib/letters/format";
import { downloadLettersExcel } from "@/lib/letters/excel-export";
import type { LetterCategoryId, LetterRecord } from "@/lib/letters/types";

const CATEGORY_ICONS: Record<LetterCategoryId, React.ElementType> = {
  izin_kegiatan: ClipboardCheck,
  peminjaman_ruangan: Building2,
  peminjaman_barang: Package,
  undangan: MailOpen,
  pencairan_dana: Wallet,
};

interface DashboardClientProps {
  isAdmin: boolean;
  userName: string;
  committeeName?: string | null;
  initialLetters: LetterRecord[];
}

export function DashboardClient({
  isAdmin,
  userName,
  committeeName,
  initialLetters,
}: DashboardClientProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [exportingExcel, setExportingExcel] = useState(false);

  const visibleLetters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialLetters.filter((item) => {
      if (!q) return true;
      return (
        item.letterNumber.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.activityName.toLowerCase().includes(q)
      );
    });
  }, [initialLetters, searchQuery]);

  const countMap = useMemo(() => {
    const counts: Record<LetterCategoryId, number> = {
      izin_kegiatan: 0,
      peminjaman_ruangan: 0,
      peminjaman_barang: 0,
      undangan: 0,
      pencairan_dana: 0,
    };
    for (const item of initialLetters) {
      if (item.category in counts) {
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [initialLetters]);

  async function handleExportExcel() {
    if (visibleLetters.length === 0) {
      toast({
        title: "Tidak ada data",
        description: "Belum ada surat yang dapat diexport ke Excel.",
        type: "info",
      });
      return;
    }
    setExportingExcel(true);
    try {
      await downloadLettersExcel(
        visibleLetters,
        isAdmin ? "Riwayat_Surat_HIMAKOM" : "Riwayat_Surat_Panitia"
      );
      toast({
        title: "Excel berhasil diunduh",
        description: `${visibleLetters.length} baris riwayat surat telah diekspor (.xlsx).`,
        type: "success",
      });
    } catch {
      toast({
        title: "Gagal export Excel",
        description: "Terjadi kesalahan saat membuat file Excel.",
        type: "error",
      });
    } finally {
      setExportingExcel(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Classic Editorial Header Panel */}
      <FadeIn>
        <section className="overflow-hidden rounded-xl border border-[#232F3E] bg-[#232F3E] text-[#FCFBF8] shadow-xs">
          <div className="h-[3px] w-full bg-[#9A7B3E]" />
          <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded border border-[#9A7B3E]/50 bg-[#1B2430] px-2.5 py-1 text-xs font-medium text-[#E4CFA0]">
                <FileText className="h-3.5 w-3.5" />
                {isAdmin
                  ? "Dashboard Admin 1 — Sekretaris Umum HIMAKOM"
                  : `Dashboard Admin 2 — Sekretaris Panitia${
                      committeeName ? ` (${committeeName})` : ""
                    }`}
              </span>
              <h1 className="font-display mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                {isAdmin
                  ? "Dashboard Sekretaris Umum"
                  : "Dashboard Sekretaris Panitia"}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#D7CFC3]">
                {isAdmin
                  ? `Selamat datang, ${userName}. Kelola surat resmi yang keluar dari HIMAKOM langsung serta kontrol akun Sekretaris Panitia.`
                  : `Selamat datang, ${userName}. Buat dan kelola surat kepanitiaan Anda, sesuaikan Kop Surat & header sebelum TTD, serta unduh PDF, DOCX, atau Excel.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.14 }}
              >
                <Link
                  href="/buat-surat"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D8BE83] px-4 py-2.5 text-sm font-semibold text-[#1E1A14] transition-colors hover:bg-[#C9AE70]"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Buat Surat Baru
                </Link>
              </motion.div>
              {isAdmin && (
                <>
                  <motion.div
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                  >
                    <Link
                      href="/users"
                      className="inline-flex items-center gap-2 rounded-lg border border-[#566475] bg-transparent px-4 py-2.5 text-sm font-medium text-[#F5EFE2] transition-colors hover:bg-[#1B2430]"
                    >
                      <Users className="h-4 w-4" />
                      Kelola Akun Panitia
                    </Link>
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                  >
                    <Link
                      href="/pengaturan"
                      className="inline-flex items-center gap-2 rounded-lg border border-[#566475] bg-transparent px-4 py-2.5 text-sm font-medium text-[#F5EFE2] transition-colors hover:bg-[#1B2430]"
                    >
                      <Settings className="h-4 w-4" />
                      Pejabat & Logo
                    </Link>
                  </motion.div>
                </>
              )}
            </div>
          </div>
        </section>
      </FadeIn>

      {/* Statistics Cards */}
      <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <MotionCard className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6257]">
              {isAdmin ? "Total Surat" : "Surat Saya"}
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#232F3E] text-[#D8BE83]">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <p className="font-display mt-3 text-3xl font-bold text-[#24201B]">
            {initialLetters.length}
          </p>
          <p className="mt-1 text-xs text-[#6B6257]">
            {isAdmin ? "Arsip resmi HIMAKOM" : "Arsip kepanitiaan"}
          </p>
        </MotionCard>

        {LETTER_CATEGORY_LIST.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id];
          return (
            <MotionCard
              key={cat.id}
              className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6257]">
                  {cat.shortLabel}
                </span>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#F5F1E8] text-[#5C4524]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="font-display mt-3 text-3xl font-bold text-[#24201B]">
                {countMap[cat.id]}
              </p>
              <p className="mt-1 text-xs text-[#6B6257]">Dokumen dibuat</p>
            </MotionCard>
          );
        })}
      </StaggerContainer>

      {/* Quick Shortcuts (5 Kategori Surat) */}
      <section>
        <FadeIn delay={0.06}>
          <div className="mb-4 border-b border-[#DDD5C7] pb-3">
            <h2 className="font-display text-lg font-bold text-[#24201B]">
              Pintasan Buat Surat Resmi
            </h2>
            <p className="text-sm text-[#6B6257]">
              Pilih kategori surat untuk mengisi formulir dan melihat pratinjau
              dokumen A4 secara langsung.
            </p>
          </div>
        </FadeIn>

        <StaggerContainer
          stagger={0.05}
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-5"
        >
          {LETTER_CATEGORY_LIST.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            return (
              <MotionCard key={cat.id} className="h-full">
                <Link
                  href={`/buat-surat?category=${cat.id}`}
                  className="group flex h-full flex-col justify-between rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs transition-colors hover:border-[#9A7B3E] hover:bg-[#FAF7F0]"
                >
                  <div>
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] text-[#232F3E] transition-colors group-hover:border-[#232F3E] group-hover:bg-[#232F3E] group-hover:text-[#D8BE83]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#24201B]">
                      {cat.label}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6B6257]">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#5C1D24]">
                    Buat sekarang
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              </MotionCard>
            );
          })}
        </StaggerContainer>
      </section>

      {/* Ringkasan Daftar List Surat yang Telah Dibuat */}
      <FadeIn delay={0.12}>
        <section className="overflow-hidden rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] shadow-xs">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E6DFD3] px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#7A6030]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#24201B]">
                  Daftar Surat yang Telah Dibuat
                </h2>
                <p className="text-xs text-[#6B6257]">
                  Ringkasan arsip surat — gunakan halaman Riwayat untuk edit,
                  unduh PDF/DOCX, atau hapus surat.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                disabled={exportingExcel}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#B9D1C0] bg-[#EDF4EE] px-3 py-1.5 text-xs font-semibold text-[#264A32] transition-colors hover:bg-[#DFECE1] disabled:opacity-50"
              >
                {exportingExcel ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                )}
                Export Excel (.xlsx)
              </motion.button>

              <Link
                href="/riwayat"
                className="inline-flex items-center gap-1 rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] px-3 py-1.5 text-xs font-semibold text-[#5C1D24] hover:bg-[#EFE9DC]"
              >
                Buka Halaman Riwayat
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex flex-col gap-3 border-b border-[#EAE3D6] bg-[#FAF7F0] px-5 py-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor surat, perihal, atau agenda..."
                className="w-full rounded-lg border border-[#D9D1C3] bg-white py-1.5 pr-3 pl-9 text-xs text-[#24201B] outline-none focus:border-[#232F3E]"
              />
            </div>
          </div>

          {visibleLetters.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-[#574F46]">
                Belum ada surat yang tersimpan sesuai filter ini.
              </p>
              <Link
                href="/buat-surat"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#232F3E] px-4 py-2 text-xs font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]"
              >
                <FilePlus2 className="h-4 w-4" />
                Buat Surat Baru
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DDD5C7] bg-[#F5F1E8] text-[11px] font-semibold uppercase tracking-wider text-[#574F46]">
                    <th className="w-12 px-4 py-3 text-center">No</th>
                    <th className="px-4 py-3">No Surat</th>
                    <th className="px-4 py-3">Perihal</th>
                    <th className="px-4 py-3">Agenda</th>
                    <th className="px-4 py-3">Tanggal Buat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE3D6]">
                  {visibleLetters.slice(0, 15).map((item, idx) => {
                    const cat = LETTER_CATEGORY_REGISTRY[item.category];

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[#FAF7F0]"
                      >
                        <td className="px-4 py-3 text-center font-semibold text-[#6B6257]">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono font-semibold text-[#24201B]">
                            {item.letterNumber}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5">
                            <span
                              className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${cat.badgeClass}`}
                            >
                              {cat.shortLabel}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium text-[#24201B]">
                          {item.subject}
                        </td>
                        <td className="max-w-xs px-4 py-3">
                          <p className="font-semibold text-[#24201B]">
                            {item.activityName}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-[#4A433B]">
                          {formatIndonesianScheduleDate(
                            item.createdAt.slice(0, 10)
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {visibleLetters.length > 15 && (
                <div className="border-t border-[#EAE3D6] bg-[#FAF7F0] px-5 py-2.5 text-center text-xs text-[#6B6257]">
                  Menampilkan 15 dari {visibleLetters.length} surat.{" "}
                  <Link
                    href="/riwayat"
                    className="font-semibold text-[#5C1D24] hover:underline"
                  >
                    Lihat seluruhnya di halaman Riwayat
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>
      </FadeIn>
    </div>
  );
}
