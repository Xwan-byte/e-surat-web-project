import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getActiveSession } from "@/lib/auth-server";
import {
  letterFormSchema,
  sanitizeLetterFormInput,
} from "@/lib/letters/schemas";
import { getSignatoriesAndLetterhead } from "@/lib/letters/server-data";
import {
  resolveEffectiveLetterhead,
  resolveEffectiveSignatories,
} from "@/lib/letters/content";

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
        createdBy: { select: { name: true, username: true, role: true } },
      },
    });

    if (!letter) {
      return NextResponse.json(
        { error: "Surat tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      (session.role !== "ADMIN" && letter.createdById !== session.userId) ||
      (session.role === "ADMIN" && letter.scope !== "HIMAKOM")
    ) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin mengakses surat ini." },
        { status: 403 }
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

    if (
      (session.role !== "ADMIN" && existing.createdById !== session.userId) ||
      (session.role === "ADMIN" && existing.scope !== "HIMAKOM")
    ) {
      return NextResponse.json(
        { error: "Anda hanya dapat mengubah surat pada lingkup akun Anda." },
        { status: 403 }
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
    clean.scope = session.role === "ADMIN" ? "HIMAKOM" : "PANITIA";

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

    const { signatories, letterhead } = await getSignatoriesAndLetterhead();
    const effectiveSignatories = resolveEffectiveSignatories(signatories, clean);
    const effectiveLetterhead = resolveEffectiveLetterhead(letterhead, clean);

    const updated = await prisma.letter.update({
      where: { id },
      data: {
        scope: clean.scope,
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
        signatoriesSnapshot:
          effectiveSignatories as unknown as Prisma.InputJsonValue,
        letterheadSnapshot:
          effectiveLetterhead as unknown as Prisma.InputJsonValue,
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

    // Pemisahan mutlak: Admin (Sekum) hapus arsip HIMAKOM; Sekretaris Panitia hapus suratnya sendiri
    if (
      (session.role !== "ADMIN" && existing.createdById !== session.userId) ||
      (session.role === "ADMIN" && existing.scope !== "HIMAKOM")
    ) {
      return NextResponse.json(
        { error: "Anda hanya dapat menghapus surat pada lingkup akun Anda." },
        { status: 403 }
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
