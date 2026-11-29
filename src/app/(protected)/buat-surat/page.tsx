import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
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
} from "@/lib/letters/types";

async function GeneratorLoader({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; edit?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const [{ signatories, letterhead }, nextSeq] = await Promise.all([
    getSignatoriesAndLetterhead(),
    getNextSequenceNumber(),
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
    isEditMode = true;
    initialForm = {
      id: existing.id,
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
    initialForm = createDefaultLetterForm(validCat, nextSeq);
  }

  return (
    <LetterGeneratorClient
      initialForm={initialForm}
      isEditMode={isEditMode}
      signatories={signatories}
      letterhead={letterhead}
    />
  );
}

export default function BuatSuratPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; edit?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-2xl bg-slate-200" />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-[540px] animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-[540px] animate-pulse rounded-2xl bg-slate-200" />
          </div>
        </div>
      }
    >
      <GeneratorLoader searchParams={searchParams} />
    </Suspense>
  );
}
