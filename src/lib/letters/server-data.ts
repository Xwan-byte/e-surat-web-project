import { prisma } from "@/lib/prisma";
import {
  DEFAULT_LETTERHEAD,
  DEFAULT_SIGNATORIES,
} from "@/lib/letters/content";
import type {
  LetterheadData,
  SignatoryMap,
  SignatoryRoleKey,
} from "@/lib/letters/types";

export async function getSignatoriesAndLetterhead(): Promise<{
  signatories: SignatoryMap;
  letterhead: LetterheadData;
}> {
  const [rows, letterheadRow] = await Promise.all([
    prisma.signatory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.letterheadSetting.findUnique({ where: { id: "default" } }),
  ]);

  const signatories: SignatoryMap = {
    ketua_himakom: { ...DEFAULT_SIGNATORIES.ketua_himakom },
    sekretaris: { ...DEFAULT_SIGNATORIES.sekretaris },
    ketua_prodi: { ...DEFAULT_SIGNATORIES.ketua_prodi },
    dekan_fsti: { ...DEFAULT_SIGNATORIES.dekan_fsti },
  };

  for (const row of rows) {
    const key = row.roleKey as SignatoryRoleKey;
    if (key in signatories) {
      signatories[key] = {
        roleKey: key,
        title: row.title,
        name: row.name,
        idLabel: row.idLabel,
        idNumber: row.idNumber,
        sortOrder: row.sortOrder,
      };
    }
  }

  const letterhead: LetterheadData = letterheadRow
    ? {
        university: letterheadRow.university,
        faculty: letterheadRow.faculty,
        department: letterheadRow.department,
        organization: letterheadRow.organization,
        email: letterheadRow.email,
        city: letterheadRow.city,
      }
    : { ...DEFAULT_LETTERHEAD };

  return { signatories, letterhead };
}

export async function getNextSequenceNumber(): Promise<number> {
  const agg = await prisma.letter.aggregate({
    _max: { sequenceNumber: true },
  });
  return (agg._max.sequenceNumber ?? 0) + 1;
}
