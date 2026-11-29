import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getNextSequenceNumber } from "@/lib/letters/server-data";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const nextSequenceNumber = await getNextSequenceNumber();
    return NextResponse.json({ nextSequenceNumber });
  } catch (error) {
    console.error("GET /api/letters/next-number error:", error);
    return NextResponse.json(
      { error: "Gagal menghitung nomor urut surat." },
      { status: 500 }
    );
  }
}
