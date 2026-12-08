import type {
  BudgetPlanData,
  CustomAttachmentData,
  LetterCategoryId,
  LetterFormValues,
  LetterScope,
} from "./types";
import { buildLetterNumber, toInputDateString } from "./format";

export interface LetterCategoryConfig {
  id: LetterCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  defaultUnitCode: string;
  defaultAttachment: string;
  defaultSubject: string;
  subjectEditable: boolean;
  defaultRecipient: string;
  recipientPlaceholder: string;
  activityTimePlaceholder: string;
  activityPlacePlaceholder: string;
  hasAttachmentPage: boolean;
  supportsCustomAttachment: boolean;
  headerOrder: Array<"No" | "Lamp" | "Hal">;
}

export const LETTER_CATEGORY_REGISTRY: Record<
  LetterCategoryId,
  LetterCategoryConfig
> = {
  izin_kegiatan: {
    id: "izin_kegiatan",
    label: "Surat Permohonan Izin Kegiatan",
    shortLabel: "Izin Kegiatan",
    description:
      "Pengajuan izin pelaksanaan program kerja kepada pimpinan universitas/fakultas.",
    badgeClass: "bg-[#EEF2F6] text-[#23384D] border-[#C8D3DF]",
    defaultUnitCode: "Sekretaris",
    defaultAttachment: "-",
    defaultSubject: "Permohonan Izin Kegiatan",
    subjectEditable: true,
    defaultRecipient:
      "Prof. Dr. Anak Agung Putu Susastriawan, S.T., M.Tech.\nWakil Rektor I Universitas AKPRIND Indonesia",
    recipientPlaceholder:
      "Prof. Dr. Anak Agung Putu Susastriawan, S.T., M.Tech.\nWakil Rektor I Universitas AKPRIND Indonesia",
    activityTimePlaceholder: "16.30-21.00 WIB",
    activityPlacePlaceholder: "Auditorium Universitas AKPRIND Indonesia",
    hasAttachmentPage: false,
    supportsCustomAttachment: false,
    headerOrder: ["No", "Lamp", "Hal"],
  },
  peminjaman_ruangan: {
    id: "peminjaman_ruangan",
    label: "Surat Permohonan Peminjaman Ruangan",
    shortLabel: "Peminjaman Ruangan",
    description:
      "Permohonan peminjaman ruang kampus (DA2KA / DASP) dengan opsi lampiran tambahan.",
    badgeClass: "bg-[#F4EFE6] text-[#5C4524] border-[#DCD0BA]",
    defaultUnitCode: "Sekretaris",
    defaultAttachment: "-",
    defaultSubject: "Permohonan Peminjaman Ruangan",
    subjectEditable: true,
    defaultRecipient: "Kepala DA2KA\nUniversitas AKPRIND Indonesia",
    recipientPlaceholder: "Kepala DA2KA\nUniversitas AKPRIND Indonesia",
    activityTimePlaceholder: "16.30-21.00 WIB",
    activityPlacePlaceholder:
      "Ruang Sharing Section Universitas AKPRIND Indonesia",
    hasAttachmentPage: false,
    supportsCustomAttachment: true,
    headerOrder: ["No", "Lamp", "Hal"],
  },
  peminjaman_barang: {
    id: "peminjaman_barang",
    label: "Surat Permohonan Peminjaman Barang",
    shortLabel: "Peminjaman Barang",
    description:
      "Permohonan peminjaman perlengkapan otomatis 2 halaman dengan lampiran tabel barang.",
    badgeClass: "bg-[#F9EFE8] text-[#7A3E1D] border-[#E4CBB8]",
    defaultUnitCode: "Sekretaris",
    defaultAttachment: "1 Lembar",
    defaultSubject: "Permohonan Peminjaman Barang",
    subjectEditable: true,
    defaultRecipient:
      "Kepala Direktorat Aset dan Sarana Prasarana\nUniversitas AKPRIND Indonesia",
    recipientPlaceholder:
      "Kepala Direktorat Aset dan Sarana Prasarana\nUniversitas AKPRIND Indonesia",
    activityTimePlaceholder: "08.00-17.00 WIB",
    activityPlacePlaceholder:
      "Lapangan Kampus 1 Universitas AKPRIND Indonesia",
    hasAttachmentPage: true,
    supportsCustomAttachment: false,
    headerOrder: ["No", "Lamp", "Hal"],
  },
  undangan: {
    id: "undangan",
    label: "Surat Undangan",
    shortLabel: "Undangan",
    description:
      "Undangan resmi kegiatan/audiensi dengan opsi lampiran susunan acara atau daftar tamu.",
    badgeClass: "bg-[#EDF4EE] text-[#264A32] border-[#C4DACB]",
    defaultUnitCode: "Sekretaris",
    defaultAttachment: "-",
    defaultSubject: "Undangan",
    subjectEditable: true,
    defaultRecipient:
      "Joko Triyono, S.Kom., M.Cs.\nKetua Program Studi Rekayasa Sistem Komputer\nUniversitas AKPRIND Indonesia",
    recipientPlaceholder:
      "Joko Triyono, S.Kom., M.Cs.\nKetua Program Studi Rekayasa Sistem Komputer\nUniversitas AKPRIND Indonesia",
    activityTimePlaceholder: "16.00 WIB s/d Selesai",
    activityPlacePlaceholder: "Ruang Rapat FSTI Universitas AKPRIND Indonesia",
    hasAttachmentPage: false,
    supportsCustomAttachment: true,
    headerOrder: ["No", "Hal", "Lamp"],
  },
  pencairan_dana: {
    id: "pencairan_dana",
    label: "Surat Permohonan Pencairan Dana",
    shortLabel: "Pencairan Dana",
    description:
      "Permohonan pencairan dana kegiatan lengkap dengan lampiran Rencana Anggaran Dana (RAB).",
    badgeClass: "bg-[#F7ECF0] text-[#6B1D2F] border-[#DFC0C9]",
    defaultUnitCode: "Pan-Makrab",
    defaultAttachment: "1 Lembar",
    defaultSubject: "Permohonan Pencairan Dana",
    subjectEditable: true,
    defaultRecipient:
      "Ketua Program Studi Rekayasa Sistem Komputer\nUniversitas AKPRIND Indonesia",
    recipientPlaceholder:
      "Ketua Program Studi Rekayasa Sistem Komputer\nUniversitas AKPRIND Indonesia",
    activityTimePlaceholder: "",
    activityPlacePlaceholder: "",
    hasAttachmentPage: true,
    supportsCustomAttachment: false,
    headerOrder: ["No", "Lamp", "Hal"],
  },
};

export const LETTER_CATEGORY_LIST = Object.values(LETTER_CATEGORY_REGISTRY);

export function createDefaultCustomAttachment(
  category: LetterCategoryId
): CustomAttachmentData {
  if (category === "peminjaman_ruangan") {
    return {
      enabled: false,
      title: "DAFTAR RUANGAN & KEPERLUAN PEMINJAMAN",
      description: "",
      col1Label: "Nama Ruangan / Fasilitas",
      col2Label: "Keterangan Penggunaan",
      rows: [
        {
          col1: "Ruang Sidang 1",
          col2: "Pembukaan & Sesi Materi Utama",
        },
      ],
    };
  }
  return {
    enabled: false,
    title: "SUSUNAN ACARA KEGIATAN",
    description: "",
    col1Label: "Waktu",
    col2Label: "Agenda Acara",
    rows: [
      { col1: "16.00 - 16.15 WIB", col2: "Pembukaan & Sambutan" },
      { col1: "16.15 - 17.30 WIB", col2: "Acara Inti & Diskusi" },
    ],
  };
}

export function createDefaultBudgetPlan(): BudgetPlanData {
  return {
    subtitle: "KEGIATAN HIMAKOM 2026",
    requestedAmountText: "Rp. 500.000,00,-",
    expenseSections: [
      {
        title: "KESEKRETARIATAN",
        items: [{ description: "Print + Jilid", qty: 10, unitPrice: 10000 }],
      },
      {
        title: "SIE ACARA",
        items: [{ description: "Perlengkapan Acara", qty: 1, unitPrice: 200000 }],
      },
    ],
    incomeItems: [
      { description: "Dana Matriks", total: 200000 },
      { description: "Uang Kas", total: 100000 },
    ],
  };
}

export function createDefaultLetterForm(
  category: LetterCategoryId,
  nextSequence = 1,
  scope: LetterScope = "HIMAKOM",
  defaultCommitteeName?: string | null
): LetterFormValues {
  const cfg = LETTER_CATEGORY_REGISTRY[category];
  const today = toInputDateString(new Date());
  const committeeUpper = (defaultCommitteeName || "PANITIA MAKRAB")
    .trim()
    .toUpperCase();
  const committeeTitle =
    committeeUpper
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/\bMakrab\b/i, "MAKRAB") || "Panitia Pelaksana";

  const unitCode =
    scope === "PANITIA"
      ? committeeUpper.replace(/\s+/g, "-").replace(/^PANITIA-/i, "Pan-")
      : cfg.defaultUnitCode;

  const signatureHeaderText =
    scope === "PANITIA"
      ? `${committeeTitle}\nHimpunan Mahasiswa Rekayasa Sistem Komputer\nUniversitas AKPRIND Indonesia`
      : "Himpunan Mahasiswa Rekayasa Sistem Komputer\nUniversitas AKPRIND Indonesia";

  const recipient =
    scope === "PANITIA" && category === "peminjaman_ruangan"
      ? "Kepala DASP\nUniversitas AKPRIND Indonesia"
      : cfg.defaultRecipient;

  return {
    scope,
    category,
    sequenceNumber: nextSequence,
    unitCode,
    letterNumber: buildLetterNumber(nextSequence, unitCode, today),
    letterDate: today,
    attachment: cfg.defaultAttachment,
    subject: cfg.defaultSubject,
    recipient,
    activityName: "",
    activityDate: today,
    activityTime: cfg.activityTimePlaceholder,
    activityPlace: cfg.activityPlacePlaceholder,
    payload: {
      signatureHeaderText,
      letterheadOverrides:
        scope === "PANITIA"
          ? {
              committeeLine: committeeUpper,
            }
          : undefined,
      committeeOverrides:
        scope === "PANITIA"
          ? {
              ketuaPanitiaName: "Ragheskya Allisha Firnanda",
              ketuaPanitiaNim: "251.07.7003",
              sekretarisPanitiaName: "Adi Kurniawan",
              sekretarisPanitiaNim: "231.07.7004",
            }
          : undefined,
      ...(category === "peminjaman_ruangan"
        ? {
            roomName: "Ruang Sharing Section",
            customAttachment: createDefaultCustomAttachment("peminjaman_ruangan"),
          }
        : {}),
      ...(category === "peminjaman_barang"
        ? {
            items: [
              { name: "Sound/Speaker Bluetooth (Warna Hitam)", quantity: "1" },
              { name: "Mic", quantity: "1" },
            ],
          }
        : {}),
      ...(category === "undangan"
        ? {
            salutation: "Bapak",
            invitationPurpose:
              "mendengarkan serta menanggapi secara langsung aspirasi mahasiswa Rekayasa Sistem Komputer",
            customAttachment: createDefaultCustomAttachment("undangan"),
          }
        : {}),
      ...(category === "pencairan_dana"
        ? {
            budgetPlan: createDefaultBudgetPlan(),
          }
        : {}),
    },
  };
}
