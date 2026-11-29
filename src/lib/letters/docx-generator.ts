import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import {
  buildLetterDocument,
  KOP_SURAT_STYLE,
  type BuiltLetterDocument,
  type TextRunSegment,
} from "./content";
import type {
  LetterFormValues,
  LetterheadData,
  SignatoryMap,
} from "./types";

const FONT_NAME = "Times New Roman";
const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};

const CELL_NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};

const SOLID_BORDER = {
  style: BorderStyle.SINGLE,
  size: 6,
  color: "000000",
};

let cachedLogoBuffers: {
  akprind: Uint8Array | null;
  himakom: Uint8Array | null;
} | null = null;

async function fetchLogoBytes(url: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

async function getLogoBytes() {
  if (cachedLogoBuffers) return cachedLogoBuffers;
  const [akprind, himakom] = await Promise.all([
    fetchLogoBytes("/images/logo-akprind.png"),
    fetchLogoBytes("/images/logo-himakom.png"),
  ]);
  cachedLogoBuffers = { akprind, himakom };
  return cachedLogoBuffers;
}

function buildKopSuratBlocks(
  letterhead: LetterheadData,
  akprindBytes: Uint8Array | null,
  himakomBytes: Uint8Array | null
): Array<Table | Paragraph> {
  const logoWidth = KOP_SURAT_STYLE.logoSizePx;
  const logoHeight = KOP_SURAT_STYLE.logoSizePx;
  const titleHalfPt = Math.round(KOP_SURAT_STYLE.titleFontSizePt * 2);
  const emailHalfPt = Math.round(KOP_SURAT_STYLE.emailFontSizePt * 2);

  const kopTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            borders: CELL_NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: akprindBytes
                  ? [
                    new ImageRun({
                      data: akprindBytes,
                      transformation: { width: logoWidth, height: logoHeight },
                      type: "png",
                    }),
                  ]
                  : [],
              }),
            ],
          }),
          new TableCell({
            width: { size: 68, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            borders: CELL_NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 10, line: 240 },
                children: [
                  new TextRun({
                    text: letterhead.university,
                    bold: true,
                    font: FONT_NAME,
                    size: titleHalfPt,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 10, line: 240 },
                children: [
                  new TextRun({
                    text: letterhead.faculty,
                    bold: true,
                    font: FONT_NAME,
                    size: titleHalfPt,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 10, line: 240 },
                children: [
                  new TextRun({
                    text: letterhead.department,
                    bold: true,
                    font: FONT_NAME,
                    size: titleHalfPt,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 20, line: 240 },
                children: [
                  new TextRun({
                    text: letterhead.organization,
                    bold: true,
                    font: FONT_NAME,
                    size: titleHalfPt,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0, line: 220 },
                children: [
                  new TextRun({
                    text: "E-mail : ",
                    italics: true,
                    font: FONT_NAME,
                    size: emailHalfPt,
                  }),
                  new TextRun({
                    text: letterhead.email,
                    italics: true,
                    color: "0563C1",
                    underline: {},
                    font: FONT_NAME,
                    size: emailHalfPt,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            borders: CELL_NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: himakomBytes
                  ? [
                    new ImageRun({
                      data: himakomBytes,
                      transformation: { width: logoWidth, height: logoHeight },
                      type: "png",
                    }),
                  ]
                  : [],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const doubleRuleParagraph = new Paragraph({
    spacing: { before: 60, after: 200 },
    border: {
      bottom: {
        style: BorderStyle.THICK_THIN_SMALL_GAP,
        size: 18,
        color: "000000",
        space: 1,
      },
    },
    children: [],
  });

  return [kopTable, doubleRuleParagraph];
}

function segmentsToRuns(segments: TextRunSegment[]): TextRun[] {
  return segments.map(
    (seg) =>
      new TextRun({
        text: seg.text,
        bold: Boolean(seg.bold),
        font: FONT_NAME,
        size: 23,
      })
  );
}

function buildSignatureTitleRuns(title: string): TextRun[] {
  return title.split("\n").map(
    (line, idx) =>
      new TextRun({
        text: line,
        bold: true,
        font: FONT_NAME,
        size: 21,
        break: idx > 0 ? 1 : 0,
      })
  );
}

function buildSignatureBlocks(doc: BuiltLetterDocument): Array<Paragraph | Table> {
  const blocks: Array<Paragraph | Table> = [];

  blocks.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 120, after: 40 },
      children: [
        new TextRun({
          text: doc.cityDateText,
          font: FONT_NAME,
          size: 22,
        }),
      ],
    })
  );

  blocks.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 20 },
      children: [
        new TextRun({
          text: doc.signatureOrgLines[0],
          font: FONT_NAME,
          size: 22,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
      children: [
        new TextRun({
          text: doc.signatureOrgLines[1],
          font: FONT_NAME,
          size: 22,
        }),
      ],
    })
  );

  for (const row of doc.signatureRows) {
    if (row.centered) {
      const col = row.columns[0];
      if (col.prefix) {
        blocks.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120, after: 40, line: 240 },
            children: [
              new TextRun({
                text: col.prefix,
                italics: true,
                font: FONT_NAME,
                size: 21,
              }),
            ],
          })
        );
      }
      blocks.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: col.prefix ? 0 : 140, after: 0, line: 260 },
          children: buildSignatureTitleRuns(col.signatory.title),
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 640, after: 0, line: 260 },
          children: [
            new TextRun({
              text: col.signatory.name,
              bold: true,
              underline: {},
              font: FONT_NAME,
              size: 21,
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 80, line: 240 },
          children: [
            new TextRun({
              text: `${col.signatory.idLabel}. ${col.signatory.idNumber}`,
              bold: true,
              font: FONT_NAME,
              size: 21,
            }),
          ],
        })
      );
    } else {
      blocks.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          rows: [
            new TableRow({
              children: row.columns.map(
                (col) =>
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: CELL_NO_BORDERS,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 0, after: 0, line: 260 },
                        children: buildSignatureTitleRuns(col.signatory.title),
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 640, after: 0, line: 260 },
                        children: [
                          new TextRun({
                            text: col.signatory.name,
                            bold: true,
                            underline: {},
                            font: FONT_NAME,
                            size: 21,
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 0, after: 40, line: 240 },
                        children: [
                          new TextRun({
                            text: `${col.signatory.idLabel}. ${col.signatory.idNumber}`,
                            bold: true,
                            font: FONT_NAME,
                            size: 21,
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            }),
          ],
        })
      );
    }
  }

  return blocks;
}

export async function generateLetterDocxBlob(
  form: LetterFormValues,
  signatories: SignatoryMap,
  letterhead: LetterheadData
): Promise<Blob> {
  const doc = buildLetterDocument(form, signatories, letterhead);
  const logos = await getLogoBytes();

  const metaTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: doc.headerFields.map(
      (field) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 10, type: WidthType.PERCENTAGE },
              borders: CELL_NO_BORDERS,
              children: [
                new Paragraph({
                  spacing: { before: 10, after: 10 },
                  children: [
                    new TextRun({
                      text: field.label,
                      font: FONT_NAME,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 3, type: WidthType.PERCENTAGE },
              borders: CELL_NO_BORDERS,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 10, after: 10 },
                  children: [
                    new TextRun({ text: ":", font: FONT_NAME, size: 22 }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 87, type: WidthType.PERCENTAGE },
              borders: CELL_NO_BORDERS,
              children: [
                new Paragraph({
                  spacing: { before: 10, after: 10 },
                  children: [
                    new TextRun({
                      text: field.value,
                      bold: Boolean(field.bold),
                      font: FONT_NAME,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
    ),
  });

  const recipientParagraphs = [
    new Paragraph({
      spacing: { before: 180, after: 20, line: 260 },
      children: [
        new TextRun({
          text: doc.recipientPrefix,
          font: FONT_NAME,
          size: 22,
        }),
      ],
    }),
    ...doc.recipientLines.map(
      (line, idx) =>
        new Paragraph({
          spacing: {
            before: 0,
            after: idx === doc.recipientLines.length - 1 ? 200 : 20,
            line: 260,
          },
          children: [
            new TextRun({
              text: line,
              bold: idx === 0,
              font: FONT_NAME,
              size: 22,
            }),
          ],
        })
    ),
  ];

  const scheduleTable = new Table({
    width: { size: 88, type: WidthType.PERCENTAGE },
    indent: { size: 780, type: WidthType.DXA },
    borders: NO_BORDERS,
    rows: doc.scheduleRows.map(
      (row) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 24, type: WidthType.PERCENTAGE },
              borders: CELL_NO_BORDERS,
              children: [
                new Paragraph({
                  spacing: { before: 20, after: 20 },
                  children: [
                    new TextRun({
                      text: row.label,
                      font: FONT_NAME,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 4, type: WidthType.PERCENTAGE },
              borders: CELL_NO_BORDERS,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 20, after: 20 },
                  children: [
                    new TextRun({ text: ":", font: FONT_NAME, size: 22 }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 72, type: WidthType.PERCENTAGE },
              borders: CELL_NO_BORDERS,
              children: [
                new Paragraph({
                  spacing: { before: 20, after: 20 },
                  children: [
                    new TextRun({
                      text: row.value,
                      font: FONT_NAME,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
    ),
  });

  const children: Array<Paragraph | Table> = [
    ...buildKopSuratBlocks(doc.letterhead, logos.akprind, logos.himakom),
    metaTable,
    ...recipientParagraphs,
    new Paragraph({
      spacing: { before: 60, after: 100 },
      children: [
        new TextRun({
          text: doc.openingSalutation,
          font: FONT_NAME,
          size: 23,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { firstLine: 620 },
      spacing: { before: 0, after: 140, line: 300 },
      children: segmentsToRuns(doc.bodyParagraph),
    }),
    scheduleTable,
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { firstLine: 620 },
      spacing: { before: 140, after: 200, line: 300 },
      children: segmentsToRuns(doc.closingParagraph),
    }),
    ...buildSignatureBlocks(doc),
  ];

  if (doc.hasAttachmentPage) {
    children.push(
      new Paragraph({
        children: [new PageBreak()],
      }),
      ...buildKopSuratBlocks(doc.letterhead, logos.akprind, logos.himakom),
      new Paragraph({
        spacing: { before: 60, after: 140 },
        children: [
          new TextRun({
            text: "Lampiran",
            italics: true,
            font: FONT_NAME,
            size: 22,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 40, after: 200 },
        children: [
          new TextRun({
            text: "DAFTAR PERLENGKAPAN YANG DIPINJAM",
            bold: true,
            font: FONT_NAME,
            size: 23,
          }),
        ],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: SOLID_BORDER,
          bottom: SOLID_BORDER,
          left: SOLID_BORDER,
          right: SOLID_BORDER,
          insideHorizontal: SOLID_BORDER,
          insideVertical: SOLID_BORDER,
        },
        rows: [
          new TableRow({
            tableHeader: true,
            children: [
              new TableCell({
                width: { size: 10, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 80, after: 80 },
                    children: [
                      new TextRun({
                        text: "No",
                        bold: true,
                        font: FONT_NAME,
                        size: 22,
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 65, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 80, after: 80 },
                    children: [
                      new TextRun({
                        text: "Nama Barang",
                        bold: true,
                        font: FONT_NAME,
                        size: 22,
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 25, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 80, after: 80 },
                    children: [
                      new TextRun({
                        text: "Jumlah",
                        bold: true,
                        font: FONT_NAME,
                        size: 22,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          ...doc.attachmentItems.map(
            (item, idx) =>
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 10, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 60, after: 60 },
                        children: [
                          new TextRun({
                            text: String(idx + 1),
                            font: FONT_NAME,
                            size: 22,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 65, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 60, after: 60 },
                        children: [
                          new TextRun({
                            text: item.name || "-",
                            font: FONT_NAME,
                            size: 22,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 25, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 60, after: 60 },
                        children: [
                          new TextRun({
                            text: item.quantity || "-",
                            font: FONT_NAME,
                            size: 22,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              })
          ),
        ],
      })
    );
  }

  const wordDocument = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906,
              height: 16838,
            },
            margin: {
              top: 720,
              bottom: 860,
              left: 1134,
              right: 1134,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(wordDocument);
}
