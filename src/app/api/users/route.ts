import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-server";
import { sanitizeText } from "@/lib/sanitize";

const createUserSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  username: z.string().trim().min(3, "Username minimal 3 karakter").max(60),
  password: z.string().min(8, "Password minimal 8 karakter").max(100),
  role: z.enum(["ADMIN", "PANITIA", "USER"]).default("PANITIA"),
  committeeName: z.string().trim().max(100).optional().nullable(),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus Sekretaris Umum (Admin)." },
      { status: 403 }
    );
  }

  try {
    const users = await prisma.user.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        committeeName: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { letters: true },
        },
      },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar akun pengguna." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus Sekretaris Umum (Admin)." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data akun tidak valid." },
        { status: 400 }
      );
    }

    const name = sanitizeText(parsed.data.name);
    const username = sanitizeText(parsed.data.username).toLowerCase();
    const committeeName = parsed.data.committeeName
      ? sanitizeText(parsed.data.committeeName).toUpperCase()
      : null;

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json(
        { error: "Username tersebut sudah digunakan oleh akun lain." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        username,
        passwordHash,
        role: parsed.data.role,
        committeeName: parsed.data.role === "PANITIA" ? committeeName : null,
        isActive: parsed.data.isActive,
      },
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        committeeName: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { letters: true },
        },
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan akun pengguna." },
      { status: 500 }
    );
  }
}
