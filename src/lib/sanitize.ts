/**
 * Sanitasi input teks untuk mencegah injeksi tag HTML/script dan karakter kontrol berbahaya
 * tanpa merusak tanda baca resmi naskah surat (seperti titik, koma, garis miring, dan ampersand).
 */
export function sanitizeText(input: string, preserveNewlines = false): string {
  if (!input) return "";

  let cleaned = input
    // Hapus null bytes dan karakter kontrol non-cetak (kecuali newline/tab jika diizinkan)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    // Hapus blok <script> / <style> beserta isinya
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    // Hapus tag HTML apapun
    .replace(/<[^>]+>/g, "")
    // Hapus skema berbahaya
    .replace(/javascript:/gi, "")
    .replace(/vbscript:/gi, "")
    .replace(/data:text\/html/gi, "");

  if (preserveNewlines) {
    cleaned = cleaned
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.replace(/[ \t]+/g, " ").trim())
      .join("\n")
      .trim();
  } else {
    cleaned = cleaned.replace(/\s+/g, " ").trim();
  }

  return cleaned;
}

export function sanitizeStringArray(values: string[]): string[] {
  return values.map((v) => sanitizeText(v, false)).filter(Boolean);
}
