import ExcelJS from "exceljs";
import { formatIndonesianScheduleDate, toInputDateString } from "./format";

export interface ExcelLetterRow {
  letterNumber: string;
  subject: string;
  activityName: string;
  createdAt: string;
}

export async function downloadLettersExcel(
  rows: ExcelLetterRow[],
  filenamePrefix = "Riwayat_Surat_HIMAKOM"
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "E-Surat HIMAKOM";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Riwayat Surat");

  sheet.columns = [
    { header: "No", key: "no", width: 8 },
    { header: "No Surat", key: "letterNumber", width: 34 },
    { header: "Perihal", key: "subject", width: 32 },
    { header: "Agenda", key: "activityName", width: 42 },
    { header: "Tanggal Buat", key: "createdAt", width: 24 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF232F3E" },
  };
  headerRow.alignment = { vertical: "middle", horizontal: "center" };
  headerRow.height = 26;

  rows.forEach((item, idx) => {
    const formattedDate = formatIndonesianScheduleDate(
      toInputDateString(item.createdAt)
    );
    const r = sheet.addRow({
      no: idx + 1,
      letterNumber: item.letterNumber,
      subject: item.subject,
      activityName: item.activityName,
      createdAt: formattedDate,
    });
    r.alignment = { vertical: "middle", wrapText: true };
    r.getCell("no").alignment = { vertical: "middle", horizontal: "center" };
    r.getCell("createdAt").alignment = {
      vertical: "middle",
      horizontal: "center",
    };
  });

  sheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin", color: { argb: "FFD9D1C3" } },
        left: { style: "thin", color: { argb: "FFD9D1C3" } },
        bottom: { style: "thin", color: { argb: "FFD9D1C3" } },
        right: { style: "thin", color: { argb: "FFD9D1C3" } },
      };
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filenamePrefix}_${toInputDateString(new Date())}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
