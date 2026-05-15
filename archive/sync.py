import os
import pymysql
import gspread
from google.oauth2.service_account import Credentials

# 스크립트 파일이 있는 폴더를 기준으로 설정
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# ===== 설정값 (본인 환경에 맞게 수정) =====
MYSQL_HOST = 'localhost'
MYSQL_USER = 'root'
MYSQL_PASSWORD = 'hilokal12!'
MYSQL_DB = 'yugioh'

SHEET_NAME = 'yugioh_decordsheet'
CRED_FILE = os.path.join(BASE_DIR, 'credentials.json')
# =========================================

# 1) MySQL에서 데이터 조회
conn = pymysql.connect(
    host=MYSQL_HOST,
    user=MYSQL_USER,
    password=MYSQL_PASSWORD,
    db=MYSQL_DB,
    charset='utf8mb4'
)
cur = conn.cursor()
cur.execute("""
    SELECT duel_id, duel_date, duelist_id, my_deck, rival_deck,
           coin_toss, my_turn, duel_result, excuse
    FROM duel_record
    ORDER BY duel_id
""")
rows = cur.fetchall()
conn.close()

header = ['듀얼ID', '날짜', '듀얼리스트', '내 덱', '상대 덱',
          '코인토스', '선/후공', '결과', '변명']

# 2) 구글 시트 인증
scopes = [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive'
]
creds = Credentials.from_service_account_file(CRED_FILE, scopes=scopes)
gc = gspread.authorize(creds)

# 3) 시트 열기 + 덮어쓰기
sh = gc.open(SHEET_NAME).sheet1
sh.clear()
data = [header] + [[str(c) if c is not None else '' for c in r] for r in rows]
sh.update(data)

print(f"✅ 동기화 완료: {len(rows)}건")