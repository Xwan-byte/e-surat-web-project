import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveSession } from "@/lib/auth-server";
import { toInputDateString } from "@/lib/letters/format";
import { getSignatoriesAndLetterhead } from "@/lib/letters/server-data";
import { LetterHistoryClient } from "@/components/letters/letter-history-client";
import type {
  LetterCategoryId,
  LetterheadData,
  LetterPayload,
  LetterRecord,
  LetterScope,
  SignatoryMap,
} from "@/lib/letters/types";

async function HistoryLoader() {
  await connection();
  const session = await getActiveSession();
  if (!session) {
    redirect("/login");
  }

  const isAdmin = session.role === "ADMIN";
  const where = isAdmin
    ? { scope: "HIMAKOM" as const }
    : { createdById: session.userId };

  const [rows, { signatories, letterhead }] = await Promise.all([
    prisma.letter.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { name: true, username: true } },
      },
    }),
    getSignatoriesAndLetterhead(),
  ]);

  const initialLetters: LetterRecord[] = rows.map((row) => ({
    id: row.id,
    scope: row.scope as LetterScope,
    category: row.category as LetterCategoryId,
    sequenceNumber: row.sequenceNumber,
    unitCode: row.unitCode,
    letterNumber: row.letterNumber,
    letterDate: toInputDateString(row.letterDate),
    attachment: row.attachment,
    subject: row.subject,
    recipient: row.recipient,
    activityName: row.activityName,
    activityDate: toInputDateString(row.activityDate),
    activityTime: row.activityTime,
    activityPlace: row.activityPlace,
    payload: (row.payload as LetterPayload) || {},
    signatoriesSnapshot: (row.signatoriesSnapshot as SignatoryMap | null) ?? null,
    letterheadSnapshot:
      (row.letterheadSnapshot as LetterheadData | null) ?? null,
    createdById: row.createdById,
    createdByName: row.createdBy?.name ?? null,
    createdByUsername: row.createdBy?.username ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  return (
    <LetterHistoryClient
      initialLetters={initialLetters}
      signatories={signatories}
      letterhead={letterhead}
      isAdmin={isAdmin}
    />
  );
}

export default function RiwayatPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
          <div className="h-96 rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
        </div>
      }
    >
      <HistoryLoader />
    </Suspense>
  );
}
