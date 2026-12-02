import { NextResponse } from "next/server";
import { AIRTABLE_TABLE_INQUIRIES, createAirtableRecord, nowInJST } from "@/lib/airtable";
import { parseOptions } from "@/lib/enOrderOptions";
import { sendConfirmationMail, sendNotificationMail } from "@/lib/mail";
import {
  PAYMENT_CHECKOUT_PHRASE,
  PAYMENT_METHODS_PHRASE,
  PAYMENT_PROVIDER,
  OPTIONS,
  formatPackagePrice,
  formatUsd,
  getPackage,
  orderChoiceName,
} from "@/data/en/catalog";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_HORSE_NAME = 120;
const MAX_EMAIL = 200;
const MAX_UTM = 300;

// 英語セクションの注文開始フォーム。パッケージ・馬名・メールのみ受け取る（住所は集めない）。
export async function POST(req: Request) {
  let body: {
    packageId?: unknown;
    horseName?: unknown;
    email?: unknown;
    website?: unknown;
    agree?: unknown;
    options?: unknown;
    utm?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  // honeypot に入力がある送信は、成功を装って何もしない
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const packageId = typeof body.packageId === "string" ? body.packageId : "";
  const horseName = typeof body.horseName === "string" ? body.horseName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const utm = typeof body.utm === "string" ? body.utm.slice(0, MAX_UTM) : "";

  if (!packageId || !horseName || !email || body.agree !== true) {
    return NextResponse.json({ ok: false, error: "missing_required_fields" }, { status: 400 });
  }

  const choiceName = orderChoiceName(packageId);
  if (!choiceName) {
    return NextResponse.json({ ok: false, error: "unknown_package" }, { status: 400 });
  }

  if (horseName.length > MAX_HORSE_NAME || email.length > MAX_EMAIL || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ ok: false, error: "invalid_fields" }, { status: 400 });
  }

  const pkg = getPackage(packageId);

  // 選んだオプション（パッケージ注文のみ）。決済 API と同じ検証を通す。
  const optionLines: string[] = [];
  let optionsTotal = 0;
  if (pkg) {
    const parsed = parseOptions(pkg, body.options);
    if (!parsed.ok) return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
    for (const [id, quantity] of parsed.picked) {
      const option = OPTIONS[id];
      optionsTotal += (option.priceUsd ?? 0) * quantity;
      optionLines.push(quantity > 1 ? `${option.name} x${quantity}` : option.name);
    }
  }
  const choiceLabel = pkg ? `${choiceName} (${formatPackagePrice(pkg)} USD)` : choiceName;
  const optionsLabel = optionLines.length
    ? `${optionLines.join(", ")} (+${formatUsd(optionsTotal)} USD)`
    : "";
  const receivedAt = nowInJST();

  // 既存の問い合わせテーブルに書く。typecast で選択肢が勝手に増えないよう、
  // 選択式のフィールド（希望アイテム等）には書かず、テキスト系のフィールドだけ使う。
  const fields: Record<string, unknown> = {
    問い合わせ内容: `[EN] ${choiceName} / ${horseName}`,
    受信日時: receivedAt,
    メール: email,
    希望内容詳細: [
      `英語サイトからの注文開始`,
      `パッケージ: ${choiceLabel}`,
      optionsLabel ? `オプション: ${optionsLabel}` : null,
      `馬名: ${horseName}`,
    ]
      .filter((line) => line !== null)
      .join("\n"),
    ステータス: "新規",
  };
  if (utm) fields["流入元"] = utm;

  let airtableOk = true;
  try {
    await createAirtableRecord(AIRTABLE_TABLE_INQUIRIES, fields);
  } catch (err) {
    airtableOk = false;
    console.error(err);
  }

  const notified = await sendNotificationMail(
    `【UMANUSI Design / EN】注文開始：${choiceName} / ${horseName}`,
    [
      `受信日時: ${receivedAt}`,
      `パッケージ: ${choiceLabel}`,
      optionsLabel ? `オプション: ${optionsLabel}` : null,
      `馬名: ${horseName}`,
      `メール: ${email}`,
      utm ? `流入元: ${utm}` : null,
      airtableOk ? null : "※ Airtable への記録に失敗しました。このメールが唯一の記録です。",
      "",
      pkg
        ? `次の対応：${PAYMENT_PROVIDER} Checkout へ誘導済み。入金は ${PAYMENT_PROVIDER} ダッシュボードで確認。決済ページに進まなかった場合は、メールで決済リンクを送付。`
        : "次の対応：見積り内容を確認のうえ、メールで返信。",
    ]
      .filter((line) => line !== null)
      .join("\n")
  );

  // 記録（Airtable）も通知メールも失敗した場合だけ、送信失敗として返す
  if (!airtableOk && !notified) {
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }

  await sendConfirmationMail(
    email,
    "UMANUSI Design — we have your order request",
    [
      "Hello,",
      "",
      "Thank you for starting an order with UMANUSI Design. We received the following:",
      "",
      `Package: ${choiceLabel}`,
      optionsLabel ? `Options: ${optionsLabel}` : null,
      `Horse: ${horseName}`,
      "",
      pkg
        ? `Next you pay on ${PAYMENT_CHECKOUT_PHRASE}, ${PAYMENT_METHODS_PHRASE}. If you were not taken there, reply to this email and we will help.`
        : "We will reply by email to confirm the details.",
      "Nothing is produced until you approve the digital proof.",
      "",
      "This is an automatic confirmation. If you did not make this request, please ignore this email.",
      "",
      "UMANUSI Design — Racehorse Keepsakes from Japan",
      "https://www.umanusi-design.com/en",
    ]
      .filter((line) => line !== null)
      .join("\n")
  );

  return NextResponse.json({ ok: true });
}
