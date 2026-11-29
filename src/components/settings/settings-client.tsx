"use client";

import React, { useState } from "react";
import { Save, Loader2, Users, Building, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";
import type {
  LetterheadData,
  SignatoryMap,
  SignatoryRecord,
  SignatoryRoleKey,
} from "@/lib/letters/types";

interface SettingsClientProps {
  initialSignatories: SignatoryMap;
  initialLetterhead: LetterheadData;
}

const ROLE_ORDER: Array<{ key: SignatoryRoleKey; label: string }> = [
  { key: "ketua_himakom", label: "Ketua HIMAKOM" },
  { key: "sekretaris", label: "Sekretaris HIMAKOM" },
  { key: "ketua_prodi", label: "Ketua Program Studi RSK" },
  { key: "dekan_fsti", label: "Dekan FSTI" },
];

export function SettingsClient({
  initialSignatories,
  initialLetterhead,
}: SettingsClientProps) {
  const { toast } = useToast();
  const [signatories, setSignatories] =
    useState<SignatoryMap>(initialSignatories);
  const [letterhead, setLetterhead] =
    useState<LetterheadData>(initialLetterhead);
  const [saving, setSaving] = useState(false);

  function updateSignatory(
    key: SignatoryRoleKey,
    patch: Partial<SignatoryRecord>
  ) {
    setSignatories((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        signatories: ROLE_ORDER.map((item) => signatories[item.key]),
        letterhead,
      };

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Gagal menyimpan pengaturan",
          description: data.error || "Periksa kembali data yang diinput.",
          type: "error",
        });
        return;
      }

      setSignatories(data.signatories);
      setLetterhead(data.letterhead);
      toast({
        title: "Pengaturan diperbarui",
        description:
          "Data penandatangan dan kop surat resmi berhasil disimpan ke database.",
        type: "success",
      });
    } catch {
      toast({
        title: "Kesalahan jaringan",
        description: "Tidak dapat menghubungi server saat menyimpan.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Pengaturan Penandatangan & Kop Surat
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Perbarui data pejabat penandatangan tiap pergantian periode
            kepengurusan atau sesuaikan teks kop surat organisasi.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Simpan Pengaturan
        </button>
      </div>

      {/* Penandatangan Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Daftar Pejabat Penandatangan
            </h2>
            <p className="text-xs text-slate-500">
              Data ini otomatis tampil di blok tanda tangan seluruh kategori
              surat.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {ROLE_ORDER.map(({ key, label }) => {
            const sig = signatories[key];
            return (
              <div
                key={key}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                    {label}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Label Jabatan di Surat
                    </label>
                    <input
                      type="text"
                      required
                      value={sig.title}
                      onChange={(e) =>
                        updateSignatory(key, { title: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Nama Lengkap & Gelar
                    </label>
                    <input
                      type="text"
                      required
                      value={sig.name}
                      onChange={(e) =>
                        updateSignatory(key, { name: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Jenis ID
                      </label>
                      <select
                        value={sig.idLabel}
                        onChange={(e) =>
                          updateSignatory(key, {
                            idLabel: e.target.value as "NIM" | "NIK",
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
                      >
                        <option value="NIM">NIM</option>
                        <option value="NIK">NIK</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Nomor {sig.idLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={sig.idNumber}
                        onChange={(e) =>
                          updateSignatory(key, { idNumber: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Kop Surat Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Building className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Konfigurasi Kop Surat & Kota
            </h2>
            <p className="text-xs text-slate-500">
              Logo dapat diganti langsung pada file{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
                public/images/logo-akprind.png
              </code>{" "}
              dan{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
                public/images/logo-himakom.png
              </code>
              .
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Nama Universitas
            </label>
            <input
              type="text"
              required
              value={letterhead.university}
              onChange={(e) =>
                setLetterhead((prev) => ({
                  ...prev,
                  university: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Nama Fakultas
            </label>
            <input
              type="text"
              required
              value={letterhead.faculty}
              onChange={(e) =>
                setLetterhead((prev) => ({ ...prev, faculty: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Nama Program Studi
            </label>
            <input
              type="text"
              required
              value={letterhead.department}
              onChange={(e) =>
                setLetterhead((prev) => ({
                  ...prev,
                  department: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Nama Organisasi
            </label>
            <input
              type="text"
              required
              value={letterhead.organization}
              onChange={(e) =>
                setLetterhead((prev) => ({
                  ...prev,
                  organization: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              E-mail Kop Surat
            </label>
            <input
              type="email"
              required
              value={letterhead.email}
              onChange={(e) =>
                setLetterhead((prev) => ({ ...prev, email: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Kota Penerbitan Surat
            </label>
            <input
              type="text"
              required
              value={letterhead.city}
              onChange={(e) =>
                setLetterhead((prev) => ({ ...prev, city: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </section>
    </form>
  );
}
