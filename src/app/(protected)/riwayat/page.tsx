import React, { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveSession } from "@/lib/auth-server";
import { toInputDateString } from "@/lib/letters/format";
import { getSignatoriesAndLetterhead } from "@/lib/letters/server-data";
import { LetterHistoryClient } from "@/components/letters/letter-history-client";
import type {
  LetterCategoryId,
  LetterPayload,
  LetterRecord,
  SignatoryMap,
} from "@/lib/letters/types";

async function HistoryLoader() {
  await connection();
  const [session, rows, { signatories, letterhead }] = await Promise.all([
    getActiveSession(),
    prisma.letter.findMany({ orderBy: { createdAt: "desc" } }),
    getSignatoriesAndLetterhead(),
  ]);

  const initialLetters: LetterRecord[] = rows.map((row) => ({
    id: row.id,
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
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  return (
    <LetterHistoryClient
      initialLetters={initialLetters}
      signatories={signatories}
      letterhead={letterhead}
      isAdmin={session?.role === "ADMIN"}
    />
  );
}

export default function RiwayatPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <HistoryLoader />
    </Suspense>
  );
}
