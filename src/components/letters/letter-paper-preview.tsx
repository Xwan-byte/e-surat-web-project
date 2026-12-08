"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  buildLetterDocument,
  KOP_SURAT_STYLE,
  type BuiltLetterDocument,
} from "@/lib/letters/content";
import { formatRupiah } from "@/lib/letters/format";
import type {
  LetterFormValues,
  LetterheadData,
  SignatoryMap,
} from "@/lib/letters/types";

interface LetterPaperPreviewProps {
  form: LetterFormValues;
  signatories: SignatoryMap;
  letterhead: LetterheadData;
}

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const A4_MIN_HEIGHT_PX = 1123; // 297mm at 96dpi

function KopSuratBlock({ letterhead }: { letterhead: LetterheadData }) {
  const logoSize = KOP_SURAT_STYLE.logoSizePx;
  const colWidth = logoSize + 8;
  const titleStyle = { fontSize: `${KOP_SURAT_STYLE.titleFontSizePt}pt` };

  return (
    <div className="mb-4">
      <div
        className="grid items-center gap-2 pb-1.5"
        style={{ gridTemplateColumns: `${colWidth}px 1fr ${colWidth}px` }}
      >
        <div className="flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-akprind.png"
            alt="Logo Universitas AKPRIND Indonesia"
            style={{ width: `${logoSize}px`, height: `${logoSize}px` }}
            className="object-contain"
          />
        </div>

        <div className="text-center leading-tight text-black">
          <p className="font-bold uppercase" style={titleStyle}>
            {letterhead.university}
          </p>
          <p className="font-bold uppercase" style={titleStyle}>
            {letterhead.faculty}
          </p>
          <p className="font-bold uppercase" style={titleStyle}>
            {letterhead.department}
          </p>
          <p className="font-bold uppercase" style={titleStyle}>
            {letterhead.organization}
          </p>
          {letterhead.committeeLine && (
            <p className="font-bold uppercase" style={titleStyle}>
              {letterhead.committeeLine}
            </p>
          )}
          <p
            className="mt-0.5 italic font-normal"
            style={{ fontSize: `${KOP_SURAT_STYLE.emailFontSizePt}pt` }}
          >
            E-mail :{" "}
            <span className="text-[#0563C1] underline">
              {letterhead.email}
            </span>
          </p>
        </div>

        <div className="flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-himakom.png"
            alt="Logo HIMAKOM"
            style={{ width: `${logoSize}px`, height: `${logoSize}px` }}
            className="object-contain"
          />
        </div>
      </div>

      {/* Garis pembatas ganda (tebal-tipis) */}
      <div className="border-b-[3px] border-black" />
      <div className="mt-[2px] border-b border-black" />
    </div>
  );
}

function LetterPageOne({ doc }: { doc: BuiltLetterDocument }) {
  return (
    <div
      className="font-serif-formal mx-auto bg-white text-black shadow-sm ring-1 ring-[#D9D1C3]"
      style={{
        width: `${A4_WIDTH_PX}px`,
        minHeight: `${A4_MIN_HEIGHT_PX}px`,
        padding: "40px 68px 46px 68px",
        fontSize: "11.5pt",
        lineHeight: 1.42,
      }}
    >
      <KopSuratBlock letterhead={doc.letterhead} />

      {/* Header Nomor, Lampiran, Hal */}
      <table className="mb-4 border-collapse text-[11pt]">
        <tbody>
          {doc.headerFields.map((field) => (
            <tr key={field.label}>
              <td className="w-14 py-0.5 align-top">{field.label}</td>
              <td className="w-4 py-0.5 text-center align-top">:</td>
              <td
                className={`py-0.5 align-top ${field.bold ? "font-bold" : ""}`}
              >
                {field.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Tujuan Yth */}
      <div className="mb-4 text-[11pt] leading-snug">
        <p>{doc.recipientPrefix}</p>
        {doc.recipientLines.map((line, idx) => (
          <p key={idx} className={idx === 0 ? "font-bold" : ""}>
            {line}
          </p>
        ))}
      </div>

      {/* Salam Pembuka */}
      <p className="mb-2">{doc.openingSalutation}</p>

      {/* Paragraf Isi */}
      {doc.bodyParagraphs.map((paragraph, pIdx) => (
        <p key={pIdx} className="mb-3 text-justify indent-10">
          {paragraph.map((seg, idx) =>
            seg.bold ? (
              <strong key={idx} className="font-bold">
                {seg.text}
              </strong>
            ) : (
              <React.Fragment key={idx}>{seg.text}</React.Fragment>
            )
          )}
        </p>
      ))}

      {/* Tabel Rincian Pelaksanaan Tanpa Border */}
      {doc.scheduleRows.length > 0 && (
        <table className="mb-3 ml-14 border-collapse text-[11pt]">
          <tbody>
            {doc.scheduleRows.map((row) => (
              <tr key={row.label}>
                <td className="w-32 py-0.5 align-top">{row.label}</td>
                <td className="w-5 py-0.5 text-center align-top">:</td>
                <td className="py-0.5 align-top">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Paragraf Penutup */}
      <p className="mb-5 text-justify indent-10">
        {doc.closingParagraph.map((seg, idx) =>
          seg.bold ? (
            <strong key={idx} className="font-bold">
              {seg.text}
            </strong>
          ) : (
            <React.Fragment key={idx}>{seg.text}</React.Fragment>
          )
        )}
      </p>

      {/* Tanggal & Header Blok Tanda Tangan */}
      <div className="mb-2 text-right text-[11pt]">{doc.cityDateText}</div>
      <div className="mb-5 text-center text-[11pt] leading-snug">
        {doc.signatureOrgLines.map((line, idx) => (
          <p key={idx}>{line}</p>
        ))}
      </div>

      {/* Grid Tanda Tangan */}
      <div className="space-y-4 text-[10.5pt]">
        {doc.signatureRows.map((row, rIdx) => (
          <div key={rIdx}>
            {row.groupPrefix && (
              <p className="mb-2 text-center italic">{row.groupPrefix}</p>
            )}
            <div
              className={
                row.centered ? "flex justify-center" : "grid grid-cols-2 gap-8"
              }
            >
              {row.columns.map((col, cIdx) => (
                <div
                  key={cIdx}
                  className={`text-center leading-snug ${
                    row.centered ? "w-80" : ""
                  }`}
                >
                  {col.prefix && <p className="mb-1 italic">{col.prefix}</p>}
                  <p className="min-h-[34px] whitespace-pre-line font-bold">
                    {col.signatory.title}
                  </p>
                  <div className="h-14" />
                  <p className="font-bold underline decoration-black underline-offset-2">
                    {col.signatory.name}
                  </p>
                  <p className="font-bold">
                    {col.signatory.idLabel}. {col.signatory.idNumber}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LetterPageTwoBarang({ doc }: { doc: BuiltLetterDocument }) {
  return (
    <div
      className="font-serif-formal mx-auto bg-white text-black shadow-sm ring-1 ring-[#D9D1C3]"
      style={{
        width: `${A4_WIDTH_PX}px`,
        minHeight: `${A4_MIN_HEIGHT_PX}px`,
        padding: "40px 68px 46px 68px",
        fontSize: "11.5pt",
        lineHeight: 1.42,
      }}
    >
      <KopSuratBlock letterhead={doc.letterhead} />
      <p className="mb-3 text-[11pt] italic">Lampiran</p>
      <h2 className="mb-4 text-center text-[11.5pt] font-bold uppercase tracking-wide">
        DAFTAR PERLENGKAPAN YANG DIPINJAM
      </h2>

      <table className="w-full border-collapse border border-black text-[11pt]">
        <thead>
          <tr className="bg-white">
            <th className="w-14 border border-black px-3 py-1.5 text-center font-bold">
              No
            </th>
            <th className="border border-black px-3 py-1.5 text-center font-bold">
              Nama Barang
            </th>
            <th className="w-36 border border-black px-3 py-1.5 text-center font-bold">
              Jumlah
            </th>
          </tr>
        </thead>
        <tbody>
          {doc.attachmentItems.length > 0 ? (
            doc.attachmentItems.map((item, idx) => (
              <tr key={idx}>
                <td className="border border-black px-3 py-1.5 text-center">
                  {idx + 1}
                </td>
                <td className="border border-black px-3 py-1.5 text-center">
                  {item.name || "-"}
                </td>
                <td className="border border-black px-3 py-1.5 text-center">
                  {item.quantity || "-"}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={3}
                className="border border-black px-3 py-4 text-center italic text-neutral-500"
              >
                Belum ada daftar barang ditambahkan
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function LetterPageTwoCustom({ doc }: { doc: BuiltLetterDocument }) {
  const custom = doc.customAttachment;
  if (!custom) return null;

  return (
    <div
      className="font-serif-formal mx-auto bg-white text-black shadow-sm ring-1 ring-[#D9D1C3]"
      style={{
        width: `${A4_WIDTH_PX}px`,
        minHeight: `${A4_MIN_HEIGHT_PX}px`,
        padding: "40px 68px 46px 68px",
        fontSize: "11.5pt",
        lineHeight: 1.42,
      }}
    >
      <KopSuratBlock letterhead={doc.letterhead} />
      <p className="mb-3 text-[11pt] italic">Lampiran</p>
      <h2 className="mb-4 text-center text-[11.5pt] font-bold uppercase tracking-wide">
        {custom.title || "LAMPIRAN"}
      </h2>

      {custom.description && custom.description.trim() && (
        <p className="mb-4 whitespace-pre-line text-justify text-[11pt]">
          {custom.description}
        </p>
      )}

      {custom.rows.length > 0 && (
        <table className="w-full border-collapse border border-black text-[11pt]">
          <thead>
            <tr className="bg-white">
              <th className="w-14 border border-black px-3 py-1.5 text-center font-bold">
                No
              </th>
              <th className="border border-black px-3 py-1.5 text-center font-bold">
                {custom.col1Label || "Uraian"}
              </th>
              <th className="border border-black px-3 py-1.5 text-center font-bold">
                {custom.col2Label || "Keterangan"}
              </th>
            </tr>
          </thead>
          <tbody>
            {custom.rows.map((row, idx) => (
              <tr key={idx}>
                <td className="border border-black px-3 py-1.5 text-center">
                  {idx + 1}
                </td>
                <td className="border border-black px-3 py-1.5">
                  {row.col1 || "-"}
                </td>
                <td className="border border-black px-3 py-1.5">
                  {row.col2 || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function LetterRabPages({ doc }: { doc: BuiltLetterDocument }) {
  const rab = doc.budgetPlan;
  if (!rab) return null;

  const sectionTotals = rab.expenseSections.map((sec) => ({
    title: sec.title,
    subtotal: sec.items.reduce(
      (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0),
      0
    ),
  }));
  const totalExpense = sectionTotals.reduce((s, x) => s + x.subtotal, 0);
  const totalIncome = (rab.incomeItems || []).reduce(
    (s, x) => s + (Number(x.total) || 0),
    0
  );

  return (
    <>
      <div
        className="font-serif-formal mx-auto bg-white text-black shadow-sm ring-1 ring-[#D9D1C3]"
        style={{
          width: `${A4_WIDTH_PX}px`,
          minHeight: `${A4_MIN_HEIGHT_PX}px`,
          padding: "40px 68px 46px 68px",
          fontSize: "10.5pt",
          lineHeight: 1.35,
        }}
      >
        <KopSuratBlock letterhead={doc.letterhead} />
        <p className="mb-2 text-[11pt] italic">Lampiran</p>
        <div className="mb-4 text-center text-[11pt] font-bold uppercase leading-snug">
          <p>RENCANA ANGGARAN DANA</p>
          <p>{rab.subtitle}</p>
        </div>

        <div className="space-y-4">
          {rab.expenseSections.map((sec, sIdx) => {
            const subtotal = sectionTotals[sIdx]?.subtotal ?? 0;
            return (
              <table
                key={sIdx}
                className="w-full border-collapse border border-black text-[10pt]"
              >
                <thead>
                  <tr>
                    <th
                      colSpan={5}
                      className="border border-black px-2 py-1 text-left font-bold uppercase"
                    >
                      {sec.title}
                    </th>
                  </tr>
                  <tr>
                    <th className="w-10 border border-black px-2 py-1 text-center font-normal">
                      No
                    </th>
                    <th className="border border-black px-2 py-1 text-left font-normal">
                      Keterangan
                    </th>
                    <th className="w-14 border border-black px-2 py-1 text-center font-normal">
                      Qty
                    </th>
                    <th className="w-28 border border-black px-2 py-1 text-center font-normal">
                      Satuan
                    </th>
                    <th className="w-32 border border-black px-2 py-1 text-center font-normal">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sec.items.map((item, iIdx) => {
                    const rowTotal =
                      (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                    return (
                      <tr key={iIdx}>
                        <td className="border border-black px-2 py-1 text-center">
                          {iIdx + 1}
                        </td>
                        <td className="border border-black px-2 py-1">
                          {item.description}
                        </td>
                        <td className="border border-black px-2 py-1 text-center">
                          {item.qty}
                        </td>
                        <td className="border border-black px-2 py-1 text-right">
                          {formatRupiah(item.unitPrice)}
                        </td>
                        <td className="border border-black px-2 py-1 text-right">
                          {formatRupiah(rowTotal)}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-[#FFFF00] font-bold">
                    <td
                      colSpan={4}
                      className="border border-black px-2 py-1 text-center"
                    >
                      Jumlah
                    </td>
                    <td className="border border-black px-2 py-1 text-right">
                      {formatRupiah(subtotal)}
                    </td>
                  </tr>
                </tbody>
              </table>
            );
          })}

          {/* Ringkasan Pengeluaran */}
          <table className="w-full border-collapse border border-black text-[10pt]">
            <thead>
              <tr>
                <th
                  colSpan={2}
                  className="border border-black px-2 py-1 text-left font-bold uppercase"
                >
                  PENGELUARAN
                </th>
              </tr>
              <tr>
                <th className="border border-black px-2 py-1 text-center font-bold">
                  Keterangan
                </th>
                <th className="w-44 border border-black px-2 py-1 text-center font-bold">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {sectionTotals.map((sec, idx) => (
                <tr key={idx}>
                  <td className="border border-black px-2 py-1">{sec.title}</td>
                  <td className="border border-black px-2 py-1 text-right">
                    {formatRupiah(sec.subtotal)}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#FFFF00] font-bold">
                <td className="border border-black px-2 py-1 text-center">
                  Jumlah
                </td>
                <td className="border border-black px-2 py-1 text-right">
                  {formatRupiah(totalExpense)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Halaman 3: Pemasukan (bila ada) */}
      {(rab.incomeItems || []).length > 0 && (
        <div
          className="font-serif-formal mx-auto bg-white text-black shadow-sm ring-1 ring-[#D9D1C3]"
          style={{
            width: `${A4_WIDTH_PX}px`,
            minHeight: `${A4_MIN_HEIGHT_PX}px`,
            padding: "40px 68px 46px 68px",
            fontSize: "10.5pt",
            lineHeight: 1.35,
          }}
        >
          <KopSuratBlock letterhead={doc.letterhead} />
          <table className="mt-4 w-full border-collapse border border-black text-[10pt]">
            <thead>
              <tr>
                <th
                  colSpan={2}
                  className="border border-black px-2 py-1 text-left font-bold uppercase"
                >
                  PEMASUKAN
                </th>
              </tr>
              <tr>
                <th className="border border-black px-2 py-1 text-center font-bold">
                  Keterangan
                </th>
                <th className="w-44 border border-black px-2 py-1 text-center font-bold">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {rab.incomeItems.map((inc, idx) => (
                <tr key={idx}>
                  <td className="border border-black px-2 py-1">
                    {inc.description}
                  </td>
                  <td className="border border-black px-2 py-1 text-right">
                    {formatRupiah(inc.total)}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#FFFF00] font-bold">
                <td className="border border-black px-2 py-1 text-center">
                  Jumlah
                </td>
                <td className="border border-black px-2 py-1 text-right">
                  {formatRupiah(totalIncome)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function LetterPaperPreview({
  form,
  signatories,
  letterhead,
}: LetterPaperPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.75);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth - 16;
      if (availableWidth > 0) {
        const nextScale = Math.min(1, availableWidth / A4_WIDTH_PX);
        setScale(nextScale);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const doc = buildLetterDocument(form, signatories, letterhead);
  const hasIncomePage =
    doc.attachmentMode === "rab" &&
    (doc.budgetPlan?.incomeItems?.length ?? 0) > 0;
  const pageCount = !doc.hasAttachmentPage ? 1 : hasIncomePage ? 3 : 2;

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <div className="mb-2.5 flex items-center justify-between px-1 text-xs text-[#6B6359]">
        <span>Pratinjau Dokumen A4 ({pageCount} Halaman)</span>
        <span>Skala {Math.round(scale * 100)}%</span>
      </div>

      <div className="flex flex-col items-center gap-6 pb-4">
        <div
          style={{
            width: `${A4_WIDTH_PX * scale}px`,
            height: `${A4_MIN_HEIGHT_PX * scale}px`,
          }}
          className="relative shrink-0"
        >
          <div
            style={{
              width: `${A4_WIDTH_PX}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            <LetterPageOne doc={doc} />
          </div>
        </div>

        {doc.attachmentMode === "barang" && (
          <div
            style={{
              width: `${A4_WIDTH_PX * scale}px`,
              height: `${A4_MIN_HEIGHT_PX * scale}px`,
            }}
            className="relative shrink-0"
          >
            <div
              style={{
                width: `${A4_WIDTH_PX}px`,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
            >
              <LetterPageTwoBarang doc={doc} />
            </div>
          </div>
        )}

        {doc.attachmentMode === "custom" && (
          <div
            style={{
              width: `${A4_WIDTH_PX * scale}px`,
              height: `${A4_MIN_HEIGHT_PX * scale}px`,
            }}
            className="relative shrink-0"
          >
            <div
              style={{
                width: `${A4_WIDTH_PX}px`,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
            >
              <LetterPageTwoCustom doc={doc} />
            </div>
          </div>
        )}

        {doc.attachmentMode === "rab" && (
          <div className="flex flex-col items-center gap-6">
            <div
              style={{
                width: `${A4_WIDTH_PX * scale}px`,
                minHeight: `${A4_MIN_HEIGHT_PX * scale}px`,
              }}
              className="relative shrink-0"
            >
              <div
                style={{
                  width: `${A4_WIDTH_PX}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                <LetterRabPages doc={doc} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
