"use client";

import React, { useEffect, useRef, useState } from "react";
import { buildLetterDocument, type BuiltLetterDocument } from "@/lib/letters/content";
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
  return (
    <div className="mb-4">
      <div className="grid grid-cols-[76px_1fr_76px] items-center gap-2 pb-2">
        <div className="flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-akprind.png"
            alt="Logo Universitas AKPRIND Indonesia"
            className="h-[68px] w-[68px] object-contain"
          />
        </div>

        <div className="text-center leading-tight text-black">
          <p className="text-[12.5pt] font-bold tracking-wide uppercase">
            {letterhead.university}
          </p>
          <p className="text-[11.5pt] font-bold uppercase">
            {letterhead.faculty}
          </p>
          <p className="text-[11pt] font-bold uppercase">
            {letterhead.department}
          </p>
          <p className="text-[11pt] font-bold uppercase">
            {letterhead.organization}
          </p>
          <p className="mt-0.5 text-[9.5pt] font-normal">
            E-mail: {letterhead.email}
          </p>
        </div>

        <div className="flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-himakom.png"
            alt="Logo HIMAKOM"
            className="h-[68px] w-[68px] object-contain"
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
      className="font-serif-formal mx-auto bg-white text-black shadow-md ring-1 ring-slate-200"
      style={{
        width: `${A4_WIDTH_PX}px`,
        minHeight: `${A4_MIN_HEIGHT_PX}px`,
        padding: "46px 68px 54px 68px",
        fontSize: "11.5pt",
        lineHeight: 1.45,
      }}
    >
      <KopSuratBlock letterhead={doc.letterhead} />

      {/* Header Nomor, Lampiran, Hal */}
      <table className="mb-4 border-collapse text-[11pt]">
        <tbody>
          {doc.headerFields.map((field) => (
            <tr key={field.label}>
              <td className="w-16 py-0.5 align-top">{field.label}</td>
              <td className="w-4 py-0.5 text-center align-top">:</td>
              <td className="py-0.5 align-top">{field.value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Tujuan Yth */}
      <div className="mb-5 text-[11pt] leading-snug">
        <p>Kepada Yth.</p>
        {doc.recipientLines.map((line, idx) => (
          <p key={idx} className={idx === 0 ? "font-semibold" : ""}>
            {line}
          </p>
        ))}
      </div>

      {/* Salam Pembuka */}
      <p className="mb-2">{doc.openingSalutation}</p>

      {/* Paragraf Pembuka */}
      <p className="mb-3 text-justify indent-8">
        {doc.bodyParagraph.map((seg, idx) =>
          seg.bold ? (
            <strong key={idx} className="font-bold">
              {seg.text}
            </strong>
          ) : (
            <React.Fragment key={idx}>{seg.text}</React.Fragment>
          )
        )}
      </p>

      {/* Tabel Rincian Pelaksanaan Tanpa Border */}
      <table className="mb-3 ml-8 border-collapse text-[11pt]">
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

      {/* Paragraf Penutup */}
      <p className="mb-7 text-justify indent-8">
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
      <div className="mb-1 text-right text-[11pt]">{doc.cityDateText}</div>
      <div className="mb-6 text-center text-[11pt] leading-snug">
        <p className="font-semibold">{doc.signatureOrgLines[0]}</p>
        <p className="font-semibold">{doc.signatureOrgLines[1]}</p>
      </div>

      {/* Grid Tanda Tangan */}
      <div className="space-y-6 text-[10.5pt]">
        {doc.signatureRows.map((row, rIdx) => (
          <div
            key={rIdx}
            className={
              row.centered
                ? "flex justify-center"
                : "grid grid-cols-2 gap-8"
            }
          >
            {row.columns.map((col, cIdx) => (
              <div
                key={cIdx}
                className={`text-center leading-snug ${
                  row.centered ? "w-80" : ""
                }`}
              >
                {col.prefix && <p className="mb-0.5">{col.prefix}</p>}
                <p className="min-h-[34px]">{col.signatory.title}</p>
                <div className="h-16" />
                <p className="font-bold underline decoration-black underline-offset-2">
                  {col.signatory.name}
                </p>
                <p>
                  {col.signatory.idLabel}. {col.signatory.idNumber}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function LetterPageTwoAttachment({ doc }: { doc: BuiltLetterDocument }) {
  return (
    <div
      className="font-serif-formal mx-auto bg-white text-black shadow-md ring-1 ring-slate-200"
      style={{
        width: `${A4_WIDTH_PX}px`,
        minHeight: `${A4_MIN_HEIGHT_PX}px`,
        padding: "46px 68px 54px 68px",
        fontSize: "11.5pt",
        lineHeight: 1.45,
      }}
    >
      <KopSuratBlock letterhead={doc.letterhead} />

      <p className="mb-4 text-[11pt]">Lampiran</p>

      <h2 className="mb-5 text-center text-[12pt] font-bold uppercase tracking-wide">
        DAFTAR PERLENGKAPAN YANG DIPINJAM
      </h2>

      <table className="w-full border-collapse border border-black text-[11pt]">
        <thead>
          <tr className="bg-slate-100">
            <th className="w-14 border border-black px-3 py-2 text-center font-bold">
              No
            </th>
            <th className="border border-black px-3 py-2 text-left font-bold">
              Nama Barang
            </th>
            <th className="w-36 border border-black px-3 py-2 text-center font-bold">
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
                <td className="border border-black px-3 py-1.5">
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
                className="border border-black px-3 py-4 text-center italic text-slate-500"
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
  const pageCount = doc.hasAttachmentPage ? 2 : 1;

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <div className="mb-2 flex items-center justify-between px-1 text-xs text-slate-500">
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

        {doc.hasAttachmentPage && (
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
              <LetterPageTwoAttachment doc={doc} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
