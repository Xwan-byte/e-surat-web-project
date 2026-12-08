import { z } from "zod";
import { sanitizeText } from "@/lib/sanitize";
import type { LetterFormValues } from "./types";

export const letterScopeEnum = z.enum(["HIMAKOM", "PANITIA"]);

export const letterCategoryEnum = z.enum([
  "izin_kegiatan",
  "peminjaman_ruangan",
  "peminjaman_barang",
  "undangan",
  "pencairan_dana",
]);

export const borrowedItemSchema = z.object({
  name: z.string().trim().min(1, "Nama barang wajib diisi"),
  quantity: z.string().trim().min(1, "Jumlah barang wajib diisi"),
});

export const customAttachmentSchema = z.object({
  enabled: z.boolean().default(false),
  title: z.string().trim().max(200).default("LAMPIRAN"),
  description: z.string().max(2000).optional(),
  col1Label: z.string().trim().max(80).default("Uraian"),
  col2Label: z.string().trim().max(80).default("Keterangan"),
  rows: z
    .array(
      z.object({
        col1: z.string().max(250),
        col2: z.string().max(500),
      })
    )
    .default([]),
});

export const budgetPlanSchema = z.object({
  subtitle: z.string().trim().min(1, "Judul RAB wajib diisi").max(200),
  requestedAmountText: z
    .string()
    .trim()
    .min(1, "Nominal pengajuan dana wajib diisi")
    .max(100),
  expenseSections: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Nama seksi wajib diisi").max(120),
        items: z
          .array(
            z.object({
              description: z
                .string()
                .trim()
                .min(1, "Keterangan item wajib diisi")
                .max(200),
              qty: z.coerce.number().min(0),
              unitPrice: z.coerce.number().min(0),
            })
          )
          .min(1, "Setiap seksi minimal memiliki 1 item"),
      })
    )
    .min(1, "Minimal 1 seksi pengeluaran wajib diisi"),
  incomeItems: z
    .array(
      z.object({
        description: z
          .string()
          .trim()
          .min(1, "Keterangan pemasukan wajib diisi")
          .max(200),
        total: z.coerce.number().min(0),
      })
    )
    .default([]),
});

const baseLetterSchema = z.object({
  scope: letterScopeEnum.default("HIMAKOM"),
  category: letterCategoryEnum,
  sequenceNumber: z.coerce
    .number()
    .int()
    .min(1, "Nomor urut minimal 1")
    .max(99999),
  unitCode: z
    .string()
    .trim()
    .min(1, "Kode pengurus/panitia wajib diisi")
    .max(60),
  letterNumber: z.string().trim().min(3, "Nomor surat wajib diisi").max(120),
  letterDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal surat tidak valid"),
  attachment: z.string().trim().min(1, "Lampiran wajib diisi").max(100),
  subject: z.string().trim().min(1, "Perihal wajib diisi").max(150),
  recipient: z.string().trim().min(2, "Tujuan Yth. wajib diisi").max(500),
  activityName: z.string().trim().min(2, "Nama kegiatan wajib diisi").max(200),
  activityDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal kegiatan tidak valid"),
  activityTime: z.string().trim().max(100).default(""),
  activityPlace: z.string().trim().max(250).default(""),
  payload: z
    .object({
      roomName: z.string().optional(),
      items: z.array(borrowedItemSchema).optional(),
      salutation: z.string().optional(),
      invitationPurpose: z.string().optional(),
      activityEndDate: z.string().optional(),
      signatureHeaderText: z.string().max(400).optional(),
      committeeOverrides: z
        .object({
          ketuaPanitiaName: z.string().max(150).optional(),
          ketuaPanitiaNim: z.string().max(60).optional(),
          sekretarisPanitiaName: z.string().max(150).optional(),
          sekretarisPanitiaNim: z.string().max(60).optional(),
        })
        .optional(),
      letterheadOverrides: z
        .object({
          university: z.string().max(150).optional(),
          faculty: z.string().max(150).optional(),
          department: z.string().max(150).optional(),
          organization: z.string().max(150).optional(),
          committeeLine: z.string().max(150).optional(),
          email: z.string().max(120).optional(),
          city: z.string().max(80).optional(),
        })
        .optional(),
      customAttachment: customAttachmentSchema.optional(),
      budgetPlan: budgetPlanSchema.optional(),
    })
    .default({}),
});

export const letterFormSchema = baseLetterSchema.superRefine((data, ctx) => {
  if (data.category === "peminjaman_ruangan") {
    if (!data.payload.roomName || !data.payload.roomName.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payload", "roomName"],
        message: "Nama ruangan yang dipinjam wajib diisi",
      });
    }
  }

  if (data.category === "peminjaman_barang") {
    if (!data.payload.items || data.payload.items.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payload", "items"],
        message: "Minimal 1 barang peminjaman wajib ditambahkan",
      });
    }
  }

  if (data.category === "undangan") {
    if (!data.payload.salutation || !data.payload.salutation.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payload", "salutation"],
        message: "Sapaan penerima wajib diisi",
      });
    }
    if (
      !data.payload.invitationPurpose ||
      !data.payload.invitationPurpose.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payload", "invitationPurpose"],
        message: "Keterangan/tujuan mengundang wajib diisi",
      });
    }
  }

  if (data.category === "pencairan_dana") {
    if (!data.payload.budgetPlan) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payload", "budgetPlan"],
        message: "Rencana Anggaran Dana (RAB) wajib diisi",
      });
    }
  } else {
    if (!data.activityPlace || data.activityPlace.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["activityPlace"],
        message: "Tempat kegiatan wajib diisi",
      });
    }
  }
});

export function sanitizeLetterFormInput(
  raw: LetterFormValues
): LetterFormValues {
  const lh = raw.payload?.letterheadOverrides;
  const co = raw.payload?.committeeOverrides;
  const ca = raw.payload?.customAttachment;
  const bp = raw.payload?.budgetPlan;

  return {
    id: raw.id,
    scope: raw.scope === "PANITIA" ? "PANITIA" : "HIMAKOM",
    category: raw.category,
    sequenceNumber: Number(raw.sequenceNumber) || 1,
    unitCode: sanitizeText(raw.unitCode),
    letterNumber: sanitizeText(raw.letterNumber),
    letterDate: sanitizeText(raw.letterDate),
    attachment: sanitizeText(raw.attachment) || "-",
    subject: sanitizeText(raw.subject),
    recipient: sanitizeText(raw.recipient, true),
    activityName: sanitizeText(raw.activityName),
    activityDate: sanitizeText(raw.activityDate),
    activityTime: sanitizeText(raw.activityTime || ""),
    activityPlace: sanitizeText(raw.activityPlace || ""),
    payload: {
      roomName: raw.payload?.roomName
        ? sanitizeText(raw.payload.roomName)
        : undefined,
      items: raw.payload?.items
        ? raw.payload.items.map((item) => ({
            name: sanitizeText(item.name),
            quantity: sanitizeText(item.quantity),
          }))
        : undefined,
      salutation: raw.payload?.salutation
        ? sanitizeText(raw.payload.salutation)
        : undefined,
      invitationPurpose: raw.payload?.invitationPurpose
        ? sanitizeText(raw.payload.invitationPurpose)
        : undefined,
      activityEndDate: raw.payload?.activityEndDate
        ? sanitizeText(raw.payload.activityEndDate)
        : undefined,
      signatureHeaderText: raw.payload?.signatureHeaderText
        ? sanitizeText(raw.payload.signatureHeaderText, true)
        : undefined,
      committeeOverrides: co
        ? {
            ketuaPanitiaName: co.ketuaPanitiaName
              ? sanitizeText(co.ketuaPanitiaName)
              : undefined,
            ketuaPanitiaNim: co.ketuaPanitiaNim
              ? sanitizeText(co.ketuaPanitiaNim)
              : undefined,
            sekretarisPanitiaName: co.sekretarisPanitiaName
              ? sanitizeText(co.sekretarisPanitiaName)
              : undefined,
            sekretarisPanitiaNim: co.sekretarisPanitiaNim
              ? sanitizeText(co.sekretarisPanitiaNim)
              : undefined,
          }
        : undefined,
      letterheadOverrides: lh
        ? {
            university: lh.university ? sanitizeText(lh.university) : undefined,
            faculty: lh.faculty ? sanitizeText(lh.faculty) : undefined,
            department: lh.department ? sanitizeText(lh.department) : undefined,
            organization: lh.organization
              ? sanitizeText(lh.organization)
              : undefined,
            committeeLine: lh.committeeLine
              ? sanitizeText(lh.committeeLine)
              : undefined,
            email: lh.email ? sanitizeText(lh.email) : undefined,
            city: lh.city ? sanitizeText(lh.city) : undefined,
          }
        : undefined,
      customAttachment: ca
        ? {
            enabled: Boolean(ca.enabled),
            title: sanitizeText(ca.title || "LAMPIRAN"),
            description: ca.description
              ? sanitizeText(ca.description, true)
              : "",
            col1Label: sanitizeText(ca.col1Label || "Uraian"),
            col2Label: sanitizeText(ca.col2Label || "Keterangan"),
            rows: (ca.rows || [])
              .map((r) => ({
                col1: sanitizeText(r.col1),
                col2: sanitizeText(r.col2),
              }))
              .filter((r) => r.col1 || r.col2),
          }
        : undefined,
      budgetPlan: bp
        ? {
            subtitle: sanitizeText(bp.subtitle),
            requestedAmountText: sanitizeText(bp.requestedAmountText),
            expenseSections: bp.expenseSections.map((sec) => ({
              title: sanitizeText(sec.title).toUpperCase(),
              items: sec.items.map((it) => ({
                description: sanitizeText(it.description),
                qty: Number(it.qty) || 0,
                unitPrice: Number(it.unitPrice) || 0,
              })),
            })),
            incomeItems: (bp.incomeItems || []).map((inc) => ({
              description: sanitizeText(inc.description),
              total: Number(inc.total) || 0,
            })),
          }
        : undefined,
    },
  };
}
