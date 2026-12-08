"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { FadeIn } from "@/components/ui/motion-primitives";
import {
  Search,
  Filter,
  Eye,
  Pencil,
  FileDown,
  FileText,
  Trash2,
  FilePlus2,
  FileSpreadsheet,
  Loader2,
  X,
} from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { LetterPaperPreview } from "@/components/letters/letter-paper-preview";
import {
  LETTER_CATEGORY_LIST,
  LETTER_CATEGORY_REGISTRY,
} from "@/lib/letters/categories";
import { formatIndonesianScheduleDate } from "@/lib/letters/format";
import {
  downloadLetterDocx,
  downloadLetterPdf,
} from "@/lib/letters/download";
import { downloadLettersExcel } from "@/lib/letters/excel-export";
import type {
  LetterCategoryId,
  LetterheadData,
  LetterRecord,
  SignatoryMap,
} from "@/lib/letters/types";

interface LetterHistoryClientProps {
  initialLetters: LetterRecord[];
  signatories: SignatoryMap;
  letterhead: LetterheadData;
  isAdmin: boolean;
}

export function LetterHistoryClient({
  initialLetters,
  signatories,
  letterhead,
  isAdmin,
}: LetterHistoryClientProps) {
  const { toast } = useToast();

  const [letters, setLetters] = useState<LetterRecord[]>(initialLetters);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [detailLetter, setDetailLetter] = useState<LetterRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LetterRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [exportingExcel, setExportingExcel] = useState(false);

  const filteredLetters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return letters.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.letterNumber.toLowerCase().includes(q) ||
        item.activityName.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    });
  }, [letters, searchQuery, categoryFilter]);

  function resolveSignatories(item: LetterRecord): SignatoryMap {
    return item.signatoriesSnapshot || signatories;
  }

  function resolveLetterhead(item: LetterRecord): LetterheadData {
    return item.letterheadSnapshot || letterhead;
  }

  async function handleExportExcel() {
    if (filteredLetters.length === 0) {
      toast({
        title: "Tidak ada data",
        description: "Tidak ada baris surat yang dapat diekspor.",
        type: "info",
      });
      return;
    }
    setExportingExcel(true);
    try {
      await downloadLettersExcel(
        filteredLetters,
        isAdmin ? "Riwayat_Surat_HIMAKOM" : "Riwayat_Surat_Panitia"
      );
      toast({
        title: "Export Excel berhasil",
        description: `${filteredLetters.length} surat diekspor dengan kolom No, No Surat, Perihal, Agenda, Tanggal Buat.`,
        type: "success",
      });
    } catch {
      toast({
        title: "Gagal export Excel",
        description: "Terjadi kesalahan saat menghasilkan file .xlsx.",
        type: "error",
      });
    } finally {
      setExportingExcel(false);
    }
  }

  async function handleRedownload(
    item: LetterRecord,
    format: "pdf" | "docx"
  ) {
    const key = `${item.id}-${format}`;
    setDownloadingKey(key);
    try {
      const sigs = resolveSignatories(item);
      const lh = resolveLetterhead(item);
      if (format === "pdf") {
        await downloadLetterPdf(item, sigs, lh);
      } else {
        await downloadLetterDocx(item, sigs, lh);
      }
      toast({
        title: `Unduh ${format.toUpperCase()} berhasil`,
        description: `Dokumen ${item.letterNumber} berhasil diunduh.`,
        type: "success",
      });
    } catch {
      toast({
        title: `Gagal mengunduh ${format.toUpperCase()}`,
        description: "Terjadi kesalahan saat memproses file dokumen.",
        type: "error",
      });
    } finally {
      setDownloadingKey(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/letters/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Gagal menghapus surat",
          description: data.error || "Terjadi kesalahan saat menghapus.",
          type: "error",
        });
        return;
      }

      setLetters((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (detailLetter?.id === deleteTarget.id) {
        setDetailLetter(null);
      }
      toast({
        title: "Surat dihapus",
        description: `Surat ${deleteTarget.letterNumber} telah dihapus dari arsip.`,
        type: "success",
      });
    } catch {
      toast({
        title: "Kesalahan jaringan",
        description: "Tidak dapat menghapus surat.",
        type: "error",
      });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <FadeIn className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD5C7] pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#24201B]">
            Riwayat & Arsip Surat
          </h1>
          <p className="mt-1 text-sm text-[#6B6257]">
            {isAdmin
              ? "Kelola arsip surat resmi HIMAKOM, cetak rekap Excel, atau unduh ulang dokumen PDF & DOCX."
              : "Kelola, ubah, hapus, cetak rekap Excel, atau unduh ulang dokumen surat kepanitiaan Anda sendiri."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            disabled={exportingExcel}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleExportExcel}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#B9D1C0] bg-[#EDF4EE] px-4 py-2.5 text-sm font-semibold text-[#264A32] transition-colors hover:bg-[#DFECE1] disabled:opacity-50"
          >
            {exportingExcel ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-4 w-4" />
            )}
            Export Excel (.xlsx)
          </motion.button>

          <Link
            href="/buat-surat"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#232F3E] px-4 py-2.5 text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]"
          >
            <FilePlus2 className="h-4 w-4" />
            Buat Surat Baru
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor surat, perihal, atau agenda kegiatan..."
            className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] py-2 pr-4 pl-10 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-[#8C8275]" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] px-3 py-2 text-sm text-[#24201B] outline-none focus:border-[#232F3E] sm:w-52"
          >
            <option value="all">Semua Kategori Surat</option>
            {LETTER_CATEGORY_LIST.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.shortLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] shadow-xs">
        {filteredLetters.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-[#4A433B]">
              {letters.length === 0
                ? "Belum ada surat yang disimpan."
                : "Tidak ada surat yang cocok dengan filter pencarian."}
            </p>
            <p className="mt-1 text-xs text-[#6B6257]">
              {letters.length === 0
                ? "Mulai buat surat pertama Anda melalui tombol Buat Surat Baru."
                : "Coba ubah kata kunci pencarian atau pilih kategori lain."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DDD5C7] bg-[#F5F1E8] text-xs font-semibold uppercase tracking-wider text-[#574F46]">
                  <th className="w-12 px-4 py-3.5 text-center">No</th>
                  <th className="px-4 py-3.5">No Surat</th>
                  <th className="px-4 py-3.5">Perihal</th>
                  <th className="px-4 py-3.5">Agenda</th>
                  <th className="px-4 py-3.5">Tanggal Buat</th>
                  <th className="px-4 py-3.5 text-right">Aksi & Unduh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D6]">
                {filteredLetters.map((item, idx) => {
                  const cat =
                    LETTER_CATEGORY_REGISTRY[
                      item.category as LetterCategoryId
                    ];
                  const pdfLoading = downloadingKey === `${item.id}-pdf`;
                  const docxLoading = downloadingKey === `${item.id}-docx`;

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#FAF7F0]"
                    >
                      <td className="px-4 py-4 text-center align-top text-xs font-semibold text-[#6B6257]">
                        {idx + 1}
                      </td>

                      <td className="px-4 py-4 align-top">
                        <span className="font-mono text-xs font-semibold text-[#24201B]">
                          {item.letterNumber}
                        </span>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold ${cat.badgeClass}`}
                          >
                            {cat.shortLabel}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top text-xs font-medium text-[#24201B]">
                        {item.subject}
                      </td>

                      <td className="max-w-xs px-4 py-4 align-top">
                        <p className="text-sm font-semibold text-[#24201B]">
                          {item.activityName}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#6B6257]">
                          Yth. {item.recipient.split("\n")[0]}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top text-xs text-[#4A433B]">
                        <p className="font-medium">
                          {formatIndonesianScheduleDate(
                            item.createdAt.slice(0, 10)
                          )}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6B6257]">
                          Tgl Surat: {formatIndonesianScheduleDate(item.letterDate)}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-right align-top">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => setDetailLetter(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-2.5 py-1.5 text-xs font-medium text-[#4A433B] transition-colors hover:bg-[#F3EFE6]"
                            title="Lihat Detail"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Detail
                          </motion.button>

                          <Link
                            href={`/buat-surat?edit=${item.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-2.5 py-1.5 text-xs font-medium text-[#4A433B] transition-colors hover:bg-[#F3EFE6]"
                            title="Edit Surat"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Link>

                          <button
                            type="button"
                            disabled={pdfLoading}
                            onClick={() => handleRedownload(item, "pdf")}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DFC0C4] bg-[#FAF0F1] px-2.5 py-1.5 text-xs font-semibold text-[#7D212B] transition-colors hover:bg-[#F4E1E4] disabled:opacity-50"
                            title="Unduh Ulang PDF"
                          >
                            {pdfLoading ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <FileDown className="h-3.5 w-3.5" />
                            )}
                            PDF
                          </button>

                          <button
                            type="button"
                            disabled={docxLoading}
                            onClick={() => handleRedownload(item, "docx")}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#C8D3DF] bg-[#EEF2F6] px-2.5 py-1.5 text-xs font-semibold text-[#23384D] transition-colors hover:bg-[#E1E8F0] disabled:opacity-50"
                            title="Unduh Ulang DOCX"
                          >
                            {docxLoading ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <FileText className="h-3.5 w-3.5" />
                            )}
                            DOCX
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex items-center rounded-lg p-1.5 text-[#8C8275] transition-colors hover:bg-[#FAF0F1] hover:text-[#7D212B]"
                            title="Hapus Surat"
                            aria-label="Hapus Surat"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Preview Modal */}
      {detailLetter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1814]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#D9D1C3] bg-[#EDE7DB] shadow-lg">
            <div className="flex items-center justify-between border-b border-[#D9D1C3] bg-[#FCFBF8] px-5 py-3.5">
              <div>
                <h3 className="font-display text-sm font-bold text-[#24201B]">
                  Detail Surat: {detailLetter.letterNumber}
                </h3>
                <p className="text-xs text-[#6B6257]">
                  {detailLetter.activityName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleRedownload(detailLetter, "pdf")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#7D212B] px-3 py-1.5 text-xs font-semibold text-[#FCFBF8] transition-colors hover:bg-[#661922]"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleRedownload(detailLetter, "docx")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#232F3E] px-3 py-1.5 text-xs font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  DOCX
                </button>
                <button
                  type="button"
                  onClick={() => setDetailLetter(null)}
                  className="rounded-lg p-1.5 text-[#6B6257] transition-colors hover:bg-[#EFE9DC]"
                  aria-label="Tutup detail"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto p-4 sm:p-6"
            >
              <LetterPaperPreview
                form={detailLetter}
                signatories={resolveSignatories(detailLetter)}
                letterhead={resolveLetterhead(detailLetter)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Surat dari Arsip?"
        description={`Surat nomor "${deleteTarget?.letterNumber}" untuk agenda "${deleteTarget?.activityName}" akan dihapus permanen.`}
        confirmLabel="Ya, Hapus Surat"
        cancelLabel="Batal"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </FadeIn>
  );
}
