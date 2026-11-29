import React, { Suspense } from "react";
import { connection } from "next/server";
import { getActiveSession } from "@/lib/auth-server";
import { getSignatoriesAndLetterhead } from "@/lib/letters/server-data";
import { SettingsClient } from "@/components/settings/settings-client";

async function SettingsLoader() {
  await connection();
  const [session, { signatories, letterhead }] = await Promise.all([
    getActiveSession(),
    getSignatoriesAndLetterhead(),
  ]);
  return (
    <SettingsClient
      initialSignatories={signatories}
      initialLetterhead={letterhead}
      isAdmin={session?.role === "ADMIN"}
    />
  );
}

export default function PengaturanPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <SettingsLoader />
    </Suspense>
  );
}
