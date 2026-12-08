"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FadeIn, MotionCard } from "@/components/ui/motion-primitives";
import {
  Save,
  Loader2,
  Users,
  Building,
  CheckCircle2,
  Image as ImageIcon,
  Upload,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";
import { AppLogo } from "@/components/ui/app-logo";
import type {
  LetterheadData,
  SignatoryMap,
  SignatoryRecord,
  SignatoryRoleKey,
} from "@/lib/letters/types";

interface SettingsClientProps {
  initialSignatories: SignatoryMap;
  initialLetterhead: LetterheadData;
  isAdmin: boolean;
}

const ROLE_ORDER: Array<{ key: SignatoryRoleKey; label: string }> = [
  { key: "ketua_himakom", label: "Ketua HIMAKOM" },
  { key: "sekretaris", label: "Sekretaris" },
  { key: "ketua_prodi", label: "Ketua Program Studi RSK" },
  { key: "dekan_fsti", label: "Dekan FSTI" },
];

export function SettingsClient({
  initialSignatories,
  initialLetterhead,
  isAdmin,
}: SettingsClientProps) {
  const router = useRouter();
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

  function handleLogoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Format tidak didukung",
        description: "Gunakan gambar PNG, JPG, atau WebP.",
        type: "error",
      });
      return;
    }

    if (file.size > 400 * 1024) {
      toast({
        title: "Ukuran logo terlalu besar",
        description: "Maksimal ukuran file gambar adalah 400 KB.",
        type: "error",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLetterhead((prev) => ({
          ...prev,
          appLogoDataUrl: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        signatories: ROLE_ORDER.map((item) => signatories[item.key]),
        letterhead: {
          university: letterhead.university,
          faculty: letterhead.faculty,
          department: letterhead.department,
          organization: letterhead.organization,
          email: letterhead.email,
          city: letterhead.city,
          appLogoDataUrl: letterhead.appLogoDataUrl ?? "",
        },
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
      router.refresh();
      toast({
        title: "Pengaturan diperbarui",
        description:
          "Data penandatangan, kop surat, dan logo aplikasi berhasil disimpan.",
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

  const inputClass =
    "w-full rounded-lg border border-[#D9D1C3] bg-white px-3 py-2 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E]";

  return (
    <FadeIn>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DDD5C7] pb-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#24201B]">
              Pengaturan Pejabat, Kop Surat & Logo
            </h1>
            <p className="mt-1 text-sm text-[#6B6257]">
              Perbarui pejabat penandatangan, kop surat HIMAKOM, serta logo
              aplikasi yang tampil di halaman Login dan Header Dashboard.
            </p>
          </div>

          {isAdmin ? (
            <motion.button
              type="submit"
              disabled={saving}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#232F3E] px-5 py-2.5 text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan Pengaturan
            </motion.button>
          ) : (
            <span className="inline-flex items-center rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] px-3 py-2 text-xs font-semibold text-[#6B6257]">
              Mode Baca (Khusus Sekretaris Umum)
            </span>
          )}
        </div>

        {/* Logo Login & Dashboard */}
        <section className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-3 border-b border-[#EAE3D6] pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] text-[#232F3E]">
              <ImageIcon className="h-5 w-5 text-[#7A6030]" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#24201B]">
                Logo Tampilan Login & Header Dashboard
              </h2>
              <p className="text-xs text-[#6B6257]">
                Mengganti ikon kotak pada halaman Login, Daftar Akun, dan Navbar
                Dashboard (maks. 400 KB, PNG/JPG/WebP).
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4 rounded-xl border border-[#DDD5C7] bg-[#F8F5EE] p-4">
              <div className="text-center">
                <AppLogo logoDataUrl={letterhead.appLogoDataUrl} size="lg" />
                <span className="text-[11px] font-medium text-[#6B6257]">
                  Tampilan Login
                </span>
              </div>
              <div className="h-12 w-px bg-[#DDD5C7]" />
              <div className="flex items-center gap-2.5">
                <AppLogo logoDataUrl={letterhead.appLogoDataUrl} size="sm" />
                <div>
                  <p className="font-display text-sm font-bold text-[#24201B]">
                    E-Surat HIMAKOM
                  </p>
                  <p className="text-[11px] text-[#6B6257]">Tampilan Navbar</p>
                </div>
              </div>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#232F3E] bg-[#232F3E] px-4 py-2 text-xs font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]">
                  <Upload className="h-4 w-4" />
                  Pilih File Logo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoFileChange}
                    className="hidden"
                  />
                </label>

                {letterhead.appLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setLetterhead((prev) => ({
                        ...prev,
                        appLogoDataUrl: null,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] px-3.5 py-2 text-xs font-semibold text-[#4A433B] transition-colors hover:bg-[#EFE9DC]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset ke Ikon Default
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Penandatangan Section */}
        <section className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-3 border-b border-[#EAE3D6] pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] text-[#232F3E]">
              <Users className="h-5 w-5 text-[#7A6030]" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#24201B]">
                Daftar Pejabat Penandatangan Utama
              </h2>
              <p className="text-xs text-[#6B6257]">
                Data ini otomatis tampil di blok tanda tangan seluruh kategori
                surat.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {ROLE_ORDER.map(({ key, label }) => {
              const sig = signatories[key];
              return (
                <MotionCard
                  key={key}
                  className="rounded-xl border border-[#DDD5C7] bg-[#F8F5EE] p-4"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-[#E6DFD3] pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5C1D24]">
                      {label}
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-[#2E6240]" />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#574F46]">
                        Label Jabatan di Surat (Bisa Enter untuk baris baru)
                      </label>
                      <textarea
                        rows={2}
                        required
                        disabled={!isAdmin}
                        value={sig.title}
                        onChange={(e) =>
                          updateSignatory(key, { title: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#574F46]">
                        Nama Lengkap & Gelar
                      </label>
                      <input
                        type="text"
                        required
                        disabled={!isAdmin}
                        value={sig.name}
                        onChange={(e) =>
                          updateSignatory(key, { name: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#574F46]">
                          Jenis ID
                        </label>
                        <select
                          disabled={!isAdmin}
                          value={sig.idLabel}
                          onChange={(e) =>
                            updateSignatory(key, {
                              idLabel: e.target.value as "NIM" | "NIK",
                            })
                          }
                          className={inputClass}
                        >
                          <option value="NIM">NIM</option>
                          <option value="NIK">NIK</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#574F46]">
                          Nomor {sig.idLabel}
                        </label>
                        <input
                          type="text"
                          required
                          disabled={!isAdmin}
                          value={sig.idNumber}
                          onChange={(e) =>
                            updateSignatory(key, { idNumber: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                </MotionCard>
              );
            })}
          </div>
        </section>

        {/* Kop Surat Section */}
        <section className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-3 border-b border-[#EAE3D6] pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D1C3] bg-[#F5F1E8] text-[#232F3E]">
              <Building className="h-5 w-5 text-[#7A6030]" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#24201B]">
                Konfigurasi Kop Surat Default & Kota
              </h2>
              <p className="text-xs text-[#6B6257]">
                Logo resmi dokumen surat berada di{" "}
                <code className="rounded bg-[#EFE9DC] px-1 py-0.5 text-[11px]">
                  public/images/logo-akprind.png
                </code>{" "}
                dan{" "}
                <code className="rounded bg-[#EFE9DC] px-1 py-0.5 text-[11px]">
                  public/images/logo-himakom.png
                </code>
                .
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#574F46]">
                Nama Universitas
              </label>
              <input
                type="text"
                required
                disabled={!isAdmin}
                value={letterhead.university}
                onChange={(e) =>
                  setLetterhead((prev) => ({
                    ...prev,
                    university: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#574F46]">
                Nama Fakultas
              </label>
              <input
                type="text"
                required
                disabled={!isAdmin}
                value={letterhead.faculty}
                onChange={(e) =>
                  setLetterhead((prev) => ({
                    ...prev,
                    faculty: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#574F46]">
                Nama Program Studi
              </label>
              <input
                type="text"
                required
                disabled={!isAdmin}
                value={letterhead.department}
                onChange={(e) =>
                  setLetterhead((prev) => ({
                    ...prev,
                    department: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#574F46]">
                Nama Organisasi
              </label>
              <input
                type="text"
                required
                disabled={!isAdmin}
                value={letterhead.organization}
                onChange={(e) =>
                  setLetterhead((prev) => ({
                    ...prev,
                    organization: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#574F46]">
                E-mail Kop Surat
              </label>
              <input
                type="email"
                required
                disabled={!isAdmin}
                value={letterhead.email}
                onChange={(e) =>
                  setLetterhead((prev) => ({ ...prev, email: e.target.value }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#574F46]">
                Kota Penerbitan Surat
              </label>
              <input
                type="text"
                required
                disabled={!isAdmin}
                value={letterhead.city}
                onChange={(e) =>
                  setLetterhead((prev) => ({ ...prev, city: e.target.value }))
                }
                className={inputClass}
              />
            </div>
          </div>
        </section>
      </form>
    </FadeIn>
  );
}
