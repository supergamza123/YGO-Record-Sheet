import { google } from "googleapis";
import path from "path";
import pool from "./db";

// 구글 시트 인증 클라이언트 생성
function getAuth() {
  return new google.auth.GoogleAuth({
    keyFile: path.join(
      process.cwd(),
      process.env.GOOGLE_CREDENTIALS_PATH || "./credentials.json",
    ),
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/drive.readonly",
    ],
  });
}

// 시트 이름으로 spreadsheetId 찾기 (Drive API)
async function findSpreadsheetId(sheetName: string): Promise<string> {
  const auth = getAuth();
  const drive = google.drive({ version: "v3", auth });
  const res = await drive.files.list({
    q: `name='${sheetName}' and mimeType='application/vnd.google-apps.spreadsheet'`,
    fields: "files(id, name)",
  });
  const file = res.data.files?.[0];
  if (!file?.id) throw new Error(`시트를 찾을 수 없음: ${sheetName}`);
  return file.id;
}

// MySQL → 구글 시트 동기화
export async function syncToSheet() {
  // 1) MySQL에서 전체 전적 조회
  const [rows] = await pool.query(
    `SELECT duel_id, duel_date, duelist_id, my_deck, rival_deck,
            coin_toss, my_turn, duel_result, excuse
     FROM duel_record
     ORDER BY duel_id`,
  );

  const header = [
    "듀얼ID",
    "날짜",
    "듀얼리스트",
    "내 덱",
    "상대 덱",
    "코인토스",
    "선/후공",
    "결과",
    "변명",
  ];

  // 2) 시트에 넣을 2차원 배열 생성
  const data = (rows as Record<string, unknown>[]).map((r) => [
    r.duel_id,
    r.duel_date instanceof Date
      ? r.duel_date.toISOString().slice(0, 10)
      : r.duel_date,
    r.duelist_id,
    r.my_deck,
    r.rival_deck,
    r.coin_toss,
    r.my_turn,
    r.duel_result,
    r.excuse ?? "",
  ]);

  // 3) 구글 시트 쓰기
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const spreadsheetId = await findSpreadsheetId(process.env.GOOGLE_SHEET_NAME!);

  // 기존 내용 삭제
  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: "A:Z",
  });

  // 새 내용 쓰기
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: "A1",
    valueInputOption: "RAW",
    requestBody: {
      values: [header, ...data],
    },
  });

  return { count: data.length };
}
