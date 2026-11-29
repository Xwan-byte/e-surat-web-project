"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FileText,
  FilePlus2,
  Building2,
  Package,
  MailOpen,
  ClipboardCheck,
  ArrowRight,
  History,
  Settings,
} from "lucide-react";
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
import type { LetterCategoryId } from "@/lib/letters/types";

const CATEGORY_ICONS: Record<LetterCategoryId, React.ElementType> = {
  izin_kegiatan: ClipboardCheck,
  peminjaman_ruangan: Building2,
  peminjaman_barang: Package,
  undangan: MailOpen,
};

export interface DashboardRecentItem {
  id: string;
  letterNumber: string;
  category: LetterCategoryId;
  activityName: string;
  activityDate: string;
}

interface DashboardClientProps {
  totalCount: number;
  countMap: Record<LetterCategoryId, number>;
  recentLetters: DashboardRecentItem[];
}

export function DashboardClient({
  totalCount,
  countMap,
  recentLetters,
}: DashboardClientProps) {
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
                Sistem Otomatisasi Surat HIMAKOM
              </span>
              <h1 className="font-display mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Dashboard Kesekretariatan
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#D7CFC3]">
                Susun surat resmi organisasi sesuai tata naskah Universitas
                AKPRIND Indonesia, tinjau langsung dalam format A4, serta ekspor
                ke PDF dan DOCX.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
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
                  Pengaturan Pejabat
                </Link>
              </motion.div>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* Statistics Cards */}
      <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MotionCard className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
              Total Surat
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#232F3E] text-[#D8BE83]">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <p className="font-display mt-3 text-3xl font-bold text-[#24201B]">
            {totalCount}
          </p>
          <p className="mt-1 text-xs text-[#6B6257]">Semua arsip tersimpan</p>
        </MotionCard>

        {LETTER_CATEGORY_LIST.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id];
          return (
            <MotionCard
              key={cat.id}
              className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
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

      {/* Quick Shortcuts */}
      <section>
        <FadeIn delay={0.08}>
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
          stagger={0.06}
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
          {LETTER_CATEGORY_LIST.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            return (
              <MotionCard key={cat.id} className="h-full">
                <Link
                  href={`/buat-surat?category=${cat.id}`}
                  className="group flex h-full flex-col justify-between rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-5 shadow-xs transition-colors hover:border-[#9A7B3E] hover:bg-[#FAF7F0]"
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

      {/* Recent Letters */}
      <FadeIn delay={0.14}>
        <section className="overflow-hidden rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E6DFD3] px-6 py-4">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#7A6030]" />
              <h2 className="font-display text-base font-bold text-[#24201B]">
                Surat Terbaru Dibuat
              </h2>
            </div>
            <Link
              href="/riwayat"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C1D24] hover:underline"
            >
              Lihat semua riwayat
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentLetters.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-[#574F46]">
                Belum ada surat yang tersimpan di arsip.
              </p>
              <Link
                href="/buat-surat"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#232F3E] px-4 py-2 text-xs font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]"
              >
                <FilePlus2 className="h-4 w-4" />
                Buat Surat Pertama
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#EAE3D6]">
              {recentLetters.map((item) => {
                const cat = LETTER_CATEGORY_REGISTRY[item.category];
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-[#FAF7F0] sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#24201B]">
                          {item.letterNumber}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-medium ${cat.badgeClass}`}
                        >
                          {cat.shortLabel}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-[#24201B]">
                        {item.activityName}
                      </p>
                      <p className="text-xs text-[#6B6257]">
                        Pelaksanaan:{" "}
                        {formatIndonesianScheduleDate(item.activityDate)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <motion.div whileTap={{ scale: 0.96 }}>
                        <Link
                          href={`/buat-surat?edit=${item.id}`}
                          className="inline-block rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-3 py-1.5 text-xs font-semibold text-[#4A433B] transition-colors hover:bg-[#F3EFE6]"
                        >
                          Edit
                        </Link>
                      </motion.div>
                      <motion.div whileTap={{ scale: 0.96 }}>
                        <Link
                          href="/riwayat"
                          className="inline-block rounded-lg bg-[#232F3E] px-3 py-1.5 text-xs font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]"
                        >
                          Kelola / Unduh
                        </Link>
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </FadeIn>
    </div>
  );
}
