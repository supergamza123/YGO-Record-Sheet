import pool from "@/lib/db";
import { NextResponse } from "next/server";
import { duelSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // 1) 유효성 검사
    const parsed = duelSchema.safeParse(body);
    if (!parsed.success) {
      const messages = parsed.error.issues.map((i) => i.message);
      return NextResponse.json(
        { success: false, error: "유효성 검사 실패", details: messages },
        { status: 400 },
      );
    }

    // 2) 검증 통과한 데이터만 사용
    const {
      player_name,
      my_deck,
      rival_deck,
      coin_toss,
      first_turn,
      duel_result,
      excuse,
    } = parsed.data;

    // 3) INSERT
    const [result] = await pool.query(
      `INSERT INTO duel_record
        (player_name, my_deck, rival_deck, coin_toss, first_turn, duel_result, excuse)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        player_name,
        my_deck,
        rival_deck,
        coin_toss,
        first_turn,
        duel_result,
        excuse || null,
      ],
    );

    return NextResponse.json({ success: true, result });
  } catch (err) {
    console.error("❌ INSERT 실패:", err);
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 },
    );
  }
}
