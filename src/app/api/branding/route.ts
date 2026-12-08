import { NextResponse } from "next/server";
import { getAppBranding } from "@/lib/letters/server-data";

export async function GET() {
  const branding = await getAppBranding();
  return NextResponse.json(branding);
}
