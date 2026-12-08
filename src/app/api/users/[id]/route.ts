import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-server";
import { sanitizeText } from "@/lib/sanitize";

const updateUserSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100).optional(),
  username: z.string().trim().min(3, "Username minimal 3 karakter").max(60).optional(),
  role: z.enum(["ADMIN", "PANITIA", "USER"]).optional(),
  committeeName: z.string().trim().max(100).optional().nullable(),
  isActive: z.boolean().optional(),
  newPassword: z
    .string()
    .min(8, "Password baru minimal 8 karakter")
    .max(100)
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus Sekretaris Umum (Admin)." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json(
        { error: "Akun pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Data pembaruan tidak valid.",
        },
        { status: 400 }
      );
    }

    const { name, username, role, committeeName, isActive, newPassword } =
      parsed.data;

    if (id === admin.userId) {
      if (role && role !== "ADMIN") {
        return NextResponse.json(
          { error: "Anda tidak dapat menurunkan role akun Admin milik sendiri." },
          { status: 400 }
        );
      }
      if (isActive === false) {
        return NextResponse.json(
          { error: "Anda tidak dapat menonaktifkan akun Anda sendiri." },
          { status: 400 }
        );
      }
    }

    const dataToUpdate: {
      name?: string;
      username?: string;
      role?: string;
      committeeName?: string | null;
      isActive?: boolean;
      passwordHash?: string;
    } = {};

    if (name !== undefined) dataToUpdate.name = sanitizeText(name);
    if (username !== undefined) {
      const cleanUsername = sanitizeText(username).toLowerCase();
      const dup = await prisma.user.findFirst({
        where: { username: cleanUsername, NOT: { id } },
      });
      if (dup) {
        return NextResponse.json(
          { error: "Username tersebut sudah dipakai oleh akun lain." },
          { status: 409 }
        );
      }
      dataToUpdate.username = cleanUsername;
    }
    if (role !== undefined) dataToUpdate.role = role;
    if (committeeName !== undefined) {
      dataToUpdate.committeeName = committeeName
        ? sanitizeText(committeeName).toUpperCase()
        : null;
    }
    if (isActive !== undefined) dataToUpdate.isActive = isActive;
    if (newPassword !== undefined) {
      dataToUpdate.passwordHash = await bcrypt.hash(newPassword, 12);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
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

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("PATCH /api/users/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui akun pengguna." },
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
      { error: "Akses ditolak. Khusus Sekretaris Umum (Admin)." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    if (id === admin.userId) {
      return NextResponse.json(
        { error: "Anda tidak dapat menghapus akun yang sedang digunakan." },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json(
        { error: "Akun pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/users/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus akun pengguna." },
      { status: 500 }
    );
  }
}
