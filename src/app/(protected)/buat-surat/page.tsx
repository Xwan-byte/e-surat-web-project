import React, { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveSession } from "@/lib/auth-server";
import {
  createDefaultLetterForm,
  LETTER_CATEGORY_REGISTRY,
} from "@/lib/letters/categories";
import { toInputDateString } from "@/lib/letters/format";
import {
  getNextSequenceNumber,
  getSignatoriesAndLetterhead,
} from "@/lib/letters/server-data";
import { LetterGeneratorClient } from "@/components/letters/letter-generator-client";
import type {
  LetterCategoryId,
  LetterFormValues,
  LetterPayload,
  LetterScope,
} from "@/lib/letters/types";

async function GeneratorLoader({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; edit?: string; scope?: string }>;
}) {
  await connection();
  const session = await getActiveSession();
  if (!session) {
    redirect("/login");
  }

  const isAdmin = session.role === "ADMIN";
  const params = await searchParams;

  const defaultScope: LetterScope = isAdmin ? "HIMAKOM" : "PANITIA";

  const [{ signatories, letterhead }, nextSeq] = await Promise.all([
    getSignatoriesAndLetterhead(),
    getNextSequenceNumber(defaultScope, session.userId),
  ]);

  let initialForm: LetterFormValues;
  let isEditMode = false;

  if (params.edit) {
    const existing = await prisma.letter.findUnique({
      where: { id: params.edit },
    });
    if (!existing) {
      notFound();
    }
    if (
      (!isAdmin && existing.createdById !== session.userId) ||
      (isAdmin && existing.scope !== "HIMAKOM")
    ) {
      redirect("/riwayat");
    }
    isEditMode = true;
    initialForm = {
      id: existing.id,
      scope: existing.scope as LetterScope,
      category: existing.category as LetterCategoryId,
      sequenceNumber: existing.sequenceNumber,
      unitCode: existing.unitCode,
      letterNumber: existing.letterNumber,
      letterDate: toInputDateString(existing.letterDate),
      attachment: existing.attachment,
      subject: existing.subject,
      recipient: existing.recipient,
      activityName: existing.activityName,
      activityDate: toInputDateString(existing.activityDate),
      activityTime: existing.activityTime,
      activityPlace: existing.activityPlace,
      payload: (existing.payload as LetterPayload) || {},
    };
  } else {
    const reqCat = params.category as LetterCategoryId | undefined;
    const validCat: LetterCategoryId =
      reqCat && reqCat in LETTER_CATEGORY_REGISTRY ? reqCat : "izin_kegiatan";
    initialForm = createDefaultLetterForm(
      validCat,
      nextSeq,
      defaultScope,
      session.committeeName
    );
  }

  return (
    <LetterGeneratorClient
      initialForm={initialForm}
      isEditMode={isEditMode}
      defaultCommitteeName={session.committeeName}
      signatories={signatories}
      letterhead={letterhead}
    />
  );
}

export default function BuatSuratPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; edit?: string; scope?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-[540px] rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
            <div className="h-[540px] rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
          </div>
        </div>
      }
    >
      <GeneratorLoader searchParams={searchParams} />
    </Suspense>
  );
}
