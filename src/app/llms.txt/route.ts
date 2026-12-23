import { readFileSync } from "node:fs";
import path from "node:path";
import { buildEnLlmsSection } from "@/lib/enLlms";
import { renderJaLlms } from "@/lib/jaLlms";

// /llms.txt をビルド時に生成する。
// 英語セクションは src/data/en/catalog.ts の価格データから生成し、先頭に置く
// （英語サイトを評価する AI が、日本語本文を読み進めずに英語の要約へ届くようにするため）。
// 日本語本文は src/content/llms.ja.txt（手編集）の商品一覧を src/data/items.ts から埋めて後ろに付ける。
export const dynamic = "force-static";

const HEADER = [
  "# UMANUSI Design",
  "",
  "> Made-to-order keepsakes and design for racehorse owners, run by an active racehorse owner. The English service (United States and Australia) with fixed USD prices comes first in this file. The Japanese-language service (日本語サービス, price guides and individual quotes) follows after it.",
  "",
].join("\n");

export function GET() {
  const japanese = renderJaLlms(
    readFileSync(path.join(process.cwd(), "src/content/llms.ja.txt"), "utf8")
  );
  const body = `${HEADER}\n${buildEnLlmsSection()}\n---\n\n${japanese}`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
