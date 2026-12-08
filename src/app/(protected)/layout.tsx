import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/auth-server";
import { getAppBranding } from "@/lib/letters/server-data";
import { AppShell } from "@/components/layout/app-shell";

async function AuthenticatedLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, branding] = await Promise.all([
    getActiveSession(),
    getAppBranding(),
  ]);

  if (!session) {
    redirect("/login");
  }

  return (
    <AppShell
      user={{
        name: session.name,
        username: session.username,
        role: session.role,
        committeeName: session.committeeName,
      }}
      appLogoDataUrl={branding.appLogoDataUrl}
    >
      {children}
    </AppShell>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F1E8]">
          <div className="flex items-center gap-3 rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] px-5 py-3 shadow-xs">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#232F3E] border-t-transparent" />
            <span className="text-sm font-medium text-[#4A433B]">
              Memuat ruang kerja E-Surat HIMAKOM...
            </span>
          </div>
        </div>
      }
    >
      <AuthenticatedLayoutContent>{children}</AuthenticatedLayoutContent>
    </Suspense>
  );
}
