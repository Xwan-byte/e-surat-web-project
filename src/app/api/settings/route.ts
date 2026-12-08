import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActiveSession, requireAdminSession } from "@/lib/auth-server";
import { sanitizeText } from "@/lib/sanitize";
import { getSignatoriesAndLetterhead } from "@/lib/letters/server-data";

const signatoryItemSchema = z.object({
  roleKey: z.enum(["ketua_himakom", "sekretaris", "ketua_prodi", "dekan_fsti"]),
  title: z.string().trim().min(2, "Jabatan wajib diisi").max(150),
  name: z.string().trim().min(2, "Nama pejabat wajib diisi").max(150),
  idLabel: z.enum(["NIM", "NIK"]),
  idNumber: z.string().trim().min(2, "Nomor NIM/NIK wajib diisi").max(50),
});

const updateSettingsSchema = z.object({
  signatories: z.array(signatoryItemSchema).length(4),
  letterhead: z.object({
    university: z.string().trim().min(2).max(150),
    faculty: z.string().trim().min(2).max(150),
    department: z.string().trim().min(2).max(150),
    organization: z.string().trim().min(2).max(150),
    email: z.string().trim().email("Format email kop surat tidak valid"),
    city: z.string().trim().min(2).max(80),
    appLogoDataUrl: z
      .string()
      .max(600_000, "Ukuran file logo terlalu besar (maks. ~400KB)")
      .refine(
        (val) =>
          val === "" ||
          /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(
            val
          ),
        "Format logo harus berupa gambar PNG, JPG, atau WebP"
      )
      .nullable()
      .optional(),
  }),
});

export async function GET() {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getSignatoriesAndLetterhead();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil pengaturan penandatangan." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json(
      {
        error:
          "Akses ditolak. Hanya Sekretaris Umum (Admin) yang dapat mengubah pengaturan pejabat, kop surat, dan logo.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Data pengaturan tidak valid.",
        },
        { status: 400 }
      );
    }

    const { signatories, letterhead } = parsed.data;
    const sortMap: Record<string, number> = {
      ketua_himakom: 1,
      sekretaris: 2,
      ketua_prodi: 3,
      dekan_fsti: 4,
    };

    const nextAppLogo =
      letterhead.appLogoDataUrl === ""
        ? null
        : letterhead.appLogoDataUrl ?? undefined;

    await prisma.$transaction([
      ...signatories.map((sig) =>
        prisma.signatory.upsert({
          where: { roleKey: sig.roleKey },
          update: {
            title: sanitizeText(sig.title, true),
            name: sanitizeText(sig.name),
            idLabel: sig.idLabel,
            idNumber: sanitizeText(sig.idNumber),
            sortOrder: sortMap[sig.roleKey] ?? 1,
          },
          create: {
            roleKey: sig.roleKey,
            title: sanitizeText(sig.title, true),
            name: sanitizeText(sig.name),
            idLabel: sig.idLabel,
            idNumber: sanitizeText(sig.idNumber),
            sortOrder: sortMap[sig.roleKey] ?? 1,
          },
        })
      ),
      prisma.letterheadSetting.upsert({
        where: { id: "default" },
        update: {
          university: sanitizeText(letterhead.university).toUpperCase(),
          faculty: sanitizeText(letterhead.faculty).toUpperCase(),
          department: sanitizeText(letterhead.department).toUpperCase(),
          organization: sanitizeText(letterhead.organization).toUpperCase(),
          email: sanitizeText(letterhead.email),
          city: sanitizeText(letterhead.city),
          ...(nextAppLogo !== undefined ? { appLogoDataUrl: nextAppLogo } : {}),
        },
        create: {
          id: "default",
          university: sanitizeText(letterhead.university).toUpperCase(),
          faculty: sanitizeText(letterhead.faculty).toUpperCase(),
          department: sanitizeText(letterhead.department).toUpperCase(),
          organization: sanitizeText(letterhead.organization).toUpperCase(),
          email: sanitizeText(letterhead.email),
          city: sanitizeText(letterhead.city),
          appLogoDataUrl: nextAppLogo ?? null,
        },
      }),
    ]);

    const updated = await getSignatoriesAndLetterhead();
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan penandatangan." },
      { status: 500 }
    );
  }
}
