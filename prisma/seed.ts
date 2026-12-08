import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminUsername = (
    process.env.SEED_ADMIN_USERNAME || "admin"
  ).toLowerCase();
  const adminEmail =
    process.env.SEED_ADMIN_EMAIL || "admin@himakom.akprind.ac.id";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Himakom2026!";
  const adminName = process.env.SEED_ADMIN_NAME || "Sekretaris Umum HIMAKOM";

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
      name: "Imanuel Calvin Setyawan",
      idLabel: "NIM",
      idNumber: "231.07.7009",
      sortOrder: 1,
    },
    {
      roleKey: "sekretaris",
      title: "Sekretaris",
      name: "Adi Kurniawan",
      idLabel: "NIM",
      idNumber: "231.07.7004",
      sortOrder: 2,
    },
    {
      roleKey: "ketua_prodi",
      title: "Ketua Program Studi\nRekayasa Sistem Komputer",
      name: "Joko Triyono, S.Kom., M.Cs.",
      idLabel: "NIK",
      idNumber: "89.0867.395.E",
      sortOrder: 3,
    },
    {
      roleKey: "dekan_fsti",
      title: "Dekan Fakultas\nSains dan Teknologi Informasi",
      name: "Dr. Ir. Amir Hamzah, M.T.",
      idLabel: "NIK",
      idNumber: "87.0563.319.E",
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
