import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sanitizeText } from "@/lib/sanitize";

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter")
      .max(100, "Nama terlalu panjang"),
    username: z
      .string()
      .trim()
      .min(3, "Username minimal 3 karakter")
      .max(60, "Username maksimal 60 karakter"),
    committeeName: z
      .string()
      .trim()
      .min(2, "Nama kepanitiaan wajib diisi (mis. PANITIA MAKRAB)")
      .max(100),
    password: z
      .string()
      .min(8, "Password minimal 8 karakter")
      .max(100, "Password terlalu panjang"),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak cocok",
  });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Data pendaftaran tidak valid.",
        },
        { status: 400 }
      );
    }

    const name = sanitizeText(parsed.data.name);
    const username = sanitizeText(parsed.data.username).toLowerCase();
    const committeeName = sanitizeText(parsed.data.committeeName).toUpperCase();

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json(
        { error: "Username tersebut sudah digunakan. Silakan pilih username lain." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    await prisma.user.create({
      data: {
        name,
        username,
        passwordHash,
        role: "PANITIA",
        committeeName,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        message:
          "Pendaftaran Sekretaris Panitia berhasil. Akun Anda sudah aktif dan dapat langsung digunakan untuk login.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses pendaftaran." },
      { status: 500 }
    );
  }
}
