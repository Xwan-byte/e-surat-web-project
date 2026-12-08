"use client";

import React from "react";
import { FileText } from "lucide-react";

interface AppLogoProps {
  logoDataUrl?: string | null;
  size?: "sm" | "lg";
}

export function AppLogo({ logoDataUrl, size = "sm" }: AppLogoProps) {
  const boxClass =
    size === "lg"
      ? "mx-auto mb-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-[#9A7B3E]/40 bg-[#232F3E] text-[#D8BE83] shadow-xs"
      : "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#9A7B3E]/40 bg-[#232F3E] text-[#F5EFE2]";

  const iconClass = size === "lg" ? "h-7 w-7" : "h-4 w-4 text-[#D8BE83]";

  return (
    <div className={boxClass}>
      {logoDataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoDataUrl}
          alt="Logo E-Surat HIMAKOM"
          className="h-full w-full bg-white/95 object-contain p-1"
        />
      ) : (
        <FileText className={iconClass} />
      )}
    </div>
  );
}
