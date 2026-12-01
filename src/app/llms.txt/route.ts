import { readFileSync } from "node:fs";
import path from "node:path";
import { buildEnLlmsSection } from "@/lib/enLlms";

// /llms.txt をビルド時に生成する。
// 日本語本文は src/content/llms.ja.txt（手編集。以前の public/llms.txt）をそのまま使い、
// 英語セクションは src/data/en/catalog.ts の価格データから生成して末尾に付ける。
export const dynamic = "force-static";

export function GET() {
  const japanese = readFileSync(path.join(process.cwd(), "src/content/llms.ja.txt"), "utf8");
  const separator = japanese.endsWith("\n") ? "\n" : "\n\n";
  const body = `${japanese}${separator}${buildEnLlmsSection()}`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
