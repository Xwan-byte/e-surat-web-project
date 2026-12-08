import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/auth-server";
import { getNextSequenceNumber } from "@/lib/letters/server-data";

export async function GET() {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const scope = session.role === "ADMIN" ? "HIMAKOM" : "PANITIA";
    const nextSequenceNumber = await getNextSequenceNumber(
      scope,
      session.userId
    );
    return NextResponse.json({ nextSequenceNumber });
  } catch (error) {
    console.error("GET /api/letters/next-number error:", error);
    return NextResponse.json(
      { error: "Gagal menghitung nomor urut surat." },
      { status: 500 }
    );
  }
}
