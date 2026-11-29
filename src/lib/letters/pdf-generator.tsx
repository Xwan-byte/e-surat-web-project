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
  type BuiltLetterDocument,
} from "./content";
import type {
  LetterFormValues,
  LetterheadData,
  SignatoryMap,
} from "./types";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Times-Roman",
    fontSize: 11,
    lineHeight: 1.42,
    paddingTop: 34,
    paddingBottom: 42,
    paddingHorizontal: 52,
    color: "#000000",
    backgroundColor: "#FFFFFF",
  },
  kopWrapper: {
    marginBottom: 14,
  },
  kopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 6,
  },
  kopLogoBox: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  kopLogo: {
    width: 54,
    height: 54,
    objectFit: "contain",
  },
  kopCenter: {
    flex: 1,
    textAlign: "center",
    paddingHorizontal: 6,
  },
  kopUni: {
    fontFamily: "Times-Bold",
    fontSize: 12,
    lineHeight: 1.2,
  },
  kopFac: {
    fontFamily: "Times-Bold",
    fontSize: 11,
    lineHeight: 1.2,
  },
  kopOrg: {
    fontFamily: "Times-Bold",
    fontSize: 10.5,
    lineHeight: 1.2,
  },
  kopEmail: {
    fontFamily: "Times-Roman",
    fontSize: 9,
    lineHeight: 1.2,
    marginTop: 2,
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
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    marginBottom: 1.5,
  },
  metaLabel: {
    width: 48,
  },
  metaColon: {
    width: 12,
    textAlign: "center",
  },
  metaValue: {
    flex: 1,
  },
  recipientBlock: {
    marginBottom: 14,
    lineHeight: 1.32,
  },
  recipientFirst: {
    fontFamily: "Times-Bold",
  },
  opening: {
    marginBottom: 6,
  },
  paragraph: {
    marginBottom: 10,
    textAlign: "justify",
    textIndent: 28,
  },
  boldText: {
    fontFamily: "Times-Bold",
  },
  scheduleTable: {
    marginLeft: 28,
    marginBottom: 10,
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
    marginBottom: 20,
    textAlign: "justify",
    textIndent: 28,
  },
  cityDate: {
    textAlign: "right",
    marginBottom: 3,
  },
  sigOrgHeader: {
    textAlign: "center",
    fontFamily: "Times-Bold",
    lineHeight: 1.3,
    marginBottom: 16,
  },
  sigRowTwoCol: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  sigRowCenter: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 10,
  },
  sigColHalf: {
    width: "46%",
    textAlign: "center",
    fontSize: 10.5,
    lineHeight: 1.25,
  },
  sigColCenter: {
    width: "60%",
    textAlign: "center",
    fontSize: 10.5,
    lineHeight: 1.25,
  },
  sigTitleBox: {
    minHeight: 28,
  },
  sigSpace: {
    height: 46,
  },
  sigName: {
    fontFamily: "Times-Bold",
    textDecoration: "underline",
  },
  lampiranLabel: {
    marginBottom: 12,
    fontSize: 11,
  },
  lampiranTitle: {
    fontFamily: "Times-Bold",
    fontSize: 12,
    textAlign: "center",
    marginBottom: 14,
  },
  table: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#000000",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
  },
  thNo: {
    width: "10%",
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#000000",
    padding: 6,
    fontFamily: "Times-Bold",
    textAlign: "center",
  },
  thName: {
    width: "66%",
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#000000",
    padding: 6,
    fontFamily: "Times-Bold",
    textAlign: "left",
  },
  thQty: {
    width: "24%",
    borderBottomWidth: 1,
    borderColor: "#000000",
    padding: 6,
    fontFamily: "Times-Bold",
    textAlign: "center",
  },
  tdNo: {
    width: "10%",
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#000000",
    padding: 5,
    textAlign: "center",
  },
  tdName: {
    width: "66%",
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#000000",
    padding: 5,
    textAlign: "left",
  },
  tdQty: {
    width: "24%",
    borderBottomWidth: 1,
    borderColor: "#000000",
    padding: 5,
    textAlign: "center",
  },
  tdLastNo: {
    width: "10%",
    borderRightWidth: 1,
    borderColor: "#000000",
    padding: 5,
    textAlign: "center",
  },
  tdLastName: {
    width: "66%",
    borderRightWidth: 1,
    borderColor: "#000000",
    padding: 5,
    textAlign: "left",
  },
  tdLastQty: {
    width: "24%",
    padding: 5,
    textAlign: "center",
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
          <Text style={styles.kopUni}>{letterhead.university}</Text>
          <Text style={styles.kopFac}>{letterhead.faculty}</Text>
          <Text style={styles.kopOrg}>{letterhead.department}</Text>
          <Text style={styles.kopOrg}>{letterhead.organization}</Text>
          <Text style={styles.kopEmail}>E-mail: {letterhead.email}</Text>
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
              <Text style={styles.metaValue}>{field.value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.recipientBlock}>
          <Text>Kepada Yth.</Text>
          {doc.recipientLines.map((line, idx) => (
            <Text key={idx} style={idx === 0 ? styles.recipientFirst : undefined}>
              {line}
            </Text>
          ))}
        </View>

        <Text style={styles.opening}>{doc.openingSalutation}</Text>

        <Text style={styles.paragraph}>
          {doc.bodyParagraph.map((seg, idx) =>
            seg.bold ? (
              <Text key={idx} style={styles.boldText}>
                {seg.text}
              </Text>
            ) : (
              <Text key={idx}>{seg.text}</Text>
            )
          )}
        </Text>

        <View style={styles.scheduleTable}>
          {doc.scheduleRows.map((row) => (
            <View key={row.label} style={styles.scheduleRow}>
              <Text style={styles.scheduleLabel}>{row.label}</Text>
              <Text style={styles.scheduleColon}>:</Text>
              <Text style={styles.scheduleValue}>{row.value}</Text>
            </View>
          ))}
        </View>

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
          <Text>{doc.signatureOrgLines[0]}</Text>
          <Text>{doc.signatureOrgLines[1]}</Text>
        </View>

        {doc.signatureRows.map((row, rIdx) => (
          <View
            key={rIdx}
            style={row.centered ? styles.sigRowCenter : styles.sigRowTwoCol}
          >
            {row.columns.map((col, cIdx) => (
              <View
                key={cIdx}
                style={row.centered ? styles.sigColCenter : styles.sigColHalf}
              >
                {col.prefix ? <Text>{col.prefix}</Text> : null}
                <View style={styles.sigTitleBox}>
                  <Text>{col.signatory.title}</Text>
                </View>
                <View style={styles.sigSpace} />
                <Text style={styles.sigName}>{col.signatory.name}</Text>
                <Text>
                  {col.signatory.idLabel}. {col.signatory.idNumber}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </Page>

      {doc.hasAttachmentPage && (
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
              <Text style={styles.thNo}>No</Text>
              <Text style={styles.thName}>Nama Barang</Text>
              <Text style={styles.thQty}>Jumlah</Text>
            </View>
            {doc.attachmentItems.map((item, idx) => {
              const isLast = idx === doc.attachmentItems.length - 1;
              return (
                <View key={idx} style={styles.tableRow}>
                  <Text style={isLast ? styles.tdLastNo : styles.tdNo}>
                    {idx + 1}
                  </Text>
                  <Text style={isLast ? styles.tdLastName : styles.tdName}>
                    {item.name || "-"}
                  </Text>
                  <Text style={isLast ? styles.tdLastQty : styles.tdQty}>
                    {item.quantity || "-"}
                  </Text>
                </View>
              );
            })}
          </View>
        </Page>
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
