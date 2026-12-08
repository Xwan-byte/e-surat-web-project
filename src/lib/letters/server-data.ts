import { prisma } from "@/lib/prisma";
import {
  DEFAULT_LETTERHEAD,
  DEFAULT_SIGNATORIES,
} from "@/lib/letters/content";
import type {
  LetterheadData,
  LetterScope,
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
    ketua_panitia: { ...DEFAULT_SIGNATORIES.ketua_panitia },
    sekretaris_panitia: { ...DEFAULT_SIGNATORIES.sekretaris_panitia },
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
        appLogoDataUrl: letterheadRow.appLogoDataUrl,
      }
    : { ...DEFAULT_LETTERHEAD };

  return { signatories, letterhead };
}

export async function getAppBranding(): Promise<{
  appLogoDataUrl: string | null;
}> {
  try {
    const row = await prisma.letterheadSetting.findUnique({
      where: { id: "default" },
      select: { appLogoDataUrl: true },
    });
    return { appLogoDataUrl: row?.appLogoDataUrl ?? null };
  } catch {
    return { appLogoDataUrl: null };
  }
}

export async function getNextSequenceNumber(
  scope?: LetterScope,
  createdById?: string
): Promise<number> {
  const where: { scope?: LetterScope; createdById?: string } = {};
  if (scope) where.scope = scope;
  if (createdById && scope === "PANITIA") where.createdById = createdById;

  const agg = await prisma.letter.aggregate({
    where,
    _max: { sequenceNumber: true },
  });
  return (agg._max.sequenceNumber ?? 0) + 1;
}
