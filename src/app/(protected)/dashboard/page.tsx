import React, { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { toInputDateString } from "@/lib/letters/format";
import {
  DashboardClient,
  type DashboardRecentItem,
} from "@/components/dashboard/dashboard-client";
import type { LetterCategoryId } from "@/lib/letters/types";

async function DashboardContent() {
  await connection();
  const [totalCount, groupedCounts, recentRows] = await Promise.all([
    prisma.letter.count(),
    prisma.letter.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),
    prisma.letter.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const countMap: Record<LetterCategoryId, number> = {
    izin_kegiatan: 0,
    peminjaman_ruangan: 0,
    peminjaman_barang: 0,
    undangan: 0,
  };

  for (const row of groupedCounts) {
    const cat = row.category as LetterCategoryId;
    if (cat in countMap) {
      countMap[cat] = row._count._all;
    }
  }

  const recentLetters: DashboardRecentItem[] = recentRows.map((row) => ({
    id: row.id,
    letterNumber: row.letterNumber,
    category: row.category as LetterCategoryId,
    activityName: row.activityName,
    activityDate: toInputDateString(row.activityDate),
  }));

  return (
    <DashboardClient
      totalCount={totalCount}
      countMap={countMap}
      recentLetters={recentLetters}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-36 rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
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
