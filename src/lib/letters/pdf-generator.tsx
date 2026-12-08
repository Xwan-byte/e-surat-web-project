import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";
import {
  buildLetterDocument,
  KOP_SURAT_STYLE,
  type BuiltLetterDocument,
} from "./content";
import { formatRupiah } from "./format";
import type {
  LetterFormValues,
  LetterheadData,
  SignatoryMap,
} from "./types";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Times-Roman",
    fontSize: 11,
    lineHeight: 1.35,
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 52,
    color: "#000000",
    backgroundColor: "#FFFFFF",
  },
  kopWrapper: {
    marginBottom: 10,
  },
  kopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 5,
  },
  kopLogoBox: {
    width: Math.round(KOP_SURAT_STYLE.logoSizePx * 0.75) + 4,
    height: Math.round(KOP_SURAT_STYLE.logoSizePx * 0.75) + 4,
    alignItems: "center",
    justifyContent: "center",
  },
  kopLogo: {
    width: Math.round(KOP_SURAT_STYLE.logoSizePx * 0.75),
    height: Math.round(KOP_SURAT_STYLE.logoSizePx * 0.75),
    objectFit: "contain",
  },
  kopCenter: {
    flex: 1,
    textAlign: "center",
    paddingHorizontal: 6,
  },
  kopTitle: {
    fontFamily: "Times-Bold",
    fontSize: KOP_SURAT_STYLE.titleFontSizePt,
    lineHeight: 1.18,
  },
  kopEmail: {
    fontFamily: "Times-Italic",
    fontSize: KOP_SURAT_STYLE.emailFontSizePt,
    lineHeight: 1.2,
    marginTop: 2,
  },
  kopEmailAddress: {
    color: "#0563C1",
    textDecoration: "underline",
  },
  borderThick: {
    borderBottomWidth: 2.5,
    borderBottomColor: "#000000",
  },
  borderThin: {
    marginTop: 2,
    borderBottomWidth: 0.75,
    borderBottomColor: "#000000",
  },
  metaTable: {
    marginBottom: 9,
  },
  metaRow: {
    flexDirection: "row",
    marginBottom: 1.5,
  },
  metaLabel: {
    width: 44,
  },
  metaColon: {
    width: 12,
    textAlign: "center",
  },
  metaValue: {
    flex: 1,
  },
  metaValueBold: {
    flex: 1,
    fontFamily: "Times-Bold",
  },
  recipientBlock: {
    marginBottom: 10,
    lineHeight: 1.28,
  },
  recipientFirst: {
    fontFamily: "Times-Bold",
  },
  opening: {
    marginBottom: 5,
  },
  paragraph: {
    marginBottom: 8,
    textAlign: "justify",
    textIndent: 32,
  },
  boldText: {
    fontFamily: "Times-Bold",
  },
  scheduleTable: {
    marginLeft: 42,
    marginBottom: 8,
  },
  scheduleRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  scheduleLabel: {
    width: 96,
  },
  scheduleColon: {
    width: 14,
    textAlign: "center",
  },
  scheduleValue: {
    flex: 1,
  },
  closing: {
    marginBottom: 12,
    textAlign: "justify",
    textIndent: 32,
  },
  cityDate: {
    textAlign: "right",
    marginBottom: 3,
  },
  sigOrgHeader: {
    textAlign: "center",
    lineHeight: 1.25,
    marginBottom: 10,
  },
  sigRowWrapper: {
    marginBottom: 6,
  },
  sigGroupPrefix: {
    fontFamily: "Times-Italic",
    textAlign: "center",
    marginBottom: 4,
    fontSize: 10.5,
  },
  sigRowTwoCol: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sigRowCenter: {
    flexDirection: "row",
    justifyContent: "center",
  },
  sigColHalf: {
    width: "46%",
    textAlign: "center",
    fontSize: 10.5,
    lineHeight: 1.22,
  },
  sigColCenter: {
    width: "60%",
    textAlign: "center",
    fontSize: 10.5,
    lineHeight: 1.22,
  },
  sigPrefixItalic: {
    fontFamily: "Times-Italic",
    marginBottom: 2,
  },
  sigTitleBox: {
    minHeight: 24,
    fontFamily: "Times-Bold",
  },
  sigSpace: {
    height: 38,
  },
  sigName: {
    fontFamily: "Times-Bold",
    textDecoration: "underline",
  },
  sigIdBold: {
    fontFamily: "Times-Bold",
  },
  lampiranLabel: {
    fontFamily: "Times-Italic",
    marginBottom: 8,
    fontSize: 11,
  },
  lampiranTitle: {
    fontFamily: "Times-Bold",
    fontSize: 11.5,
    textAlign: "center",
    marginBottom: 10,
  },
  lampiranDesc: {
    fontSize: 11,
    textAlign: "justify",
    marginBottom: 10,
  },
  table: {
    width: "100%",
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#000000",
    marginBottom: 10,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
  },
  yellowRow: {
    flexDirection: "row",
    backgroundColor: "#FFFF00",
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    fontFamily: "Times-Bold",
  },
  sectionBanner: {
    padding: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    fontFamily: "Times-Bold",
    fontSize: 10,
  },
  cellBorderRight: {
    borderRightWidth: 1,
    borderRightColor: "#000000",
  },
});

function PdfKopSurat({
  letterhead,
  akprindLogo,
  himakomLogo,
}: {
  letterhead: LetterheadData;
  akprindLogo: string;
  himakomLogo: string;
}) {
  return (
    <View style={styles.kopWrapper}>
      <View style={styles.kopRow}>
        <View style={styles.kopLogoBox}>
          {akprindLogo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image src={akprindLogo} style={styles.kopLogo} />
          ) : null}
        </View>
        <View style={styles.kopCenter}>
          <Text style={styles.kopTitle}>{letterhead.university}</Text>
          <Text style={styles.kopTitle}>{letterhead.faculty}</Text>
          <Text style={styles.kopTitle}>{letterhead.department}</Text>
          <Text style={styles.kopTitle}>{letterhead.organization}</Text>
          {letterhead.committeeLine ? (
            <Text style={styles.kopTitle}>{letterhead.committeeLine}</Text>
          ) : null}
          <Text style={styles.kopEmail}>
            E-mail :{" "}
            <Text style={styles.kopEmailAddress}>{letterhead.email}</Text>
          </Text>
        </View>
        <View style={styles.kopLogoBox}>
          {himakomLogo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image src={himakomLogo} style={styles.kopLogo} />
          ) : null}
        </View>
      </View>
      <View style={styles.borderThick} />
      <View style={styles.borderThin} />
    </View>
  );
}

function LetterPdfDocument({
  doc,
  akprindLogo,
  himakomLogo,
}: {
  doc: BuiltLetterDocument;
  akprindLogo: string;
  himakomLogo: string;
}) {
  const rab = doc.budgetPlan;
  const sectionTotals =
    rab?.expenseSections.map((sec) => ({
      title: sec.title,
      subtotal: sec.items.reduce(
        (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0),
        0
      ),
    })) ?? [];
  const totalExpense = sectionTotals.reduce((s, x) => s + x.subtotal, 0);
  const totalIncome = (rab?.incomeItems ?? []).reduce(
    (s, x) => s + (Number(x.total) || 0),
    0
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <PdfKopSurat
          letterhead={doc.letterhead}
          akprindLogo={akprindLogo}
          himakomLogo={himakomLogo}
        />

        <View style={styles.metaTable}>
          {doc.headerFields.map((field) => (
            <View key={field.label} style={styles.metaRow}>
              <Text style={styles.metaLabel}>{field.label}</Text>
              <Text style={styles.metaColon}>:</Text>
              <Text style={field.bold ? styles.metaValueBold : styles.metaValue}>
                {field.value}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.recipientBlock}>
          <Text>{doc.recipientPrefix}</Text>
          {doc.recipientLines.map((line, idx) => (
            <Text
              key={idx}
              style={idx === 0 ? styles.recipientFirst : undefined}
            >
              {line}
            </Text>
          ))}
        </View>

        <Text style={styles.opening}>{doc.openingSalutation}</Text>

        {doc.bodyParagraphs.map((paragraph, pIdx) => (
          <Text key={pIdx} style={styles.paragraph}>
            {paragraph.map((seg, idx) =>
              seg.bold ? (
                <Text key={idx} style={styles.boldText}>
                  {seg.text}
                </Text>
              ) : (
                <Text key={idx}>{seg.text}</Text>
              )
            )}
          </Text>
        ))}

        {doc.scheduleRows.length > 0 && (
          <View style={styles.scheduleTable}>
            {doc.scheduleRows.map((row) => (
              <View key={row.label} style={styles.scheduleRow}>
                <Text style={styles.scheduleLabel}>{row.label}</Text>
                <Text style={styles.scheduleColon}>:</Text>
                <Text style={styles.scheduleValue}>{row.value}</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.closing}>
          {doc.closingParagraph.map((seg, idx) =>
            seg.bold ? (
              <Text key={idx} style={styles.boldText}>
                {seg.text}
              </Text>
            ) : (
              <Text key={idx}>{seg.text}</Text>
            )
          )}
        </Text>

        <Text style={styles.cityDate}>{doc.cityDateText}</Text>
        <View style={styles.sigOrgHeader}>
          {doc.signatureOrgLines.map((line, idx) => (
            <Text key={idx}>{line}</Text>
          ))}
        </View>

        {doc.signatureRows.map((row, rIdx) => (
          <View key={rIdx} wrap={false} style={styles.sigRowWrapper}>
            {row.groupPrefix ? (
              <Text style={styles.sigGroupPrefix}>{row.groupPrefix}</Text>
            ) : null}
            <View
              style={row.centered ? styles.sigRowCenter : styles.sigRowTwoCol}
            >
              {row.columns.map((col, cIdx) => (
                <View
                  key={cIdx}
                  style={row.centered ? styles.sigColCenter : styles.sigColHalf}
                >
                  {col.prefix ? (
                    <Text style={styles.sigPrefixItalic}>{col.prefix}</Text>
                  ) : null}
                  <View style={styles.sigTitleBox}>
                    {col.signatory.title.split("\n").map((line, lIdx) => (
                      <Text key={lIdx}>{line}</Text>
                    ))}
                  </View>
                  <View style={styles.sigSpace} />
                  <Text style={styles.sigName}>{col.signatory.name}</Text>
                  <Text style={styles.sigIdBold}>
                    {col.signatory.idLabel}. {col.signatory.idNumber}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </Page>

      {/* Lampiran Peminjaman Barang */}
      {doc.attachmentMode === "barang" && (
        <Page size="A4" style={styles.page}>
          <PdfKopSurat
            letterhead={doc.letterhead}
            akprindLogo={akprindLogo}
            himakomLogo={himakomLogo}
          />
          <Text style={styles.lampiranLabel}>Lampiran</Text>
          <Text style={styles.lampiranTitle}>
            DAFTAR PERLENGKAPAN YANG DIPINJAM
          </Text>
          <View style={styles.table}>
            <View style={styles.tableHeaderRow}>
              <Text
                style={[
                  styles.cellBorderRight,
                  {
                    width: "10%",
                    padding: 5,
                    fontFamily: "Times-Bold",
                    textAlign: "center",
                  },
                ]}
              >
                No
              </Text>
              <Text
                style={[
                  styles.cellBorderRight,
                  {
                    width: "66%",
                    padding: 5,
                    fontFamily: "Times-Bold",
                    textAlign: "center",
                  },
                ]}
              >
                Nama Barang
              </Text>
              <Text
                style={{
                  width: "24%",
                  padding: 5,
                  fontFamily: "Times-Bold",
                  textAlign: "center",
                }}
              >
                Jumlah
              </Text>
            </View>
            {doc.attachmentItems.map((item, idx) => (
              <View key={idx} style={styles.tableRow}>
                <Text
                  style={[
                    styles.cellBorderRight,
                    { width: "10%", padding: 5, textAlign: "center" },
                  ]}
                >
                  {idx + 1}
                </Text>
                <Text
                  style={[
                    styles.cellBorderRight,
                    { width: "66%", padding: 5, textAlign: "center" },
                  ]}
                >
                  {item.name || "-"}
                </Text>
                <Text style={{ width: "24%", padding: 5, textAlign: "center" }}>
                  {item.quantity || "-"}
                </Text>
              </View>
            ))}
          </View>
        </Page>
      )}

      {/* Lampiran Kustom (Peminjaman Ruangan / Undangan) */}
      {doc.attachmentMode === "custom" && doc.customAttachment && (
        <Page size="A4" style={styles.page}>
          <PdfKopSurat
            letterhead={doc.letterhead}
            akprindLogo={akprindLogo}
            himakomLogo={himakomLogo}
          />
          <Text style={styles.lampiranLabel}>Lampiran</Text>
          <Text style={styles.lampiranTitle}>
            {(doc.customAttachment.title || "LAMPIRAN").toUpperCase()}
          </Text>
          {doc.customAttachment.description?.trim() ? (
            <Text style={styles.lampiranDesc}>
              {doc.customAttachment.description}
            </Text>
          ) : null}
          {doc.customAttachment.rows.length > 0 && (
            <View style={styles.table}>
              <View style={styles.tableHeaderRow}>
                <Text
                  style={[
                    styles.cellBorderRight,
                    {
                      width: "10%",
                      padding: 5,
                      fontFamily: "Times-Bold",
                      textAlign: "center",
                    },
                  ]}
                >
                  No
                </Text>
                <Text
                  style={[
                    styles.cellBorderRight,
                    {
                      width: "40%",
                      padding: 5,
                      fontFamily: "Times-Bold",
                      textAlign: "center",
                    },
                  ]}
                >
                  {doc.customAttachment.col1Label || "Uraian"}
                </Text>
                <Text
                  style={{
                    width: "50%",
                    padding: 5,
                    fontFamily: "Times-Bold",
                    textAlign: "center",
                  }}
                >
                  {doc.customAttachment.col2Label || "Keterangan"}
                </Text>
              </View>
              {doc.customAttachment.rows.map((row, idx) => (
                <View key={idx} style={styles.tableRow}>
                  <Text
                    style={[
                      styles.cellBorderRight,
                      { width: "10%", padding: 5, textAlign: "center" },
                    ]}
                  >
                    {idx + 1}
                  </Text>
                  <Text
                    style={[
                      styles.cellBorderRight,
                      { width: "40%", padding: 5 },
                    ]}
                  >
                    {row.col1 || "-"}
                  </Text>
                  <Text style={{ width: "50%", padding: 5 }}>
                    {row.col2 || "-"}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </Page>
      )}

      {/* Lampiran RAB (Permohonan Pencairan Dana) */}
      {doc.attachmentMode === "rab" && rab && (
        <>
          <Page size="A4" style={styles.page}>
            <PdfKopSurat
              letterhead={doc.letterhead}
              akprindLogo={akprindLogo}
              himakomLogo={himakomLogo}
            />
            <Text style={styles.lampiranLabel}>Lampiran</Text>
            <View style={styles.lampiranTitle}>
              <Text>RENCANA ANGGARAN DANA</Text>
              <Text>{rab.subtitle.toUpperCase()}</Text>
            </View>

            {rab.expenseSections.map((sec, sIdx) => {
              const subtotal = sectionTotals[sIdx]?.subtotal ?? 0;
              return (
                <View key={sIdx} wrap={false} style={styles.table}>
                  <Text style={styles.sectionBanner}>{sec.title}</Text>
                  <View style={styles.tableHeaderRow}>
                    <Text
                      style={[
                        styles.cellBorderRight,
                        {
                          width: "8%",
                          padding: 3,
                          fontSize: 9.5,
                          textAlign: "center",
                        },
                      ]}
                    >
                      No
                    </Text>
                    <Text
                      style={[
                        styles.cellBorderRight,
                        { width: "44%", padding: 3, fontSize: 9.5 },
                      ]}
                    >
                      Keterangan
                    </Text>
                    <Text
                      style={[
                        styles.cellBorderRight,
                        {
                          width: "10%",
                          padding: 3,
                          fontSize: 9.5,
                          textAlign: "center",
                        },
                      ]}
                    >
                      Qty
                    </Text>
                    <Text
                      style={[
                        styles.cellBorderRight,
                        {
                          width: "19%",
                          padding: 3,
                          fontSize: 9.5,
                          textAlign: "center",
                        },
                      ]}
                    >
                      Satuan
                    </Text>
                    <Text
                      style={{
                        width: "19%",
                        padding: 3,
                        fontSize: 9.5,
                        textAlign: "center",
                      }}
                    >
                      Total
                    </Text>
                  </View>
                  {sec.items.map((item, iIdx) => {
                    const rowTotal =
                      (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                    return (
                      <View key={iIdx} style={styles.tableRow}>
                        <Text
                          style={[
                            styles.cellBorderRight,
                            {
                              width: "8%",
                              padding: 3,
                              fontSize: 9.5,
                              textAlign: "center",
                            },
                          ]}
                        >
                          {iIdx + 1}
                        </Text>
                        <Text
                          style={[
                            styles.cellBorderRight,
                            { width: "44%", padding: 3, fontSize: 9.5 },
                          ]}
                        >
                          {item.description}
                        </Text>
                        <Text
                          style={[
                            styles.cellBorderRight,
                            {
                              width: "10%",
                              padding: 3,
                              fontSize: 9.5,
                              textAlign: "center",
                            },
                          ]}
                        >
                          {item.qty}
                        </Text>
                        <Text
                          style={[
                            styles.cellBorderRight,
                            {
                              width: "19%",
                              padding: 3,
                              fontSize: 9.5,
                              textAlign: "right",
                            },
                          ]}
                        >
                          {formatRupiah(item.unitPrice)}
                        </Text>
                        <Text
                          style={{
                            width: "19%",
                            padding: 3,
                            fontSize: 9.5,
                            textAlign: "right",
                          }}
                        >
                          {formatRupiah(rowTotal)}
                        </Text>
                      </View>
                    );
                  })}
                  <View style={styles.yellowRow}>
                    <Text
                      style={[
                        styles.cellBorderRight,
                        {
                          width: "81%",
                          padding: 3,
                          fontSize: 9.5,
                          textAlign: "center",
                        },
                      ]}
                    >
                      Jumlah
                    </Text>
                    <Text
                      style={{
                        width: "19%",
                        padding: 3,
                        fontSize: 9.5,
                        textAlign: "right",
                      }}
                    >
                      {formatRupiah(subtotal)}
                    </Text>
                  </View>
                </View>
              );
            })}

            {/* Ringkasan Pengeluaran */}
            <View wrap={false} style={styles.table}>
              <Text style={styles.sectionBanner}>PENGELUARAN</Text>
              <View style={styles.tableHeaderRow}>
                <Text
                  style={[
                    styles.cellBorderRight,
                    {
                      width: "70%",
                      padding: 3,
                      fontSize: 9.5,
                      fontFamily: "Times-Bold",
                      textAlign: "center",
                    },
                  ]}
                >
                  Keterangan
                </Text>
                <Text
                  style={{
                    width: "30%",
                    padding: 3,
                    fontSize: 9.5,
                    fontFamily: "Times-Bold",
                    textAlign: "center",
                  }}
                >
                  Total
                </Text>
              </View>
              {sectionTotals.map((sec, idx) => (
                <View key={idx} style={styles.tableRow}>
                  <Text
                    style={[
                      styles.cellBorderRight,
                      { width: "70%", padding: 3, fontSize: 9.5 },
                    ]}
                  >
                    {sec.title}
                  </Text>
                  <Text
                    style={{
                      width: "30%",
                      padding: 3,
                      fontSize: 9.5,
                      textAlign: "right",
                    }}
                  >
                    {formatRupiah(sec.subtotal)}
                  </Text>
                </View>
              ))}
              <View style={styles.yellowRow}>
                <Text
                  style={[
                    styles.cellBorderRight,
                    {
                      width: "70%",
                      padding: 3,
                      fontSize: 9.5,
                      textAlign: "center",
                    },
                  ]}
                >
                  Jumlah
                </Text>
                <Text
                  style={{
                    width: "30%",
                    padding: 3,
                    fontSize: 9.5,
                    textAlign: "right",
                  }}
                >
                  {formatRupiah(totalExpense)}
                </Text>
              </View>
            </View>
          </Page>

          {(rab.incomeItems ?? []).length > 0 && (
            <Page size="A4" style={styles.page}>
              <PdfKopSurat
                letterhead={doc.letterhead}
                akprindLogo={akprindLogo}
                himakomLogo={himakomLogo}
              />
              <View wrap={false} style={[styles.table, { marginTop: 8 }]}>
                <Text style={styles.sectionBanner}>PEMASUKAN</Text>
                <View style={styles.tableHeaderRow}>
                  <Text
                    style={[
                      styles.cellBorderRight,
                      {
                        width: "70%",
                        padding: 3,
                        fontSize: 9.5,
                        fontFamily: "Times-Bold",
                        textAlign: "center",
                      },
                    ]}
                  >
                    Keterangan
                  </Text>
                  <Text
                    style={{
                      width: "30%",
                      padding: 3,
                      fontSize: 9.5,
                      fontFamily: "Times-Bold",
                      textAlign: "center",
                    }}
                  >
                    Total
                  </Text>
                </View>
                {rab.incomeItems.map((inc, idx) => (
                  <View key={idx} style={styles.tableRow}>
                    <Text
                      style={[
                        styles.cellBorderRight,
                        { width: "70%", padding: 3, fontSize: 9.5 },
                      ]}
                    >
                      {inc.description}
                    </Text>
                    <Text
                      style={{
                        width: "30%",
                        padding: 3,
                        fontSize: 9.5,
                        textAlign: "right",
                      }}
                    >
                      {formatRupiah(inc.total)}
                    </Text>
                  </View>
                ))}
                <View style={styles.yellowRow}>
                  <Text
                    style={[
                      styles.cellBorderRight,
                      {
                        width: "70%",
                        padding: 3,
                        fontSize: 9.5,
                        textAlign: "center",
                      },
                    ]}
                  >
                    Jumlah
                  </Text>
                  <Text
                    style={{
                      width: "30%",
                      padding: 3,
                      fontSize: 9.5,
                      textAlign: "right",
                    }}
                  >
                    {formatRupiah(totalIncome)}
                  </Text>
                </View>
              </View>
            </Page>
          )}
        </>
      )}
    </Document>
  );
}

let cachedLogos: { akprind: string; himakom: string } | null = null;

async function fetchImageAsDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) return "";
  const blob = await res.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(blob);
  });
}

async function getLogoDataUrls() {
  if (cachedLogos && cachedLogos.akprind && cachedLogos.himakom) {
    return cachedLogos;
  }
  const [akprind, himakom] = await Promise.all([
    fetchImageAsDataUrl("/images/logo-akprind.png"),
    fetchImageAsDataUrl("/images/logo-himakom.png"),
  ]);
  cachedLogos = { akprind, himakom };
  return cachedLogos;
}

export async function generateLetterPdfBlob(
  form: LetterFormValues,
  signatories: SignatoryMap,
  letterhead: LetterheadData
): Promise<Blob> {
  const doc = buildLetterDocument(form, signatories, letterhead);
  const logos = await getLogoDataUrls();

  const instance = pdf(
    <LetterPdfDocument
      doc={doc}
      akprindLogo={logos.akprind}
      himakomLogo={logos.himakom}
    />
  );

  return instance.toBlob();
}
