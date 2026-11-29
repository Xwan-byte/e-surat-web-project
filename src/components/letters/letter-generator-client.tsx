"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast-provider";
import {
  createDefaultLetterForm,
  LETTER_CATEGORY_LIST,
  LETTER_CATEGORY_REGISTRY,
} from "@/lib/letters/categories";
import {
  buildLetterNumber,
  formatIndonesianCityDate,
  formatIndonesianScheduleDate,
} from "@/lib/letters/format";
import { letterFormSchema } from "@/lib/letters/schemas";
import {
  downloadLetterDocx,
  downloadLetterPdf,
} from "@/lib/letters/download";
import { LetterPaperPreview } from "@/components/letters/letter-paper-preview";
import type {
  LetterCategoryId,
  LetterFormValues,
  LetterheadData,
  SignatoryMap,
} from "@/lib/letters/types";

interface LetterGeneratorClientProps {
  initialForm: LetterFormValues;
  isEditMode: boolean;
  signatories: SignatoryMap;
  letterhead: LetterheadData;
}

const SALUTATION_PRESETS = ["Bapak", "Ibu", "Bapak/Ibu", "Saudara/i"];

export function LetterGeneratorClient({
  initialForm,
  isEditMode,
  signatories,
  letterhead,
}: LetterGeneratorClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState<LetterFormValues>(initialForm);
  const [autoSyncNumber, setAutoSyncNumber] = useState<boolean>(!isEditMode);
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");
  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [savedId, setSavedId] = useState<string | undefined>(initialForm.id);

  const activeCategory = LETTER_CATEGORY_REGISTRY[form.category];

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
    const defaults = createDefaultLetterForm(nextCategory, form.sequenceNumber);

    setForm((prev) => ({
      ...prev,
      category: nextCategory,
      attachment: nextCfg.defaultAttachment,
      subject: nextCfg.defaultSubject,
      recipient: nextCfg.defaultRecipient,
      activityTime: prev.activityTime || defaults.activityTime,
      activityPlace: prev.activityPlace || defaults.activityPlace,
      payload: defaults.payload,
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
    setForm((prev) => {
      const current = prev.payload.items ?? [];
      return {
        ...prev,
        payload: {
          ...prev.payload,
          items: [...current, { name: "", quantity: "" }],
        },
      };
    });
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

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href={savedId ? "/riwayat" : "/dashboard"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50"
            title="Kembali"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
              {savedId ? "Edit Surat Resmi" : "Generator Surat Resmi"}
            </h1>
            <p className="text-xs text-slate-500">
              {activeCategory.label} •{" "}
              {activeCategory.hasAttachmentPage
                ? "2 Halaman (Surat + Lampiran Barang)"
                : "1 Halaman A4"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60 sm:text-sm"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {savedId ? "Simpan Perubahan" : "Simpan ke Riwayat"}
          </button>

          <button
            type="button"
            disabled={exportingPdf}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-60 sm:text-sm"
          >
            {exportingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4" />
            )}
            Export PDF
          </button>

          <button
            type="button"
            disabled={exportingDocx}
            onClick={handleDownloadDocx}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-800 disabled:opacity-60 sm:text-sm"
          >
            {exportingDocx ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            Export DOCX
          </button>
        </div>
      </div>

      {/* Category Selector */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {LETTER_CATEGORY_LIST.map((cat) => {
          const active = cat.id === form.category;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySwitch(cat.id)}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <p className="text-xs font-bold">{cat.shortLabel}</p>
              <p
                className={`mt-0.5 line-clamp-1 text-[11px] ${
                  active ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {cat.hasAttachmentPage ? "Otomatis 2 Halaman" : "Format Standar A4"}
              </p>
            </button>
          );
        })}
      </div>

      {/* Mobile Tab Toggle */}
      <div className="flex rounded-xl border border-slate-200 bg-white p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("form")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
            mobileTab === "form"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <PenLine className="h-4 w-4" />
          Formulir Input
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
            mobileTab === "preview"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:text-slate-900"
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
          className={`space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs ${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Penomoran & Tanggal */}
          <div>
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">
                1. Penomoran & Metadata Surat
              </h2>
              <button
                type="button"
                onClick={handleRegenerateNumber}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                <RefreshCw className="h-3 w-3" />
                Auto Nomor
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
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
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Kode Pengurus / Panitia
                </label>
                <input
                  type="text"
                  value={form.unitCode}
                  onChange={(e) => updateFields({ unitCode: e.target.value })}
                  placeholder="Sekretaris / Pan-MAKRAB"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Tanggal Surat
                </label>
                <input
                  type="date"
                  value={form.letterDate}
                  onChange={(e) => updateFields({ letterDate: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  Nomor Surat Lengkap (Bisa Edit Manual)
                </label>
                <span className="text-[11px] text-slate-500">
                  {formatIndonesianCityDate(letterhead.city, form.letterDate)}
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
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Perihal (Hal)
                </label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => updateFields({ subject: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Lampiran (Lamp)
                </label>
                <input
                  type="text"
                  value={form.attachment}
                  onChange={(e) => updateFields({ attachment: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Tujuan Yth. (Multi-baris)
              </label>
              <textarea
                rows={3}
                value={form.recipient}
                onChange={(e) => updateFields({ recipient: e.target.value })}
                placeholder={activeCategory.recipientPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Detail Kegiatan */}
          <div>
            <h2 className="mb-3 border-b border-slate-100 pb-2 text-sm font-bold text-slate-900">
              2. Detail Kegiatan & Pelaksanaan
            </h2>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Nama Kegiatan
                </label>
                <input
                  type="text"
                  value={form.activityName}
                  onChange={(e) =>
                    updateFields({ activityName: e.target.value })
                  }
                  placeholder="Contoh: Malam Keakraban (MAKRAB) RSK 2026"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              {/* Category-specific fields */}
              {form.category === "peminjaman_ruangan" && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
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
                    placeholder="Contoh: Ruang Sharing Section"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
              )}

              {form.category === "undangan" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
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
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            form.payload.salutation === preset
                              ? "border-blue-600 bg-blue-50 text-blue-800"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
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
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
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
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                    />
                  </div>
                </>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-700">
                      Hari / Tanggal Pelaksanaan
                    </label>
                  </div>
                  <input
                    type="date"
                    value={form.activityDate}
                    onChange={(e) =>
                      updateFields({ activityDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                  />
                  <p className="mt-1 text-[11px] font-medium text-blue-700">
                    {formatIndonesianScheduleDate(form.activityDate)}
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Waktu Pelaksanaan
                  </label>
                  <input
                    type="text"
                    value={form.activityTime}
                    onChange={(e) =>
                      updateFields({ activityTime: e.target.value })
                    }
                    placeholder={activeCategory.activityTimePlaceholder}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Tempat Pelaksanaan
                </label>
                <input
                  type="text"
                  value={form.activityPlace}
                  onChange={(e) =>
                    updateFields({ activityPlace: e.target.value })
                  }
                  placeholder={activeCategory.activityPlacePlaceholder}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Borrowed Items for Peminjaman Barang */}
          {form.category === "peminjaman_barang" && (
            <div>
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    3. Daftar Perlengkapan (Halaman 2 Lampiran)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Otomatis dicetak pada halaman kedua dengan kop surat lengkap.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addBorrowedItem}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Barang
                </button>
              </div>

              <div className="space-y-2.5">
                {(form.payload.items ?? []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                  >
                    <span className="w-6 text-center text-xs font-bold text-slate-500">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        updateBorrowedItem(idx, "name", e.target.value)
                      }
                      placeholder="Nama barang (mis. Sound System)"
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-blue-600"
                    />
                    <input
                      type="text"
                      value={item.quantity}
                      onChange={(e) =>
                        updateBorrowedItem(idx, "quantity", e.target.value)
                      }
                      placeholder="Jumlah (mis. 2 Unit)"
                      className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-blue-600 sm:w-32"
                    />
                    <button
                      type="button"
                      onClick={() => removeBorrowedItem(idx)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Hapus baris barang"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Live A4 Preview */}
        <div
          className={`rounded-2xl border border-slate-200 bg-slate-100/80 p-3 sm:p-5 lg:sticky lg:top-20 ${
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
    </div>
  );
}
