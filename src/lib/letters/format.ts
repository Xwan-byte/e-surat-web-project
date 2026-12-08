const HARI_INDONESIA = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const BULAN_INDONESIA = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const BULAN_ROMAWI = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
];

/**
 * Mengurai string tanggal YYYY-MM-DD tanpa pergeseran zona waktu.
 */
export function parseDateParts(dateStr: string): {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  weekdayIndex: number; // 0-6
} | null {
  if (!dateStr) return null;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!isoMatch) {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return null;
    return {
      year: parsed.getFullYear(),
      month: parsed.getMonth() + 1,
      day: parsed.getDate(),
      weekdayIndex: parsed.getDay(),
    };
  }
  const year = Number(isoMatch[1]);
  const month = Number(isoMatch[2]);
  const day = Number(isoMatch[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(utcDate.getTime())) return null;
  return {
    year,
    month,
    day,
    weekdayIndex: utcDate.getUTCDay(),
  };
}

export function toRomanMonth(month1Based: number): string {
  return BULAN_ROMAWI[month1Based - 1] || "I";
}

export function padSequenceNumber(seq: number): string {
  const safe = Number.isFinite(seq) && seq > 0 ? Math.floor(seq) : 1;
  return String(safe).padStart(3, "0");
}

export function buildLetterNumber(
  sequenceNumber: number,
  unitCode: string,
  dateStr: string
): string {
  const parts = parseDateParts(dateStr);
  const year = parts?.year ?? new Date().getFullYear();
  const month = parts?.month ?? new Date().getMonth() + 1;
  const cleanUnit = unitCode.trim() || "Sekretaris";
  return `${padSequenceNumber(sequenceNumber)}/${cleanUnit}/HIMAKOM/${toRomanMonth(month)}/${year}`;
}

/**
 * Format: "Rabu, 04 November 2026"
 */
export function formatIndonesianScheduleDate(dateStr: string): string {
  const parts = parseDateParts(dateStr);
  if (!parts) return "-";
  const dayName = HARI_INDONESIA[parts.weekdayIndex] ?? "";
  const monthName = BULAN_INDONESIA[parts.month - 1] ?? "";
  const paddedDay = String(parts.day).padStart(2, "0");
  return `${dayName}, ${paddedDay} ${monthName} ${parts.year}`;
}

/**
 * Format tanggal kegiatan tunggal atau rentang (misal "Jumat, 06 November 2026 - Minggu, 08 November 2026").
 */
export function formatIndonesianDateRange(
  startDateStr: string,
  endDateStr?: string
): string {
  const startFormatted = formatIndonesianScheduleDate(startDateStr);
  if (!endDateStr || endDateStr.trim() === "" || endDateStr === startDateStr) {
    return startFormatted;
  }
  const endFormatted = formatIndonesianScheduleDate(endDateStr);
  if (endFormatted === "-") return startFormatted;
  return `${startFormatted} - ${endFormatted}`;
}

/**
 * Format: "Yogyakarta, 30 Oktober 2026"
 */
export function formatIndonesianCityDate(city: string, dateStr: string): string {
  const parts = parseDateParts(dateStr);
  const safeCity = city.trim() || "Yogyakarta";
  if (!parts) return `${safeCity}, -`;
  const monthName = BULAN_INDONESIA[parts.month - 1] ?? "";
  const paddedDay = String(parts.day).padStart(2, "0");
  return `${safeCity}, ${paddedDay} ${monthName} ${parts.year}`;
}

export function toInputDateString(date: Date | string): string {
  if (typeof date === "string") {
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(date);
    if (match) return match[1];
  }
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Format angka ke Rupiah formal RAB: "Rp 10,000.00" atau "Rp 100.000,00"
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `Rp ${safe.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
