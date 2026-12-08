"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FadeIn } from "@/components/ui/motion-primitives";
import {
  FileDown,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Eye,
  PenLine,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast-provider";
import {
  createDefaultBudgetPlan,
  createDefaultCustomAttachment,
  createDefaultLetterForm,
  LETTER_CATEGORY_LIST,
  LETTER_CATEGORY_REGISTRY,
} from "@/lib/letters/categories";
import {
  buildLetterNumber,
  formatIndonesianCityDate,
  formatIndonesianDateRange,
  formatRupiah,
} from "@/lib/letters/format";
import { letterFormSchema } from "@/lib/letters/schemas";
import {
  downloadLetterDocx,
  downloadLetterPdf,
} from "@/lib/letters/download";
import { LetterPaperPreview } from "@/components/letters/letter-paper-preview";
import type {
  BudgetPlanData,
  CustomAttachmentData,
  LetterCategoryId,
  LetterFormValues,
  LetterheadData,
  SignatoryMap,
} from "@/lib/letters/types";

interface LetterGeneratorClientProps {
  initialForm: LetterFormValues;
  isEditMode: boolean;
  defaultCommitteeName?: string | null;
  signatories: SignatoryMap;
  letterhead: LetterheadData;
}

const SALUTATION_PRESETS = ["Bapak", "Ibu", "Bapak/Ibu", "Saudara/i"];

export function LetterGeneratorClient({
  initialForm,
  isEditMode,
  defaultCommitteeName,
  signatories,
  letterhead,
}: LetterGeneratorClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState<LetterFormValues>(initialForm);
  const [autoSyncNumber, setAutoSyncNumber] = useState<boolean>(!isEditMode);
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");
  const [showFullKopEditor, setShowFullKopEditor] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [savedId, setSavedId] = useState<string | undefined>(initialForm.id);

  const activeCategory = LETTER_CATEGORY_REGISTRY[form.category];
  const isPanitia = form.scope === "PANITIA";

  function updateFields(patch: Partial<LetterFormValues>) {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      if (
        autoSyncNumber &&
        ("sequenceNumber" in patch ||
          "unitCode" in patch ||
          "letterDate" in patch)
      ) {
        next.letterNumber = buildLetterNumber(
          next.sequenceNumber,
          next.unitCode,
          next.letterDate
        );
      }
      return next;
    });
  }

  function handleCategorySwitch(nextCategory: LetterCategoryId) {
    if (nextCategory === form.category) return;
    const nextCfg = LETTER_CATEGORY_REGISTRY[nextCategory];
    const defaults = createDefaultLetterForm(
      nextCategory,
      form.sequenceNumber,
      form.scope,
      defaultCommitteeName
    );

    setForm((prev) => ({
      ...prev,
      category: nextCategory,
      attachment: nextCfg.defaultAttachment,
      subject: nextCfg.defaultSubject,
      recipient: defaults.recipient,
      activityTime:
        nextCategory === "pencairan_dana"
          ? ""
          : prev.activityTime || defaults.activityTime,
      activityPlace:
        nextCategory === "pencairan_dana"
          ? ""
          : prev.activityPlace || defaults.activityPlace,
      payload: {
        ...defaults.payload,
        activityEndDate: prev.payload.activityEndDate,
        signatureHeaderText: prev.payload.signatureHeaderText,
        letterheadOverrides: prev.payload.letterheadOverrides,
        committeeOverrides: prev.payload.committeeOverrides,
      },
    }));
  }

  function handleRegenerateNumber() {
    setAutoSyncNumber(true);
    setForm((prev) => ({
      ...prev,
      letterNumber: buildLetterNumber(
        prev.sequenceNumber,
        prev.unitCode,
        prev.letterDate
      ),
    }));
    toast({
      title: "Nomor surat disinkronkan",
      description: "Format nomor otomatis telah diperbarui dari tanggal surat.",
      type: "info",
    });
  }

  function updateBorrowedItem(
    index: number,
    field: "name" | "quantity",
    value: string
  ) {
    setForm((prev) => {
      const current = prev.payload.items ?? [];
      const nextItems = current.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return {
        ...prev,
        payload: { ...prev.payload, items: nextItems },
      };
    });
  }

  function addBorrowedItem() {
    setForm((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        items: [...(prev.payload.items ?? []), { name: "", quantity: "" }],
      },
    }));
  }

  function removeBorrowedItem(index: number) {
    setForm((prev) => {
      const current = prev.payload.items ?? [];
      if (current.length <= 1) {
        toast({
          title: "Minimal 1 barang",
          description:
            "Daftar peminjaman barang harus memiliki minimal 1 baris.",
          type: "info",
        });
        return prev;
      }
      return {
        ...prev,
        payload: {
          ...prev.payload,
          items: current.filter((_, idx) => idx !== index),
        },
      };
    });
  }

  function getCustomAttachment(): CustomAttachmentData {
    return (
      form.payload.customAttachment ||
      createDefaultCustomAttachment(form.category)
    );
  }

  function updateCustomAttachment(patch: Partial<CustomAttachmentData>) {
    setForm((prev) => {
      const current =
        prev.payload.customAttachment ||
        createDefaultCustomAttachment(prev.category);
      const nextAttachment = { ...current, ...patch };
      let nextLamp = prev.attachment;
      if ("enabled" in patch) {
        if (patch.enabled && prev.attachment === "-") nextLamp = "1 Lembar";
        if (!patch.enabled && prev.attachment === "1 Lembar") nextLamp = "-";
      }
      return {
        ...prev,
        attachment: nextLamp,
        payload: {
          ...prev.payload,
          customAttachment: nextAttachment,
        },
      };
    });
  }

  function getBudgetPlan(): BudgetPlanData {
    return form.payload.budgetPlan || createDefaultBudgetPlan();
  }

  function updateBudgetPlan(patch: Partial<BudgetPlanData>) {
    setForm((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        budgetPlan: {
          ...(prev.payload.budgetPlan || createDefaultBudgetPlan()),
          ...patch,
        },
      },
    }));
  }

  function validateForm(): boolean {
    const parsed = letterFormSchema.safeParse(form);
    if (!parsed.success) {
      toast({
        title: "Data surat belum lengkap",
        description:
          parsed.error.issues[0]?.message || "Periksa kembali isian formulir.",
        type: "error",
      });
      return false;
    }
    return true;
  }

  async function handleSave() {
    if (!validateForm()) return;
    setSaving(true);

    try {
      const endpoint = savedId ? `/api/letters/${savedId}` : "/api/letters";
      const method = savedId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Gagal menyimpan surat",
          description: data.error || "Terjadi kesalahan saat menyimpan.",
          type: "error",
        });
        return;
      }

      const newId = data.letter?.id as string | undefined;
      if (newId && !savedId) {
        setSavedId(newId);
        router.replace(`/buat-surat?edit=${newId}`);
      }

      toast({
        title: savedId ? "Perubahan disimpan" : "Surat tersimpan ke arsip",
        description: `Nomor surat ${form.letterNumber} berhasil disimpan.`,
        type: "success",
      });
    } catch {
      toast({
        title: "Kesalahan jaringan",
        description: "Gagal menghubungi server saat menyimpan surat.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadPdf() {
    if (!validateForm()) return;
    setExportingPdf(true);
    try {
      await downloadLetterPdf(form, signatories, letterhead);
      toast({
        title: "PDF berhasil diunduh",
        description: "Dokumen A4 siap cetak telah disimpan ke perangkat Anda.",
        type: "success",
      });
    } catch (err) {
      console.error("PDF export error:", err);
      toast({
        title: "Gagal membuat PDF",
        description: "Terjadi kesalahan saat merender dokumen PDF.",
        type: "error",
      });
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleDownloadDocx() {
    if (!validateForm()) return;
    setExportingDocx(true);
    try {
      await downloadLetterDocx(form, signatories, letterhead);
      toast({
        title: "DOCX berhasil diunduh",
        description: "Dokumen Microsoft Word siap diedit telah diunduh.",
        type: "success",
      });
    } catch (err) {
      console.error("DOCX export error:", err);
      toast({
        title: "Gagal membuat DOCX",
        description: "Terjadi kesalahan saat menghasilkan file Word.",
        type: "error",
      });
    } finally {
      setExportingDocx(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] px-3 py-2 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white";

  const customAtt = getCustomAttachment();
  const rab = getBudgetPlan();
  const totalRabExpense = rab.expenseSections.reduce(
    (s, sec) =>
      s +
      sec.items.reduce(
        (isum, it) => isum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0),
        0
      ),
    0
  );
  const totalRabIncome = rab.incomeItems.reduce(
    (s, inc) => s + (Number(inc.total) || 0),
    0
  );

  return (
    <FadeIn className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href={savedId ? "/riwayat" : "/dashboard"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] text-[#4A433B] transition-colors hover:bg-[#EFE9DC]"
            title="Kembali"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-lg font-bold text-[#24201B] sm:text-xl">
                {savedId ? "Edit Surat Resmi" : "Generator Surat Resmi"}
              </h1>
              <span className="rounded border border-[#D9D1C3] bg-[#F5F1E8] px-2 py-0.5 text-[10px] font-bold uppercase text-[#5C1D24]">
                {isPanitia ? "Mode Kepanitiaan" : "Mode HIMAKOM (Sekum)"}
              </span>
            </div>
            <p className="text-xs text-[#6B6257]">
              {activeCategory.label}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            disabled={saving}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#232F3E] px-4 py-2 text-xs font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E] disabled:opacity-60 sm:text-sm"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {savedId ? "Simpan Perubahan" : "Simpan ke Riwayat"}
          </motion.button>

          <motion.button
            type="button"
            disabled={exportingPdf}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#7D212B] px-3.5 py-2 text-xs font-semibold text-[#FCFBF8] transition-colors hover:bg-[#661922] disabled:opacity-60 sm:text-sm"
          >
            {exportingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4" />
            )}
            Export PDF
          </motion.button>

          <motion.button
            type="button"
            disabled={exportingDocx}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDownloadDocx}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] px-3.5 py-2 text-xs font-semibold text-[#232F3E] transition-colors hover:bg-[#EAE3D6] disabled:opacity-60 sm:text-sm"
          >
            {exportingDocx ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            Export DOCX
          </motion.button>
        </div>
      </div>

      {/* Category Selector (5 Kategori) */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-5">
        {LETTER_CATEGORY_LIST.map((cat) => {
          const active = cat.id === form.category;
          return (
            <motion.button
              key={cat.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCategorySwitch(cat.id)}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                active
                  ? "border-[#232F3E] bg-[#232F3E] text-[#FCFBF8]"
                  : "border-[#D9D1C3] bg-[#FCFBF8] text-[#4A433B] hover:border-[#9A7B3E] hover:bg-[#FAF7F0]"
              }`}
            >
              <p className="text-xs font-bold">{cat.shortLabel}</p>
              <p
                className={`mt-0.5 line-clamp-1 text-[11px] ${
                  active ? "text-[#D7CFC3]" : "text-[#6B6257]"
                }`}
              >
                {cat.id === "pencairan_dana"
                  ? "Surat + Lampiran RAB"
                  : cat.hasAttachmentPage
                  ? "Otomatis 2 Halaman"
                  : cat.supportsCustomAttachment
                  ? "Bisa Tambah Lampiran"
                  : "Format Standar A4"}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Mobile Tab Toggle */}
      <div className="flex rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("form")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
            mobileTab === "form"
              ? "bg-[#232F3E] text-[#FCFBF8]"
              : "text-[#574F46] hover:text-[#24201B]"
          }`}
        >
          <PenLine className="h-4 w-4" />
          Formulir Input
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
            mobileTab === "preview"
              ? "bg-[#232F3E] text-[#FCFBF8]"
              : "text-[#574F46] hover:text-[#24201B]"
          }`}
        >
          <Eye className="h-4 w-4" />
          Live Preview A4
        </button>
      </div>

      {/* Split Screen Layout */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        {/* Left: Form Input */}
        <div
          className={`space-y-5 rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-5 shadow-xs ${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Penomoran & Metadata */}
          <div>
            <div className="mb-3 flex items-center justify-between border-b border-[#EAE3D6] pb-2">
              <h2 className="font-display text-sm font-bold text-[#24201B]">
                1. Penomoran & Metadata Surat
              </h2>
              <button
                type="button"
                onClick={handleRegenerateNumber}
                className="inline-flex items-center gap-1 rounded border border-[#D9D1C3] bg-[#F5F1E8] px-2.5 py-1 text-[11px] font-semibold text-[#4A433B] transition-colors hover:bg-[#EAE3D6]"
              >
                <RefreshCw className="h-3 w-3" />
                Auto Nomor
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Nomor Urut
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.sequenceNumber}
                  onChange={(e) =>
                    updateFields({
                      sequenceNumber: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Kode Pengurus / Panitia
                </label>
                <input
                  type="text"
                  value={form.unitCode}
                  onChange={(e) => updateFields({ unitCode: e.target.value })}
                  placeholder="Sekretaris / Pan-MAKRAB"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Tanggal Surat
                </label>
                <input
                  type="date"
                  value={form.letterDate}
                  onChange={(e) => updateFields({ letterDate: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-[#574F46]">
                  Nomor Surat Lengkap (Bisa Edit Manual)
                </label>
                <span className="text-[11px] text-[#6B6257]">
                  {formatIndonesianCityDate(
                    form.payload.letterheadOverrides?.city || letterhead.city,
                    form.letterDate
                  )}
                </span>
              </div>
              <input
                type="text"
                value={form.letterNumber}
                onChange={(e) => {
                  setAutoSyncNumber(false);
                  setForm((prev) => ({
                    ...prev,
                    letterNumber: e.target.value,
                  }));
                }}
                placeholder="029/Sekretaris/HIMAKOM/XI/2026"
                className="w-full rounded-lg border border-[#D9D1C3] bg-white px-3 py-2 font-mono text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E]"
              />
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Perihal (Hal)
                </label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => updateFields({ subject: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Lampiran (Lamp)
                </label>
                <input
                  type="text"
                  value={form.attachment}
                  onChange={(e) => updateFields({ attachment: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-medium text-[#574F46]">
                Tujuan Yth. (Multi-baris)
              </label>
              <textarea
                rows={3}
                value={form.recipient}
                onChange={(e) => updateFields({ recipient: e.target.value })}
                placeholder={activeCategory.recipientPlaceholder}
                className={inputClass}
              />
              <p className="mt-1 text-[11px] text-[#6B6257]">
                Baris pertama otomatis ditebalkan dan diakhiri &ldquo;di
                Tempat&rdquo; bila belum dicantumkan.
              </p>
            </div>
          </div>

          {/* Kustomisasi Kop Surat & Title Sebelum TTD (terutama Kepanitiaan) */}
          <div className="rounded-xl border border-[#DDD5C7] bg-[#FAF7F0] p-4">
            <div className="mb-3 flex items-center justify-between border-b border-[#E6DFD3] pb-2">
              <h2 className="font-display text-sm font-bold text-[#24201B]">
                {isPanitia
                  ? "2. Kustomisasi Kop Surat & Header TTD Panitia"
                  : "2. Kustomisasi Kop Surat & Header Sebelum TTD (Opsional)"}
              </h2>
              <button
                type="button"
                onClick={() => setShowFullKopEditor((p) => !p)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C1D24] hover:underline"
              >
                {showFullKopEditor ? (
                  <>
                    Tutup Detail Kop <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Edit Semua Baris Kop <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3">
              {isPanitia && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Baris ke-5 Kop Surat (Nama Kepanitiaan)
                  </label>
                  <input
                    type="text"
                    value={form.payload.letterheadOverrides?.committeeLine ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        payload: {
                          ...prev.payload,
                          letterheadOverrides: {
                            ...prev.payload.letterheadOverrides,
                            committeeLine: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="Contoh: PANITIA MAKRAB"
                    className={inputClass}
                  />
                </div>
              )}

              {showFullKopEditor && (
                <div className="grid gap-2.5 rounded-lg border border-[#E6DFD3] bg-white p-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#574F46]">
                      Universitas
                    </label>
                    <input
                      type="text"
                      value={
                        form.payload.letterheadOverrides?.university ??
                        letterhead.university
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            letterheadOverrides: {
                              ...prev.payload.letterheadOverrides,
                              university: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#574F46]">
                      Fakultas
                    </label>
                    <input
                      type="text"
                      value={
                        form.payload.letterheadOverrides?.faculty ??
                        letterhead.faculty
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            letterheadOverrides: {
                              ...prev.payload.letterheadOverrides,
                              faculty: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#574F46]">
                      Program Studi
                    </label>
                    <input
                      type="text"
                      value={
                        form.payload.letterheadOverrides?.department ??
                        letterhead.department
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            letterheadOverrides: {
                              ...prev.payload.letterheadOverrides,
                              department: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#574F46]">
                      Organisasi
                    </label>
                    <input
                      type="text"
                      value={
                        form.payload.letterheadOverrides?.organization ??
                        letterhead.organization
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            letterheadOverrides: {
                              ...prev.payload.letterheadOverrides,
                              organization: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#574F46]">
                      E-mail Kop
                    </label>
                    <input
                      type="text"
                      value={
                        form.payload.letterheadOverrides?.email ??
                        letterhead.email
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            letterheadOverrides: {
                              ...prev.payload.letterheadOverrides,
                              email: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#574F46]">
                      Kota Surat
                    </label>
                    <input
                      type="text"
                      value={
                        form.payload.letterheadOverrides?.city ?? letterhead.city
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            letterheadOverrides: {
                              ...prev.payload.letterheadOverrides,
                              city: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Title Bagian Bawah Sebelum TTD (Multi-baris)
                </label>
                <textarea
                  rows={3}
                  value={form.payload.signatureHeaderText ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      payload: {
                        ...prev.payload,
                        signatureHeaderText: e.target.value,
                      },
                    }))
                  }
                  placeholder={
                    "Panitia MAKRAB\nHimpunan Mahasiswa Rekayasa Sistem Komputer\nUniversitas AKPRIND Indonesia"
                  }
                  className={inputClass}
                />
              </div>

              {isPanitia && (
                <div className="grid gap-3 pt-1 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#E6DFD3] bg-white p-2.5">
                    <p className="mb-1.5 text-[11px] font-bold uppercase text-[#5C1D24]">
                      Ketua Panitia
                    </p>
                    <input
                      type="text"
                      placeholder="Nama Ketua Panitia"
                      value={
                        form.payload.committeeOverrides?.ketuaPanitiaName ?? ""
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            committeeOverrides: {
                              ...prev.payload.committeeOverrides,
                              ketuaPanitiaName: e.target.value,
                            },
                          },
                        }))
                      }
                      className={`${inputClass} mb-1.5`}
                    />
                    <input
                      type="text"
                      placeholder="NIM Ketua Panitia"
                      value={
                        form.payload.committeeOverrides?.ketuaPanitiaNim ?? ""
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            committeeOverrides: {
                              ...prev.payload.committeeOverrides,
                              ketuaPanitiaNim: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="rounded-lg border border-[#E6DFD3] bg-white p-2.5">
                    <p className="mb-1.5 text-[11px] font-bold uppercase text-[#5C1D24]">
                      Sekretaris Panitia
                    </p>
                    <input
                      type="text"
                      placeholder="Nama Sekretaris Panitia"
                      value={
                        form.payload.committeeOverrides
                          ?.sekretarisPanitiaName ?? ""
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            committeeOverrides: {
                              ...prev.payload.committeeOverrides,
                              sekretarisPanitiaName: e.target.value,
                            },
                          },
                        }))
                      }
                      className={`${inputClass} mb-1.5`}
                    />
                    <input
                      type="text"
                      placeholder="NIM Sekretaris Panitia"
                      value={
                        form.payload.committeeOverrides?.sekretarisPanitiaNim ??
                        ""
                      }
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            committeeOverrides: {
                              ...prev.payload.committeeOverrides,
                              sekretarisPanitiaNim: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Detail Kegiatan */}
          <div>
            <h2 className="font-display mb-3 border-b border-[#EAE3D6] pb-2 text-sm font-bold text-[#24201B]">
              3. Detail Kegiatan & Pelaksanaan
            </h2>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Nama Kegiatan / Acara
                </label>
                <input
                  type="text"
                  value={form.activityName}
                  onChange={(e) =>
                    updateFields({ activityName: e.target.value })
                  }
                  placeholder="Contoh: MALAM KEAKRABAN (MAKRAB) HIMAKOM 2026"
                  className={inputClass}
                />
              </div>

              {form.category === "peminjaman_ruangan" && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Ruangan yang Dipinjam
                  </label>
                  <input
                    type="text"
                    value={form.payload.roomName ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        payload: { ...prev.payload, roomName: e.target.value },
                      }))
                    }
                    placeholder="Contoh: Ruang Sidang 1, Kampus 1 Universitas AKPRIND Indonesia"
                    className={inputClass}
                  />
                </div>
              )}

              {form.category === "undangan" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#574F46]">
                      Sapaan Penerima
                    </label>
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {SALUTATION_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              payload: { ...prev.payload, salutation: preset },
                            }))
                          }
                          className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                            form.payload.salutation === preset
                              ? "border-[#232F3E] bg-[#232F3E] text-[#FCFBF8]"
                              : "border-[#D9D1C3] bg-[#F8F5EE] text-[#4A433B] hover:bg-[#EFE9DC]"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={form.payload.salutation ?? ""}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            salutation: e.target.value,
                          },
                        }))
                      }
                      placeholder="Bapak / Ibu / Bapak/Ibu / Saudara/i"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#574F46]">
                      Keterangan / Tujuan Mengundang
                    </label>
                    <textarea
                      rows={2}
                      value={form.payload.invitationPurpose ?? ""}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          payload: {
                            ...prev.payload,
                            invitationPurpose: e.target.value,
                          },
                        }))
                      }
                      placeholder="mendengarkan serta menanggapi secara langsung aspirasi mahasiswa Rekayasa Sistem Komputer"
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              {form.category === "pencairan_dana" && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Nominal Dana yang Diajukan
                  </label>
                  <input
                    type="text"
                    value={rab.requestedAmountText}
                    onChange={(e) =>
                      updateBudgetPlan({ requestedAmountText: e.target.value })
                    }
                    placeholder="Rp. 500.000,00,-"
                    className={inputClass}
                  />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Tanggal Mulai Pelaksanaan
                  </label>
                  <input
                    type="date"
                    value={form.activityDate}
                    onChange={(e) =>
                      updateFields({ activityDate: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Tanggal Selesai (Opsional, Multi-Hari)
                  </label>
                  <input
                    type="date"
                    value={form.payload.activityEndDate ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        payload: {
                          ...prev.payload,
                          activityEndDate: e.target.value,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <p className="-mt-1 text-[11px] font-medium text-[#5C4524]">
                Format di surat:{" "}
                {formatIndonesianDateRange(
                  form.activityDate,
                  form.payload.activityEndDate
                )}
              </p>

              {form.category !== "pencairan_dana" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#574F46]">
                      Waktu (Kosongkan jika multi-hari)
                    </label>
                    <input
                      type="text"
                      value={form.activityTime}
                      onChange={(e) =>
                        updateFields({ activityTime: e.target.value })
                      }
                      placeholder={activeCategory.activityTimePlaceholder}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#574F46]">
                      Tempat Pelaksanaan
                    </label>
                    <input
                      type="text"
                      value={form.activityPlace}
                      onChange={(e) =>
                        updateFields({ activityPlace: e.target.value })
                      }
                      placeholder={activeCategory.activityPlacePlaceholder}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dynamic Borrowed Items (Peminjaman Barang) */}
          {form.category === "peminjaman_barang" && (
            <div>
              <div className="mb-3 flex items-center justify-between border-b border-[#EAE3D6] pb-2">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#24201B]">
                    4. Daftar Perlengkapan (Halaman 2 Lampiran)
                  </h2>
                  <p className="text-[11px] text-[#6B6257]">
                    Otomatis dicetak pada halaman kedua dengan kop surat lengkap.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addBorrowedItem}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] px-2.5 py-1.5 text-xs font-semibold text-[#232F3E] transition-colors hover:bg-[#EAE3D6]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Barang
                </button>
              </div>

              <div className="space-y-2.5">
                {(form.payload.items ?? []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 rounded-lg border border-[#E6DFD3] bg-[#F8F5EE] p-2.5"
                  >
                    <span className="w-6 text-center text-xs font-bold text-[#6B6257]">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        updateBorrowedItem(idx, "name", e.target.value)
                      }
                      placeholder="Nama barang"
                      className="min-w-0 flex-1 rounded-lg border border-[#D9D1C3] bg-white px-2.5 py-1.5 text-sm text-[#24201B] outline-none focus:border-[#232F3E]"
                    />
                    <input
                      type="text"
                      value={item.quantity}
                      onChange={(e) =>
                        updateBorrowedItem(idx, "quantity", e.target.value)
                      }
                      placeholder="Jumlah"
                      className="w-24 rounded-lg border border-[#D9D1C3] bg-white px-2.5 py-1.5 text-sm text-[#24201B] outline-none focus:border-[#232F3E] sm:w-28"
                    />
                    <button
                      type="button"
                      onClick={() => removeBorrowedItem(idx)}
                      className="rounded-lg p-1.5 text-[#8C8275] transition-colors hover:bg-[#FAF0F1] hover:text-[#7D212B]"
                      aria-label="Hapus baris barang"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Custom Lampiran untuk Peminjaman Ruangan & Undangan */}
          {activeCategory.supportsCustomAttachment && (
            <div className="rounded-xl border border-[#DDD5C7] bg-[#FAF7F0] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#24201B]">
                    4. Isi Lampiran Tambahan (Halaman 2)
                  </h2>
                  <p className="text-[11px] text-[#6B6257]">
                    Aktifkan untuk menambahkan daftar ruangan, rundown acara,
                    atau daftar undangan.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#232F3E]">
                  <input
                    type="checkbox"
                    checked={customAtt.enabled}
                    onChange={(e) =>
                      updateCustomAttachment({ enabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#232F3E]"
                  />
                  Sertakan Lampiran
                </label>
              </div>

              {customAtt.enabled && (
                <div className="mt-4 space-y-3 border-t border-[#E6DFD3] pt-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#574F46]">
                      Judul Lampiran
                    </label>
                    <input
                      type="text"
                      value={customAtt.title}
                      onChange={(e) =>
                        updateCustomAttachment({ title: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#574F46]">
                      Keterangan / Catatan Teks Bebas (Opsional)
                    </label>
                    <textarea
                      rows={2}
                      value={customAtt.description ?? ""}
                      onChange={(e) =>
                        updateCustomAttachment({ description: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#574F46]">
                        Judul Kolom 1 Tabel
                      </label>
                      <input
                        type="text"
                        value={customAtt.col1Label}
                        onChange={(e) =>
                          updateCustomAttachment({ col1Label: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#574F46]">
                        Judul Kolom 2 Tabel
                      </label>
                      <input
                        type="text"
                        value={customAtt.col2Label}
                        onChange={(e) =>
                          updateCustomAttachment({ col2Label: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#574F46]">
                        Baris Tabel Lampiran
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCustomAttachment({
                            rows: [...customAtt.rows, { col1: "", col2: "" }],
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#D9D1C3] bg-white px-2 py-1 text-[11px] font-semibold text-[#232F3E] hover:bg-[#EFE9DC]"
                      >
                        <Plus className="h-3 w-3" />
                        Tambah Baris
                      </button>
                    </div>

                    {customAtt.rows.map((r, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 rounded-lg border border-[#E6DFD3] bg-white p-2"
                      >
                        <span className="w-5 text-center text-xs font-bold text-[#6B6257]">
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          value={r.col1}
                          placeholder={customAtt.col1Label}
                          onChange={(e) => {
                            const next = customAtt.rows.map((row, i) =>
                              i === idx ? { ...row, col1: e.target.value } : row
                            );
                            updateCustomAttachment({ rows: next });
                          }}
                          className="min-w-0 flex-1 rounded border border-[#D9D1C3] px-2 py-1 text-xs outline-none focus:border-[#232F3E]"
                        />
                        <input
                          type="text"
                          value={r.col2}
                          placeholder={customAtt.col2Label}
                          onChange={(e) => {
                            const next = customAtt.rows.map((row, i) =>
                              i === idx ? { ...row, col2: e.target.value } : row
                            );
                            updateCustomAttachment({ rows: next });
                          }}
                          className="min-w-0 flex-1 rounded border border-[#D9D1C3] px-2 py-1 text-xs outline-none focus:border-[#232F3E]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateCustomAttachment({
                              rows: customAtt.rows.filter((_, i) => i !== idx),
                            })
                          }
                          className="rounded p-1 text-[#8C8275] hover:bg-[#FAF0F1] hover:text-[#7D212B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Builder RAB untuk Permohonan Pencairan Dana */}
          {form.category === "pencairan_dana" && (
            <div className="space-y-4 rounded-xl border border-[#DDD5C7] bg-[#FAF7F0] p-4">
              <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-2">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#24201B]">
                    4. Lampiran Rencana Anggaran Dana (RAB)
                  </h2>
                  <p className="text-[11px] text-[#6B6257]">
                    Total Pengeluaran: <strong>{formatRupiah(totalRabExpense)}</strong>{" "}
                    | Pemasukan: <strong>{formatRupiah(totalRabIncome)}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateBudgetPlan({
                      expenseSections: [
                        ...rab.expenseSections,
                        {
                          title: "SIE BARU",
                          items: [
                            { description: "", qty: 1, unitPrice: 0 },
                          ],
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded border border-[#D9D1C3] bg-white px-2.5 py-1 text-xs font-semibold text-[#232F3E] hover:bg-[#EFE9DC]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Seksi
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Subjudul RAB (Mis. MAKRAB HIMAKOM 2026)
                </label>
                <input
                  type="text"
                  value={rab.subtitle}
                  onChange={(e) =>
                    updateBudgetPlan({ subtitle: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              {/* Seksi Pengeluaran */}
              <div className="space-y-3">
                {rab.expenseSections.map((sec, sIdx) => (
                  <div
                    key={sIdx}
                    className="rounded-lg border border-[#D9D1C3] bg-white p-3"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) => {
                          const next = rab.expenseSections.map((s, i) =>
                            i === sIdx ? { ...s, title: e.target.value } : s
                          );
                          updateBudgetPlan({ expenseSections: next });
                        }}
                        placeholder="Nama Seksi (mis. SIE ACARA)"
                        className="flex-1 rounded border border-[#D9D1C3] bg-[#F8F5EE] px-2.5 py-1 text-xs font-bold uppercase outline-none focus:border-[#232F3E]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = rab.expenseSections.map((s, i) =>
                            i === sIdx
                              ? {
                                  ...s,
                                  items: [
                                    ...s.items,
                                    { description: "", qty: 1, unitPrice: 0 },
                                  ],
                                }
                              : s
                          );
                          updateBudgetPlan({ expenseSections: next });
                        }}
                        className="inline-flex items-center gap-1 rounded border border-[#D9D1C3] px-2 py-1 text-[11px] font-semibold text-[#232F3E] hover:bg-[#F3EFE6]"
                      >
                        <Plus className="h-3 w-3" />
                        Item
                      </button>
                      {rab.expenseSections.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateBudgetPlan({
                              expenseSections: rab.expenseSections.filter(
                                (_, i) => i !== sIdx
                              ),
                            })
                          }
                          className="rounded p-1 text-[#8C8275] hover:bg-[#FAF0F1] hover:text-[#7D212B]"
                          title="Hapus Seksi"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {sec.items.map((it, iIdx) => (
                        <div
                          key={iIdx}
                          className="grid grid-cols-[1fr_64px_96px_28px] items-center gap-1.5"
                        >
                          <input
                            type="text"
                            placeholder="Keterangan"
                            value={it.description}
                            onChange={(e) => {
                              const next = rab.expenseSections.map((s, si) =>
                                si === sIdx
                                  ? {
                                      ...s,
                                      items: s.items.map((row, ii) =>
                                        ii === iIdx
                                          ? {
                                              ...row,
                                              description: e.target.value,
                                            }
                                          : row
                                      ),
                                    }
                                  : s
                              );
                              updateBudgetPlan({ expenseSections: next });
                            }}
                            className="rounded border border-[#D9D1C3] px-2 py-1 text-xs outline-none focus:border-[#232F3E]"
                          />
                          <input
                            type="number"
                            min={0}
                            placeholder="Qty"
                            value={it.qty}
                            onChange={(e) => {
                              const next = rab.expenseSections.map((s, si) =>
                                si === sIdx
                                  ? {
                                      ...s,
                                      items: s.items.map((row, ii) =>
                                        ii === iIdx
                                          ? {
                                              ...row,
                                              qty: Number(e.target.value) || 0,
                                            }
                                          : row
                                      ),
                                    }
                                  : s
                              );
                              updateBudgetPlan({ expenseSections: next });
                            }}
                            className="rounded border border-[#D9D1C3] px-2 py-1 text-center text-xs outline-none focus:border-[#232F3E]"
                          />
                          <input
                            type="number"
                            min={0}
                            placeholder="Satuan Rp"
                            value={it.unitPrice}
                            onChange={(e) => {
                              const next = rab.expenseSections.map((s, si) =>
                                si === sIdx
                                  ? {
                                      ...s,
                                      items: s.items.map((row, ii) =>
                                        ii === iIdx
                                          ? {
                                              ...row,
                                              unitPrice:
                                                Number(e.target.value) || 0,
                                            }
                                          : row
                                      ),
                                    }
                                  : s
                              );
                              updateBudgetPlan({ expenseSections: next });
                            }}
                            className="rounded border border-[#D9D1C3] px-2 py-1 text-right text-xs outline-none focus:border-[#232F3E]"
                          />
                          <button
                            type="button"
                            disabled={sec.items.length <= 1}
                            onClick={() => {
                              const next = rab.expenseSections.map((s, si) =>
                                si === sIdx
                                  ? {
                                      ...s,
                                      items: s.items.filter(
                                        (_, ii) => ii !== iIdx
                                      ),
                                    }
                                  : s
                              );
                              updateBudgetPlan({ expenseSections: next });
                            }}
                            className="rounded p-1 text-[#8C8275] hover:bg-[#FAF0F1] hover:text-[#7D212B] disabled:opacity-30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pemasukan */}
              <div className="rounded-lg border border-[#D9D1C3] bg-white p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-[#24201B]">
                    PEMASUKAN (Opsional, Halaman 3)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateBudgetPlan({
                        incomeItems: [
                          ...rab.incomeItems,
                          { description: "", total: 0 },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded border border-[#D9D1C3] px-2 py-1 text-[11px] font-semibold text-[#232F3E] hover:bg-[#F3EFE6]"
                  >
                    <Plus className="h-3 w-3" />
                    Tambah Pemasukan
                  </button>
                </div>

                <div className="space-y-1.5">
                  {rab.incomeItems.map((inc, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-[1fr_120px_28px] items-center gap-1.5"
                    >
                      <input
                        type="text"
                        placeholder="Sumber pemasukan (mis. Dana Matriks)"
                        value={inc.description}
                        onChange={(e) => {
                          const next = rab.incomeItems.map((row, i) =>
                            i === idx
                              ? { ...row, description: e.target.value }
                              : row
                          );
                          updateBudgetPlan({ incomeItems: next });
                        }}
                        className="rounded border border-[#D9D1C3] px-2 py-1 text-xs outline-none focus:border-[#232F3E]"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Total Rp"
                        value={inc.total}
                        onChange={(e) => {
                          const next = rab.incomeItems.map((row, i) =>
                            i === idx
                              ? { ...row, total: Number(e.target.value) || 0 }
                              : row
                          );
                          updateBudgetPlan({ incomeItems: next });
                        }}
                        className="rounded border border-[#D9D1C3] px-2 py-1 text-right text-xs outline-none focus:border-[#232F3E]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateBudgetPlan({
                            incomeItems: rab.incomeItems.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="rounded p-1 text-[#8C8275] hover:bg-[#FAF0F1] hover:text-[#7D212B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live A4 Preview */}
        <div
          className={`rounded-xl border border-[#D9D1C3] bg-[#EDE7DB] p-3 sm:p-5 lg:sticky lg:top-20 ${
            mobileTab === "form" ? "hidden lg:block" : "block"
          }`}
        >
          <LetterPaperPreview
            form={form}
            signatories={signatories}
            letterhead={letterhead}
          />
        </div>
      </div>
    </FadeIn>
  );
}
