import { LETTER_CATEGORY_REGISTRY } from "./categories";
import {
  formatIndonesianCityDate,
  formatIndonesianScheduleDate,
} from "./format";
import type {
  BorrowedItem,
  LetterFormValues,
  LetterheadData,
  SignatoryMap,
  SignatoryRecord,
} from "./types";

export interface TextRunSegment {
  text: string;
  bold?: boolean;
}

export interface SignatureRow {
  columns: Array<{
    prefix?: string;
    signatory: SignatoryRecord;
  }>;
  centered?: boolean;
}

export interface BuiltLetterDocument {
  letterhead: LetterheadData;
  headerFields: Array<{
    label: "No" | "Lamp" | "Hal";
    value: string;
    bold?: boolean;
  }>;
  recipientPrefix: string;
  recipientLines: string[];
  openingSalutation: string;
  bodyParagraph: TextRunSegment[];
  scheduleRows: Array<{ label: string; value: string }>;
  closingParagraph: TextRunSegment[];
  cityDateText: string;
  signatureOrgLines: [string, string];
  signatureRows: SignatureRow[];
  hasAttachmentPage: boolean;
  attachmentItems: BorrowedItem[];
}

export const KOP_SURAT_STYLE = {
  /** Ukuran logo di Kop Surat (dalam px; PDF otomatis dikonversi ke pt) */
  logoSizePx: 85,
  /** Ukuran font seragam untuk ke-4 baris judul Kop Surat (dalam pt) */
  titleFontSizePt: 11,
  /** Ukuran font baris E-mail di Kop Surat (dalam pt) */
  emailFontSizePt: 9,
} as const;

export const DEFAULT_LETTERHEAD: LetterheadData = {
  university: "UNIVERSITAS AKPRIND INDONESIA",
  faculty: "FAKULTAS SAINS DAN TEKNOLOGI INFORMASI",
  department: "PROGRAM STUDI REKAYASA SISTEM KOMPUTER",
  organization: "HIMPUNAN MAHASISWA REKAYASA SISTEM KOMPUTER",
  email: "himakom.akprind@gmail.com",
  city: "Yogyakarta",
};

export const DEFAULT_SIGNATORIES: SignatoryMap = {
  ketua_himakom: {
    roleKey: "ketua_himakom",
    title: "Ketua HIMAKOM",
    name: "Imanuel Calvin Setyawan",
    idLabel: "NIM",
    idNumber: "231.07.7009",
  },
  sekretaris: {
    roleKey: "sekretaris",
    title: "Sekretaris",
    name: "Adi Kurniawan",
    idLabel: "NIM",
    idNumber: "231.07.7004",
  },
  ketua_prodi: {
    roleKey: "ketua_prodi",
    title: "Ketua Program Studi\nRekayasa Sistem Komputer",
    name: "Joko Triyono, S.Kom., M.Cs.",
    idLabel: "NIK",
    idNumber: "89.0867.395.E",
  },
  dekan_fsti: {
    roleKey: "dekan_fsti",
    title: "Dekan Fakultas\nSains dan Teknologi Informasi",
    name: "Dr. Ir. Amir Hamzah, M.T.",
    idLabel: "NIK",
    idNumber: "87.0563.319.E",
  },
};

export function buildLetterDocument(
  form: LetterFormValues,
  signatories: SignatoryMap = DEFAULT_SIGNATORIES,
  letterhead: LetterheadData = DEFAULT_LETTERHEAD
): BuiltLetterDocument {
  const cfg = LETTER_CATEGORY_REGISTRY[form.category];
  const activityName = form.activityName.trim() || "[NAMA KEGIATAN]";

  const headerMap: Record<"No" | "Lamp" | "Hal", string> = {
    No: form.letterNumber || "-",
    Lamp: form.attachment || "-",
    Hal: form.subject || cfg.defaultSubject,
  };

  const headerFields = cfg.headerOrder.map((label) => ({
    label,
    value: headerMap[label],
    bold: label === "Hal",
  }));

  const rawRecipientLines = form.recipient
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const recipientLines =
    rawRecipientLines.length > 0 ? [...rawRecipientLines] : ["[Tujuan Surat]"];

  const lastLine = recipientLines[recipientLines.length - 1] || "";
  if (!/^di\s+/i.test(lastLine)) {
    recipientLines.push("di Tempat");
  }

  const scheduleRows = [
    {
      label: "Hari/Tanggal",
      value: formatIndonesianScheduleDate(form.activityDate),
    },
    {
      label: "Waktu",
      value: form.activityTime.trim() || "-",
    },
    {
      label: "Tempat",
      value: form.activityPlace.trim() || "-",
    },
  ];

  let bodyParagraph: TextRunSegment[] = [];
  let closingParagraph: TextRunSegment[] = [];
  let signatureRows: SignatureRow[] = [];

  switch (form.category) {
    case "izin_kegiatan": {
      bodyParagraph = [
        {
          text: "Puji dan syukur senantiasa kita panjatkan kepada Tuhan Yang Maha Esa atas segala rahmat dan karunia-Nya yang melimpah kepada kita semua. Sehubungan dengan akan diadakannya kegiatan ",
        },
        { text: activityName, bold: true },
        {
          text: ". Maka kami selaku pelaksana bermaksud untuk mengajukan permohonan izin untuk melaksanakan program kerja tersebut akan dilaksanakan pada :",
        },
      ];
      closingParagraph = [
        {
          text: "Demikianlah surat permohonan izin ini kami sampaikan, atas perhatiannya kami ucapkan terima kasih.",
        },
      ];
      signatureRows = [
        {
          columns: [
            { signatory: signatories.ketua_prodi },
            { signatory: signatories.ketua_himakom },
          ],
        },
        {
          centered: true,
          columns: [
            {
              prefix: "Mengetahui,",
              signatory: signatories.dekan_fsti,
            },
          ],
        },
      ];
      break;
    }

    case "peminjaman_ruangan": {
      const roomName = form.payload.roomName?.trim() || "[NAMA RUANGAN]";
      bodyParagraph = [
        {
          text: "Puji dan syukur senantiasa kita panjatkan kepada Tuhan Yang Maha Esa atas segala rahmat dan karunia-Nya yang melimpah kepada kita semua. Sehubungan dengan akan diadakannya kegiatan ",
        },
        { text: activityName, bold: true },
        {
          text: ". Maka kami selaku pelaksana bermaksud untuk mengajukan ",
        },
        { text: `Peminjaman ${roomName}`, bold: true },
        {
          text: ", demi terselenggaranya kegiatan yang akan kami laksanakan. Adapun kegiatan tersebut akan dilaksanakan pada :",
        },
      ];
      closingParagraph = [
        {
          text: "Demikianlah surat permohonan peminjaman ruangan ini disampaikan, atas perhatiannya kami ucapkan terima kasih.",
        },
      ];
      signatureRows = [
        {
          columns: [
            { signatory: signatories.ketua_himakom },
            { signatory: signatories.sekretaris },
          ],
        },
        {
          centered: true,
          columns: [
            {
              prefix: "Mengetahui,",
              signatory: signatories.ketua_prodi,
            },
          ],
        },
      ];
      break;
    }

    case "peminjaman_barang": {
      bodyParagraph = [
        {
          text: "Puji dan syukur senantiasa kita panjatkan kepada Tuhan Yang Maha Esa atas segala rahmat dan karunia-Nya yang melimpah kepada kita semua. Sehubungan dengan akan diadakannya acara ",
        },
        { text: activityName, bold: true },
        {
          text: ". Maka kami selaku pelaksana bermaksud untuk mengajukan ",
        },
        { text: "Peminjaman Barang", bold: true },
        {
          text: ", demi terselenggaranya kegiatan yang akan kami laksanakan. Adapun kegiatan tersebut akan dilaksanakan pada :",
        },
      ];
      closingParagraph = [
        {
          text: "Demikianlah surat permohonan peminjaman barang ini disampaikan, atas perhatiannya kami ucapkan terima kasih.",
        },
      ];
      signatureRows = [
        {
          columns: [
            { signatory: signatories.ketua_himakom },
            { signatory: signatories.sekretaris },
          ],
        },
        {
          centered: true,
          columns: [
            {
              prefix: "Mengetahui,",
              signatory: signatories.ketua_prodi,
            },
          ],
        },
      ];
      break;
    }

    case "undangan": {
      const salutation = form.payload.salutation?.trim() || "Bapak/Ibu";
      const purpose =
        form.payload.invitationPurpose?.trim() ||
        "[keterangan/tujuan mengundang]";
      bodyParagraph = [
        {
          text: "Puji dan syukur senantiasa kita panjatkan kepada Tuhan Yang Maha Esa atas segala rahmat dan karunia-Nya yang melimpah kepada kita semua. Sehubungan dengan akan diadakannya acara ",
        },
        { text: activityName, bold: true },
        {
          text: `. Maka kami mengharapkan kehadiran ${salutation} untuk ${purpose} dalam acara tersebut. Adapun acara tersebut akan dilaksanakan pada :`,
        },
      ];
      closingParagraph = [
        {
          text: `Demikian surat undangan ini kami sampaikan, atas perhatian dan kehadiran ${salutation.toLowerCase()} kami ucapkan terima kasih.`,
        },
      ];
      signatureRows = [
        {
          columns: [
            { signatory: signatories.ketua_himakom },
            { signatory: signatories.sekretaris },
          ],
        },
      ];
      break;
    }
  }

  return {
    letterhead,
    headerFields,
    recipientPrefix: "Yth.",
    recipientLines,
    openingSalutation: "Dengan Hormat,",
    bodyParagraph,
    scheduleRows,
    closingParagraph,
    cityDateText: formatIndonesianCityDate(letterhead.city, form.letterDate),
    signatureOrgLines: [
      "Himpunan Mahasiswa Rekayasa Sistem Komputer",
      "Universitas AKPRIND Indonesia",
    ],
    signatureRows,
    hasAttachmentPage: cfg.hasAttachmentPage,
    attachmentItems: form.payload.items ?? [],
  };
}
