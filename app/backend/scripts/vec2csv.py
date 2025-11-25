import csv, sys, os
from datetime import datetime

inp = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "based_keyword_" + datetime.now().strftime("%Y_%m_%d") + ".csv"

with open(inp, "r", encoding="utf-8") as fi, open(out, "w", newline="", encoding="utf-8") as fo:
    w = csv.writer(fo)
    w.writerow(["txt", "embedding"])  # header
    header = fi.readline()  # "vocab dim" 라인 스킵
    for line in fi:
        parts = line.strip().split()
        if not parts:
            continue
        word, nums = parts[0], parts[1:]
        # pgvector는 "[a,b,c]" 문자열을 받아들입니다(쉼표 구분).
        emb = "[" + ",".join(nums) + "]"
        w.writerow([word, emb])

print(f"wrote {out}")
