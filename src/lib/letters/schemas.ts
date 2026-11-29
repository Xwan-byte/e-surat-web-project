import { z } from "zod";
import { sanitizeText } from "@/lib/sanitize";
import type { LetterFormValues } from "./types";

export const letterCategoryEnum = z.enum([
  "izin_kegiatan",
  "peminjaman_ruangan",
  "peminjaman_barang",
  "undangan",
]);

export const borrowedItemSchema = z.object({
  name: z.string().trim().min(1, "Nama barang wajib diisi"),
  quantity: z.string().trim().min(1, "Jumlah barang wajib diisi"),
});

const baseLetterSchema = z.object({
  category: letterCategoryEnum,
  sequenceNumber: z.coerce
    .number()
    .int()
    .min(1, "Nomor urut minimal 1")
    .max(99999),
  unitCode: z.string().trim().min(1, "Kode pengurus/panitia wajib diisi").max(60),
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
  activityTime: z.string().trim().min(2, "Waktu kegiatan wajib diisi").max(100),
  activityPlace: z.string().trim().min(2, "Tempat kegiatan wajib diisi").max(200),
  payload: z
    .object({
      roomName: z.string().optional(),
      items: z.array(borrowedItemSchema).optional(),
      salutation: z.string().optional(),
      invitationPurpose: z.string().optional(),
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
});

export function sanitizeLetterFormInput(
  raw: LetterFormValues
): LetterFormValues {
  return {
    id: raw.id,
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
    activityTime: sanitizeText(raw.activityTime),
    activityPlace: sanitizeText(raw.activityPlace),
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
    },
  };
}
