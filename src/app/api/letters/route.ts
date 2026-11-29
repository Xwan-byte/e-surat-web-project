import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getActiveSession } from "@/lib/auth-server";
import { sanitizeText } from "@/lib/sanitize";
import {
  letterCategoryEnum,
  letterFormSchema,
  sanitizeLetterFormInput,
} from "@/lib/letters/schemas";
import {
  getNextSequenceNumber,
  getSignatoriesAndLetterhead,
} from "@/lib/letters/server-data";

export async function GET(request: Request) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const q = sanitizeText(searchParams.get("q") || "");
    const categoryParam = searchParams.get("category") || "";

    const where: Prisma.LetterWhereInput = {};

    if (categoryParam && categoryParam !== "all") {
      const catParsed = letterCategoryEnum.safeParse(categoryParam);
      if (catParsed.success) {
        where.category = catParsed.data;
      }
    }

    if (q) {
      where.OR = [
        { letterNumber: { contains: q, mode: "insensitive" } },
        { activityName: { contains: q, mode: "insensitive" } },
        { subject: { contains: q, mode: "insensitive" } },
      ];
    }

    const [letters, nextSequenceNumber] = await Promise.all([
      prisma.letter.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          createdBy: {
            select: { name: true, email: true },
          },
        },
      }),
      getNextSequenceNumber(),
    ]);

    return NextResponse.json({ letters, nextSequenceNumber });
  } catch (error) {
    console.error("GET /api/letters error:", error);
    return NextResponse.json(
      { error: "Gagal memuat riwayat surat." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const parsed = letterFormSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Data surat tidak valid.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const clean = sanitizeLetterFormInput(parsed.data);

    const existingNumber = await prisma.letter.findUnique({
      where: { letterNumber: clean.letterNumber },
    });

    if (existingNumber) {
      return NextResponse.json(
        {
          error: `Nomor surat "${clean.letterNumber}" sudah terdaftar. Silakan gunakan nomor urut atau kode surat lain.`,
        },
        { status: 409 }
      );
    }

    const { signatories } = await getSignatoriesAndLetterhead();

    const created = await prisma.letter.create({
      data: {
        category: clean.category,
        letterNumber: clean.letterNumber,
        sequenceNumber: clean.sequenceNumber,
        unitCode: clean.unitCode,
        letterDate: new Date(`${clean.letterDate}T00:00:00.000Z`),
        attachment: clean.attachment,
        subject: clean.subject,
        recipient: clean.recipient,
        activityName: clean.activityName,
        activityDate: new Date(`${clean.activityDate}T00:00:00.000Z`),
        activityTime: clean.activityTime,
        activityPlace: clean.activityPlace,
        payload: clean.payload as Prisma.InputJsonValue,
        signatoriesSnapshot: signatories as unknown as Prisma.InputJsonValue,
        createdById: session.userId,
      },
    });

    return NextResponse.json({ letter: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/letters error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan surat ke database." },
      { status: 500 }
    );
  }
}
