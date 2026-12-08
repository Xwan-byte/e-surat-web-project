import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveSession } from "@/lib/auth-server";
import { toInputDateString } from "@/lib/letters/format";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import type {
  LetterCategoryId,
  LetterheadData,
  LetterPayload,
  LetterRecord,
  LetterScope,
  SignatoryMap,
} from "@/lib/letters/types";

async function DashboardContent() {
  await connection();
  const session = await getActiveSession();
  if (!session) {
    redirect("/login");
  }

  const isAdmin = session.role === "ADMIN";
  const where = isAdmin
    ? { scope: "HIMAKOM" as const }
    : { createdById: session.userId };

  const rows = await prisma.letter.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { name: true, username: true } },
    },
  });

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
    <DashboardClient
      isAdmin={isAdmin}
      userName={session.name}
      committeeName={session.committeeName}
      initialLetters={initialLetters}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-36 rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-28 rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]"
              />
            ))}
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
