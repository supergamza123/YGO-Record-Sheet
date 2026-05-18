import { syncToSheet } from "@/lib/sheets";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result = await syncToSheet();
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error("❌ 동기화 실패:", err);
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 },
    );
  }
}
