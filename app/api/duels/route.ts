import { NextResponse } from "next/server";
import { z } from "zod";
import pool from "@/lib/db";
import { syncToSheet } from "@/lib/sheets";

// 입력값 검증 스키마
const DuelSchema = z.object({
  duel_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "날짜 형식: YYYY-MM-DD"),
  duelist_id: z.string().min(1).max(20),
  my_deck: z.string().min(1).max(30),
  rival_deck: z.string().min(1).max(30),
  coin_toss: z.enum(["승", "패"]),
  my_turn: z.enum(["선", "후"]),
  duel_result: z.enum(["승", "무", "패"]),
  excuse: z.string().optional().default(""),
});

// POST: 새 전적 추가
export async function POST(req: Request) {
  try {
    // 1) 요청 본문 파싱 및 검증
    const body = await req.json();
    const parsed = DuelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const d = parsed.data;

    // 2) MySQL INSERT
    await pool.query(
      `INSERT INTO duel_record
         (duel_date, duelist_id, my_deck, rival_deck,
          coin_toss, my_turn, duel_result, excuse)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.duel_date,
        d.duelist_id,
        d.my_deck,
        d.rival_deck,
        d.coin_toss,
        d.my_turn,
        d.duel_result,
        d.excuse,
      ],
    );

    // 3) 구글 시트 동기화
    const { count } = await syncToSheet();

    return NextResponse.json({ success: true, synced: count });
  } catch (err) {
    console.error("❌ POST /api/duels 실패:", err);
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 },
    );
  }
}
