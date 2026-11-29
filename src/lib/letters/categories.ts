import type { LetterCategoryId, LetterFormValues } from "./types";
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
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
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
    headerOrder: ["No", "Lamp", "Hal"],
  },
  peminjaman_ruangan: {
    id: "peminjaman_ruangan",
    label: "Surat Permohonan Peminjaman Ruangan",
    shortLabel: "Peminjaman Ruangan",
    description:
      "Permohonan peminjaman ruang kampus (DA2KA) untuk keperluan kegiatan HIMAKOM.",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    defaultUnitCode: "Sekretaris",
    defaultAttachment: "-",
    defaultSubject: "Permohonan Peminjaman Ruangan",
    subjectEditable: true,
    defaultRecipient: "Kepala DA2KA\nUniversitas AKPRIND Indonesia",
    recipientPlaceholder: "Kepala DA2KA\nUniversitas AKPRIND Indonesia",
    activityTimePlaceholder: "16.30-21.00 WIB",
    activityPlacePlaceholder: "Ruang Sharing Section Universitas AKPRIND Indonesia",
    hasAttachmentPage: false,
    headerOrder: ["No", "Lamp", "Hal"],
  },
  peminjaman_barang: {
    id: "peminjaman_barang",
    label: "Surat Permohonan Peminjaman Barang",
    shortLabel: "Peminjaman Barang",
    description:
      "Permohonan peminjaman perlengkapan otomatis 2 halaman dengan lampiran tabel barang.",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    defaultUnitCode: "Sekretaris",
    defaultAttachment: "1 Lembar",
    defaultSubject: "Permohonan Peminjaman Barang",
    subjectEditable: true,
    defaultRecipient:
      "Kepala Direktorat Aset dan Sarana Prasarana\nUniversitas AKPRIND Indonesia",
    recipientPlaceholder:
      "Kepala Direktorat Aset dan Sarana Prasarana\nUniversitas AKPRIND Indonesia",
    activityTimePlaceholder: "08.00-17.00 WIB",
    activityPlacePlaceholder: "Lapangan Kampus 1 Universitas AKPRIND Indonesia",
    hasAttachmentPage: true,
    headerOrder: ["No", "Lamp", "Hal"],
  },
  undangan: {
    id: "undangan",
    label: "Surat Undangan",
    shortLabel: "Undangan",
    description:
      "Undangan resmi kegiatan/audiensi untuk dosen, pejabat kampus, atau tamu undangan.",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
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
    headerOrder: ["No", "Hal", "Lamp"],
  },
};

export const LETTER_CATEGORY_LIST = Object.values(LETTER_CATEGORY_REGISTRY);

export function createDefaultLetterForm(
  category: LetterCategoryId,
  nextSequence = 1
): LetterFormValues {
  const cfg = LETTER_CATEGORY_REGISTRY[category];
  const today = toInputDateString(new Date());

  return {
    category,
    sequenceNumber: nextSequence,
    unitCode: cfg.defaultUnitCode,
    letterNumber: buildLetterNumber(nextSequence, cfg.defaultUnitCode, today),
    letterDate: today,
    attachment: cfg.defaultAttachment,
    subject: cfg.defaultSubject,
    recipient: cfg.defaultRecipient,
    activityName: "",
    activityDate: today,
    activityTime: cfg.activityTimePlaceholder,
    activityPlace: cfg.activityPlacePlaceholder,
    payload:
      category === "peminjaman_ruangan"
        ? { roomName: "Ruang Sharing Section" }
        : category === "peminjaman_barang"
        ? {
            items: [
              { name: "Sound System & Mic Wireless", quantity: "1 Set" },
              { name: "Proyektor LCD & Layar", quantity: "1 Unit" },
            ],
          }
        : category === "undangan"
        ? {
            salutation: "Bapak",
            invitationPurpose:
              "mendengarkan serta menanggapi secara langsung aspirasi mahasiswa Rekayasa Sistem Komputer",
          }
        : {},
  };
}
