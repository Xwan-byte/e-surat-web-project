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
import { formatRupiah } from "./format";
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

const ALL_SOLID_BORDERS = {
  top: SOLID_BORDER,
  bottom: SOLID_BORDER,
  left: SOLID_BORDER,
  right: SOLID_BORDER,
  insideHorizontal: SOLID_BORDER,
  insideVertical: SOLID_BORDER,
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

  const centerParagraphs: Paragraph[] = [
    letterhead.university,
    letterhead.faculty,
    letterhead.department,
    letterhead.organization,
    ...(letterhead.committeeLine ? [letterhead.committeeLine] : []),
  ].map(
    (line) =>
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 10, line: 240 },
        children: [
          new TextRun({
            text: line.toUpperCase(),
            bold: true,
            font: FONT_NAME,
            size: titleHalfPt,
          }),
        ],
      })
  );

  centerParagraphs.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 10, after: 0, line: 220 },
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
    })
  );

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
            children: centerParagraphs,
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
    spacing: { before: 60, after: 180 },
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
      spacing: { before: 100, after: 40 },
      children: [
        new TextRun({
          text: doc.cityDateText,
          font: FONT_NAME,
          size: 22,
        }),
      ],
    })
  );

  doc.signatureOrgLines.forEach((line, idx) => {
    blocks.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: {
          before: 0,
          after: idx === doc.signatureOrgLines.length - 1 ? 180 : 20,
        },
        children: [
          new TextRun({
            text: line,
            font: FONT_NAME,
            size: 22,
          }),
        ],
      })
    );
  });

  for (const row of doc.signatureRows) {
    if (row.groupPrefix) {
      blocks.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 100, after: 60, line: 240 },
          children: [
            new TextRun({
              text: row.groupPrefix,
              italics: true,
              font: FONT_NAME,
              size: 21,
            }),
          ],
        })
      );
    }

    if (row.centered) {
      const col = row.columns[0];
      if (col.prefix) {
        blocks.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 40, line: 240 },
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
          spacing: { before: col.prefix ? 0 : 120, after: 0, line: 260 },
          children: buildSignatureTitleRuns(col.signatory.title),
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 560, after: 0, line: 260 },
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
          spacing: { before: 0, after: 60, line: 240 },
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
                        spacing: { before: 560, after: 0, line: 260 },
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
      spacing: { before: 160, after: 20, line: 260 },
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
            after: idx === doc.recipientLines.length - 1 ? 180 : 20,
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

  const scheduleTable =
    doc.scheduleRows.length > 0
      ? new Table({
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
        })
      : null;

  const children: Array<Paragraph | Table> = [
    ...buildKopSuratBlocks(doc.letterhead, logos.akprind, logos.himakom),
    metaTable,
    ...recipientParagraphs,
    new Paragraph({
      spacing: { before: 40, after: 80 },
      children: [
        new TextRun({
          text: doc.openingSalutation,
          font: FONT_NAME,
          size: 23,
        }),
      ],
    }),
    ...doc.bodyParagraphs.map(
      (para) =>
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          indent: { firstLine: 620 },
          spacing: { before: 0, after: 120, line: 290 },
          children: segmentsToRuns(para),
        })
    ),
    ...(scheduleTable ? [scheduleTable] : []),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { firstLine: 620 },
      spacing: { before: scheduleTable ? 120 : 0, after: 180, line: 290 },
      children: segmentsToRuns(doc.closingParagraph),
    }),
    ...buildSignatureBlocks(doc),
  ];

  // Lampiran Barang
  if (doc.attachmentMode === "barang") {
    children.push(
      new Paragraph({ children: [new PageBreak()] }),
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
        borders: ALL_SOLID_BORDERS,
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

  // Lampiran Kustom (Peminjaman Ruangan / Undangan)
  if (doc.attachmentMode === "custom" && doc.customAttachment) {
    const custom = doc.customAttachment;
    children.push(
      new Paragraph({ children: [new PageBreak()] }),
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
        spacing: { before: 40, after: 180 },
        children: [
          new TextRun({
            text: (custom.title || "LAMPIRAN").toUpperCase(),
            bold: true,
            font: FONT_NAME,
            size: 23,
          }),
        ],
      })
    );

    if (custom.description?.trim()) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { before: 0, after: 180, line: 280 },
          children: [
            new TextRun({
              text: custom.description,
              font: FONT_NAME,
              size: 22,
            }),
          ],
        })
      );
    }

    if (custom.rows.length > 0) {
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: ALL_SOLID_BORDERS,
          rows: [
            new TableRow({
              tableHeader: true,
              children: [
                new TableCell({
                  width: { size: 10, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      spacing: { before: 70, after: 70 },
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
                  width: { size: 40, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      spacing: { before: 70, after: 70 },
                      children: [
                        new TextRun({
                          text: custom.col1Label || "Uraian",
                          bold: true,
                          font: FONT_NAME,
                          size: 22,
                        }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      spacing: { before: 70, after: 70 },
                      children: [
                        new TextRun({
                          text: custom.col2Label || "Keterangan",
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
            ...custom.rows.map(
              (r, idx) =>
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
                      width: { size: 40, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          spacing: { before: 60, after: 60 },
                          children: [
                            new TextRun({
                              text: r.col1 || "-",
                              font: FONT_NAME,
                              size: 22,
                            }),
                          ],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          spacing: { before: 60, after: 60 },
                          children: [
                            new TextRun({
                              text: r.col2 || "-",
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
  }

  // Lampiran RAB (Permohonan Pencairan Dana)
  if (doc.attachmentMode === "rab" && doc.budgetPlan) {
    const rab = doc.budgetPlan;
    const sectionTotals = rab.expenseSections.map((sec) => ({
      title: sec.title,
      subtotal: sec.items.reduce(
        (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0),
        0
      ),
    }));
    const totalExpense = sectionTotals.reduce((s, x) => s + x.subtotal, 0);
    const totalIncome = (rab.incomeItems ?? []).reduce(
      (s, x) => s + (Number(x.total) || 0),
      0
    );

    children.push(
      new Paragraph({ children: [new PageBreak()] }),
      ...buildKopSuratBlocks(doc.letterhead, logos.akprind, logos.himakom),
      new Paragraph({
        spacing: { before: 40, after: 100 },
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
        spacing: { before: 20, after: 20 },
        children: [
          new TextRun({
            text: "RENCANA ANGGARAN DANA",
            bold: true,
            font: FONT_NAME,
            size: 22,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 160 },
        children: [
          new TextRun({
            text: rab.subtitle.toUpperCase(),
            bold: true,
            font: FONT_NAME,
            size: 22,
          }),
        ],
      })
    );

    rab.expenseSections.forEach((sec, sIdx) => {
      const subtotal = sectionTotals[sIdx]?.subtotal ?? 0;
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: ALL_SOLID_BORDERS,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  columnSpan: 5,
                  children: [
                    new Paragraph({
                      spacing: { before: 40, after: 40 },
                      children: [
                        new TextRun({
                          text: sec.title,
                          bold: true,
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 8, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({ text: "No", font: FONT_NAME, size: 20 }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 44, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "Keterangan",
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 10, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({ text: "Qty", font: FONT_NAME, size: 20 }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 19, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: "Satuan",
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 19, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: "Total",
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            ...sec.items.map((it, iIdx) => {
              const rowTotal =
                (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
              return new TableRow({
                children: [
                  new TableCell({
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({
                            text: String(iIdx + 1),
                            font: FONT_NAME,
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: it.description,
                            font: FONT_NAME,
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({
                            text: String(it.qty),
                            font: FONT_NAME,
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [
                          new TextRun({
                            text: formatRupiah(it.unitPrice),
                            font: FONT_NAME,
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [
                          new TextRun({
                            text: formatRupiah(rowTotal),
                            font: FONT_NAME,
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              });
            }),
            new TableRow({
              children: [
                new TableCell({
                  columnSpan: 4,
                  shading: { fill: "FFFF00" },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: "Jumlah",
                          bold: true,
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  shading: { fill: "FFFF00" },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.RIGHT,
                      children: [
                        new TextRun({
                          text: formatRupiah(subtotal),
                          bold: true,
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { before: 80, after: 80 }, children: [] })
      );
    });

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: ALL_SOLID_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                columnSpan: 2,
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: "PENGELUARAN",
                        bold: true,
                        font: FONT_NAME,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({
                width: { size: 70, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: "Keterangan",
                        bold: true,
                        font: FONT_NAME,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 30, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: "Total",
                        bold: true,
                        font: FONT_NAME,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          ...sectionTotals.map(
            (s) =>
              new TableRow({
                children: [
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: s.title,
                            font: FONT_NAME,
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [
                          new TextRun({
                            text: formatRupiah(s.subtotal),
                            font: FONT_NAME,
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              })
          ),
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: "FFFF00" },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: "Jumlah",
                        bold: true,
                        font: FONT_NAME,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                shading: { fill: "FFFF00" },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [
                      new TextRun({
                        text: formatRupiah(totalExpense),
                        bold: true,
                        font: FONT_NAME,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );

    if ((rab.incomeItems ?? []).length > 0) {
      children.push(
        new Paragraph({ children: [new PageBreak()] }),
        ...buildKopSuratBlocks(doc.letterhead, logos.akprind, logos.himakom),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: ALL_SOLID_BORDERS,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  columnSpan: 2,
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "PEMASUKAN",
                          bold: true,
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 70, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: "Keterangan",
                          bold: true,
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 30, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: "Total",
                          bold: true,
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            ...rab.incomeItems.map(
              (inc) =>
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: inc.description,
                              font: FONT_NAME,
                              size: 20,
                            }),
                          ],
                        }),
                      ],
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          children: [
                            new TextRun({
                              text: formatRupiah(inc.total),
                              font: FONT_NAME,
                              size: 20,
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                })
            ),
            new TableRow({
              children: [
                new TableCell({
                  shading: { fill: "FFFF00" },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: "Jumlah",
                          bold: true,
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  shading: { fill: "FFFF00" },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.RIGHT,
                      children: [
                        new TextRun({
                          text: formatRupiah(totalIncome),
                          bold: true,
                          font: FONT_NAME,
                          size: 20,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
    }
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
              top: 680,
              bottom: 720,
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
