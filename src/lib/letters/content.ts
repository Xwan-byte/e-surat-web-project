import { LETTER_CATEGORY_REGISTRY } from "./categories";
import {
  formatIndonesianCityDate,
  formatIndonesianDateRange,
} from "./format";
import type {
  BorrowedItem,
  BudgetPlanData,
  CustomAttachmentData,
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
  groupPrefix?: string; // Misal "Mengetahui," di tengah atas baris 2-kolom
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
  bodyParagraphs: TextRunSegment[][];
  scheduleRows: Array<{ label: string; value: string }>;
  closingParagraph: TextRunSegment[];
  cityDateText: string;
  signatureOrgLines: string[];
  signatureRows: SignatureRow[];
  hasAttachmentPage: boolean;
  attachmentMode: "none" | "barang" | "custom" | "rab";
  attachmentItems: BorrowedItem[];
  customAttachment?: CustomAttachmentData;
  budgetPlan?: BudgetPlanData;
}

export const KOP_SURAT_STYLE = {
  /** Ukuran logo di Kop Surat (dalam px; PDF otomatis dikonversi ke pt) */
  logoSizePx: 88,
  /** Ukuran font seragam untuk ke-4 baris judul Kop Surat (dalam pt) */
  titleFontSizePt: 11,
  /** Ukuran font baris E-mail di Kop Surat (dalam pt) */
  emailFontSizePt: 9.5,
} as const;

export const DEFAULT_LETTERHEAD: LetterheadData = {
  university: "UNIVERSITAS AKPRIND INDONESIA",
  faculty: "FAKULTAS SAINS DAN TEKNOLOGI INFORMASI",
  department: "PROGRAM STUDI REKAYASA SISTEM KOMPUTER",
  organization: "HIMPUNAN MAHASISWA REKAYASA SISTEM KOMPUTER",
  email: "himakom.akprind@gmail.com",
  city: "Yogyakarta",
  appLogoDataUrl: null,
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
  ketua_panitia: {
    roleKey: "ketua_panitia",
    title: "Ketua Panitia",
    name: "Ragheskya Allisha Firnanda",
    idLabel: "NIM",
    idNumber: "251.07.7003",
  },
  sekretaris_panitia: {
    roleKey: "sekretaris_panitia",
    title: "Sekretaris Panitia",
    name: "Adi Kurniawan",
    idLabel: "NIM",
    idNumber: "231.07.7004",
  },
};

export function resolveEffectiveLetterhead(
  base: LetterheadData,
  form: LetterFormValues
): LetterheadData {
  const ov = form.payload?.letterheadOverrides;
  return {
    university: ov?.university?.trim() || base.university,
    faculty: ov?.faculty?.trim() || base.faculty,
    department: ov?.department?.trim() || base.department,
    organization: ov?.organization?.trim() || base.organization,
    committeeLine:
      form.scope === "PANITIA"
        ? ov?.committeeLine?.trim() ?? base.committeeLine ?? ""
        : undefined,
    email: ov?.email?.trim() || base.email,
    city: ov?.city?.trim() || base.city,
    appLogoDataUrl: base.appLogoDataUrl,
  };
}

export function resolveEffectiveSignatories(
  base: SignatoryMap,
  form: LetterFormValues
): SignatoryMap {
  const co = form.payload?.committeeOverrides;
  const ketuaPanitiaBase =
    base.ketua_panitia ?? DEFAULT_SIGNATORIES.ketua_panitia;
  const sekretarisPanitiaBase =
    base.sekretaris_panitia ?? DEFAULT_SIGNATORIES.sekretaris_panitia;

  return {
    ...base,
    ketua_panitia: {
      ...ketuaPanitiaBase,
      name: co?.ketuaPanitiaName?.trim() || ketuaPanitiaBase.name,
      idNumber: co?.ketuaPanitiaNim?.trim() || ketuaPanitiaBase.idNumber,
    },
    sekretaris_panitia: {
      ...sekretarisPanitiaBase,
      name: co?.sekretarisPanitiaName?.trim() || sekretarisPanitiaBase.name,
      idNumber:
        co?.sekretarisPanitiaNim?.trim() || sekretarisPanitiaBase.idNumber,
    },
  };
}

export function buildLetterDocument(
  form: LetterFormValues,
  signatoriesInput: SignatoryMap = DEFAULT_SIGNATORIES,
  letterheadInput: LetterheadData = DEFAULT_LETTERHEAD
): BuiltLetterDocument {
  const cfg = LETTER_CATEGORY_REGISTRY[form.category];
  const letterhead = resolveEffectiveLetterhead(letterheadInput, form);
  const signatories = resolveEffectiveSignatories(signatoriesInput, form);

  const isPanitia = form.scope === "PANITIA";
  const activityName = form.activityName.trim() || "[NAMA KEGIATAN]";
  const formattedActivityDate = formatIndonesianDateRange(
    form.activityDate,
    form.payload?.activityEndDate
  );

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

  const scheduleRows: Array<{ label: string; value: string }> = [];
  if (form.category !== "pencairan_dana") {
    scheduleRows.push({
      label: "Hari, Tanggal",
      value: formattedActivityDate,
    });
    if (form.activityTime.trim()) {
      scheduleRows.push({
        label: "Waktu",
        value: form.activityTime.trim(),
      });
    }
    if (form.activityPlace.trim()) {
      scheduleRows.push({
        label: "Tempat",
        value: form.activityPlace.trim(),
      });
    }
  }

  let bodyParagraphs: TextRunSegment[][] = [];
  let closingParagraph: TextRunSegment[] = [];
  let signatureRows: SignatureRow[] = [];

  switch (form.category) {
    case "izin_kegiatan": {
      bodyParagraphs = [
        [
          {
            text: "Puji dan syukur senantiasa kita panjatkan kepada Tuhan Yang Maha Esa atas segala rahmat dan karunia-Nya yang melimpah kepada kita semua. Sehubungan dengan akan diadakannya ",
          },
          { text: isPanitia ? "acara " : "kegiatan " },
          { text: activityName, bold: true },
          {
            text: `. Maka kami selaku ${
              isPanitia ? "panitia pelaksana" : "pelaksana"
            } bermaksud untuk mengajukan permohonan izin untuk melaksanakan program kerja tersebut akan dilaksanakan pada :`,
          },
        ],
      ];
      closingParagraph = [
        {
          text: "Demikianlah surat permohonan izin ini kami sampaikan, atas perhatiannya kami ucapkan terima kasih.",
        },
      ];
      signatureRows = isPanitia
        ? [
            {
              columns: [
                { signatory: signatories.ketua_himakom },
                { signatory: signatories.ketua_panitia },
              ],
            },
            {
              groupPrefix: "Mengetahui,",
              columns: [
                { signatory: signatories.dekan_fsti },
                { signatory: signatories.ketua_prodi },
              ],
            },
          ]
        : [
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
      bodyParagraphs = [
        [
          {
            text: `Puji dan syukur senantiasa kita panjatkan kepada Tuhan Yang Maha Esa atas segala rahmat dan karunia-Nya yang melimpah kepada kita semua. Sehubungan dengan akan diadakannya ${
              isPanitia ? "acara " : "kegiatan "
            }`,
          },
          { text: activityName, bold: true },
          {
            text: ". Maka kami selaku pelaksana bermaksud untuk mengajukan ",
          },
          { text: `Peminjaman ${roomName}`, bold: true },
          {
            text: ", demi terselenggaranya kegiatan yang akan kami laksanakan. Adapun kegiatan tersebut akan dilaksanakan pada :",
          },
        ],
      ];
      closingParagraph = [
        {
          text: "Demikianlah surat permohonan peminjaman ruangan ini disampaikan, atas perhatiannya kami ucapkan terima kasih.",
        },
      ];
      signatureRows = isPanitia
        ? [
            {
              columns: [
                { signatory: signatories.ketua_himakom },
                { signatory: signatories.ketua_panitia },
              ],
            },
            {
              groupPrefix: "Mengetahui,",
              columns: [
                { signatory: signatories.dekan_fsti },
                { signatory: signatories.ketua_prodi },
              ],
            },
          ]
        : [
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
      bodyParagraphs = [
        [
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
        ],
      ];
      closingParagraph = [
        {
          text: "Demikianlah surat permohonan peminjaman barang ini disampaikan, atas perhatiannya kami ucapkan terima kasih.",
        },
      ];
      signatureRows = isPanitia
        ? [
            {
              columns: [
                { signatory: signatories.ketua_himakom },
                { signatory: signatories.ketua_panitia },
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
          ]
        : [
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
      bodyParagraphs = [
        [
          {
            text: "Puji dan syukur senantiasa kita panjatkan kepada Tuhan Yang Maha Esa atas segala rahmat dan karunia-Nya yang melimpah kepada kita semua. Sehubungan dengan akan diadakannya acara ",
          },
          { text: activityName, bold: true },
          {
            text: `. Maka kami mengharapkan kehadiran ${salutation} untuk ${purpose} dalam acara tersebut. Adapun acara tersebut akan dilaksanakan pada :`,
          },
        ],
      ];
      closingParagraph = [
        {
          text: `Demikian surat undangan ini kami sampaikan, atas perhatian dan kehadiran ${salutation.toLowerCase()} kami ucapkan terima kasih.`,
        },
      ];
      signatureRows = isPanitia
        ? [
            {
              columns: [
                { signatory: signatories.ketua_panitia },
                { signatory: signatories.sekretaris_panitia },
              ],
            },
          ]
        : [
            {
              columns: [
                { signatory: signatories.ketua_himakom },
                { signatory: signatories.sekretaris },
              ],
            },
          ];
      break;
    }

    case "pencairan_dana": {
      const requestedAmount =
        form.payload.budgetPlan?.requestedAmountText?.trim() ||
        "Rp. 500.000,00,-";
      bodyParagraphs = [
        [
          {
            text: "Puji syukur kami panjatkan atas kehadirat Tuhan Yang Maha Esa yang telah melimpahkan rahmat dan hidayah-Nya kepada kita semua sehingga masih diberi kesehatan untuk melakukan aktivitas.",
          },
        ],
        [
          {
            text: "Sehubungan dengan akan diselenggarakannya acara ",
          },
          { text: activityName, bold: true },
          {
            text: ` pada ${formattedActivityDate}, maka kami selaku ${
              isPanitia ? "Panitia pelaksana" : "pelaksana"
            } bermaksud mengajukan permohonan pencairan dana, demi kelancaran program kegiatan tersebut. Adapun nominalnya sebesar ${requestedAmount} dengan rincian terlampir.`,
          },
        ],
      ];
      closingParagraph = [
        {
          text: "Demikian surat permohonan ini kami sampaikan, besar harapan kami dapat terkabulnya permohonan ini. Atas perhatian dan kerjasamanya kami ucapkan terima kasih.",
        },
      ];
      signatureRows = isPanitia
        ? [
            {
              columns: [
                { signatory: signatories.ketua_panitia },
                { signatory: signatories.sekretaris_panitia },
              ],
            },
            {
              centered: true,
              columns: [
                {
                  prefix: "Mengetahui,",
                  signatory: signatories.ketua_himakom,
                },
              ],
            },
          ]
        : [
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
  }

  const rawSigHeader = form.payload?.signatureHeaderText?.trim();
  const signatureOrgLines = rawSigHeader
    ? rawSigHeader
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
    : isPanitia
    ? [
        "Panitia Pelaksana",
        "Himpunan Mahasiswa Rekayasa Sistem Komputer",
        "Universitas AKPRIND Indonesia",
      ]
    : [
        "Himpunan Mahasiswa Rekayasa Sistem Komputer",
        "Universitas AKPRIND Indonesia",
      ];

  const customAttachment = form.payload?.customAttachment;
  const hasCustomAttachment =
    cfg.supportsCustomAttachment && Boolean(customAttachment?.enabled);

  let attachmentMode: "none" | "barang" | "custom" | "rab" = "none";
  if (form.category === "peminjaman_barang") attachmentMode = "barang";
  else if (form.category === "pencairan_dana") attachmentMode = "rab";
  else if (hasCustomAttachment) attachmentMode = "custom";

  return {
    letterhead,
    headerFields,
    recipientPrefix: "Yth.",
    recipientLines,
    openingSalutation: "Dengan Hormat,",
    bodyParagraphs,
    scheduleRows,
    closingParagraph,
    cityDateText: formatIndonesianCityDate(letterhead.city, form.letterDate),
    signatureOrgLines,
    signatureRows,
    hasAttachmentPage: attachmentMode !== "none",
    attachmentMode,
    attachmentItems: form.payload.items ?? [],
    customAttachment: hasCustomAttachment ? customAttachment : undefined,
    budgetPlan: form.payload.budgetPlan,
  };
}
