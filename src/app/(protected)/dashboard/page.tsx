import React, { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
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
import { prisma } from "@/lib/prisma";
import {
  LETTER_CATEGORY_LIST,
  LETTER_CATEGORY_REGISTRY,
} from "@/lib/letters/categories";
import { formatIndonesianScheduleDate, toInputDateString } from "@/lib/letters/format";
import type { LetterCategoryId } from "@/lib/letters/types";

const CATEGORY_ICONS: Record<LetterCategoryId, React.ElementType> = {
  izin_kegiatan: ClipboardCheck,
  peminjaman_ruangan: Building2,
  peminjaman_barang: Package,
  undangan: MailOpen,
};

async function DashboardContent() {
  await connection();
  const [totalCount, groupedCounts, recentLetters] = await Promise.all([
    prisma.letter.count(),
    prisma.letter.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),
    prisma.letter.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const countMap: Record<LetterCategoryId, number> = {
    izin_kegiatan: 0,
    peminjaman_ruangan: 0,
    peminjaman_barang: 0,
    undangan: 0,
  };

  for (const row of groupedCounts) {
    const cat = row.category as LetterCategoryId;
    if (cat in countMap) {
      countMap[cat] = row._count._all;
    }
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl bg-linear-to-r from-slate-900 via-slate-800 to-blue-950 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-sky-300">
              <FileText className="h-3.5 w-3.5" />
              Sistem Otomatisasi Surat HIMAKOM
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Dashboard Kesekretariatan
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Buat surat resmi organisasi sesuai standar kop surat Universitas
              AKPRIND Indonesia, lihat live preview A4, dan ekspor langsung ke
              PDF siap cetak maupun DOCX.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/buat-surat"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-sky-400"
            >
              <FilePlus2 className="h-4 w-4" />
              Buat Surat Baru
            </Link>
            <Link
              href="/pengaturan"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              <Settings className="h-4 w-4" />
              Pengaturan Pejabat
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Surat
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{totalCount}</p>
          <p className="mt-1 text-xs text-slate-500">Semua arsip tersimpan</p>
        </div>

        {LETTER_CATEGORY_LIST.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id];
          return (
            <div
              key={cat.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {cat.shortLabel}
                </span>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {countMap[cat.id]}
              </p>
              <p className="mt-1 text-xs text-slate-500">Dokumen dibuat</p>
            </div>
          );
        })}
      </section>

      {/* Quick Shortcuts */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Pintasan Buat Surat Resmi
            </h2>
            <p className="text-sm text-slate-500">
              Pilih kategori surat untuk langsung mengisi formulir dan melihat
              pratinjau A4.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {LETTER_CATEGORY_LIST.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            return (
              <Link
                key={cat.id}
                href={`/buat-surat?category=${cat.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-sky-400 transition group-hover:bg-blue-700 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {cat.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 group-hover:text-blue-800">
                  Buat sekarang
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Letters */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-slate-700" />
            <h2 className="text-base font-bold text-slate-900">
              Surat Terbaru Dibuat
            </h2>
          </div>
          <Link
            href="/riwayat"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            Lihat semua riwayat
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentLetters.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-600">
              Belum ada surat yang tersimpan di arsip.
            </p>
            <Link
              href="/buat-surat"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <FilePlus2 className="h-4 w-4" />
              Buat Surat Pertama
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentLetters.map((item) => {
              const cat =
                LETTER_CATEGORY_REGISTRY[item.category as LetterCategoryId];
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-800">
                        {item.letterNumber}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${cat.badgeClass}`}
                      >
                        {cat.shortLabel}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                      {item.activityName}
                    </p>
                    <p className="text-xs text-slate-500">
                      Pelaksanaan:{" "}
                      {formatIndonesianScheduleDate(
                        toInputDateString(item.activityDate)
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/buat-surat?edit=${item.id}`}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Edit
                    </Link>
                    <Link
                      href="/riwayat"
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                    >
                      Kelola / Unduh
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
