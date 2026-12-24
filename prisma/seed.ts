import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminUsername = (
    process.env.SEED_ADMIN_USERNAME || "admin"
  ).toLowerCase();
  const adminEmail =
    process.env.SEED_ADMIN_EMAIL || `${adminUsername}@example.com`;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME || "Sekretaris Umum HIMAKOM";

  if (!adminPassword || adminPassword.length < 8) {
    throw new Error(
      "SEED_ADMIN_PASSWORD wajib diatur pada environment variable (.env) dengan minimal 8 karakter sebelum menjalankan seed."
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
    create: {
      username: adminUsername,
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const defaultSignatories = [
    {
      roleKey: "ketua_himakom",
      title: "Ketua HIMAKOM",
      name: "Nama Ketua HIMAKOM",
      idLabel: "NIM",
      idNumber: "000.00.0001",
      sortOrder: 1,
    },
    {
      roleKey: "sekretaris",
      title: "Sekretaris",
      name: "Nama Sekretaris",
      idLabel: "NIM",
      idNumber: "000.00.0002",
      sortOrder: 2,
    },
    {
      roleKey: "ketua_prodi",
      title: "Ketua Program Studi\nRekayasa Sistem Komputer",
      name: "Nama Ketua Program Studi",
      idLabel: "NIK",
      idNumber: "00.0000.000.A",
      sortOrder: 3,
    },
    {
      roleKey: "dekan_fsti",
      title: "Dekan Fakultas\nSains dan Teknologi Informasi",
      name: "Nama Dekan FSTI",
      idLabel: "NIK",
      idNumber: "00.0000.000.B",
      sortOrder: 4,
    },
  ];

  for (const sig of defaultSignatories) {
    await prisma.signatory.upsert({
      where: { roleKey: sig.roleKey },
      update: {
        title: sig.title,
        name: sig.name,
        idLabel: sig.idLabel,
        idNumber: sig.idNumber,
        sortOrder: sig.sortOrder,
      },
      create: sig,
    });
  }

  await prisma.letterheadSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      university: "UNIVERSITAS AKPRIND INDONESIA",
      faculty: "FAKULTAS SAINS DAN TEKNOLOGI INFORMASI",
      department: "PROGRAM STUDI REKAYASA SISTEM KOMPUTER",
      organization: "HIMPUNAN MAHASISWA REKAYASA SISTEM KOMPUTER",
      email: "himakom.akprind@gmail.com",
      city: "Yogyakarta",
    },
  });

  console.log("Seed selesai: admin, 4 penandatangan default, dan kop surat berhasil dibuat.");
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
