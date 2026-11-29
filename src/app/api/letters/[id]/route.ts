import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getActiveSession, requireAdminSession } from "@/lib/auth-server";
import {
  letterFormSchema,
  sanitizeLetterFormInput,
} from "@/lib/letters/schemas";
import { getSignatoriesAndLetterhead } from "@/lib/letters/server-data";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const letter = await prisma.letter.findUnique({
      where: { id },
      include: {
        createdBy: { select: { name: true, email: true } },
      },
    });

    if (!letter) {
      return NextResponse.json(
        { error: "Surat tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ letter });
  } catch (error) {
    console.error("GET /api/letters/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail surat." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.letter.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Surat tidak ditemukan." },
        { status: 404 }
      );
    }

    const raw = await request.json();
    const parsed = letterFormSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Data surat tidak valid.",
        },
        { status: 400 }
      );
    }

    const clean = sanitizeLetterFormInput(parsed.data);

    const duplicate = await prisma.letter.findFirst({
      where: {
        letterNumber: clean.letterNumber,
        NOT: { id },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          error: `Nomor surat "${clean.letterNumber}" sudah dipakai oleh surat lain.`,
        },
        { status: 409 }
      );
    }

    const { signatories } = await getSignatoriesAndLetterhead();

    const updated = await prisma.letter.update({
      where: { id },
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
      },
    });

    return NextResponse.json({ letter: updated });
  } catch (error) {
    console.error("PUT /api/letters/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui surat." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: "Akses ditolak. Hanya Admin yang dapat menghapus arsip surat." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.letter.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Surat tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.letter.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/letters/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus surat." },
      { status: 500 }
    );
  }
}
