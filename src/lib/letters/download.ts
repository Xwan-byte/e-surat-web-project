import { generateLetterDocxBlob } from "./docx-generator";
import { generateLetterPdfBlob } from "./pdf-generator";
import type {
  LetterFormValues,
  LetterheadData,
  SignatoryMap,
} from "./types";

function buildSafeFilename(form: LetterFormValues, ext: "pdf" | "docx"): string {
  const numPart = (form.letterNumber || "surat")
    .replace(/[\/\\:*?"<>|]+/g, "-")
    .replace(/\s+/g, "_");
  const actPart = (form.activityName || form.category)
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `${numPart}_${actPart || form.category}.${ext}`;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadLetterPdf(
  form: LetterFormValues,
  signatories: SignatoryMap,
  letterhead: LetterheadData
) {
  const blob = await generateLetterPdfBlob(form, signatories, letterhead);
  triggerBlobDownload(blob, buildSafeFilename(form, "pdf"));
}

export async function downloadLetterDocx(
  form: LetterFormValues,
  signatories: SignatoryMap,
  letterhead: LetterheadData
) {
  const blob = await generateLetterDocxBlob(form, signatories, letterhead);
  triggerBlobDownload(blob, buildSafeFilename(form, "docx"));
}
