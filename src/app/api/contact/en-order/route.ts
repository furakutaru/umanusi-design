import { NextResponse } from "next/server";
import { AIRTABLE_TABLE_EN_ORDERS, createAirtableRecord, nowInJST } from "@/lib/airtable";
import { createCheckoutSession } from "@/lib/enCheckout";
import { enOrderAirtable, optionIdsFromDetail, put } from "@/lib/enOrderRecord";
import { formatOptionDetail, parseOrderItems, type OrderLine } from "@/lib/enOrderOptions";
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

// 英語セクションの注文開始フォーム。パッケージ（複数可）・馬名・メールのみ受け取る（住所は集めない）。
// 複数パッケージは items: [{ packageId, options }]。従来の packageId + options（1 パッケージ、または見積り系の ID）も受ける。
// パッケージ注文は、先に Stripe Checkout の Session を作って Session ID を得てから、
// Airtable「海外注文」に「注文開始」で記録し、決済ページの URL を返す。
export async function POST(req: Request) {
  let body: {
    packageId?: unknown;
    items?: unknown;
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

  const hasItems = Array.isArray(body.items) && body.items.length > 0;
  const firstItemId = hasItems ? (body.items as { packageId?: unknown }[])[0]?.packageId : undefined;
  const packageId = typeof firstItemId === "string" ? firstItemId : typeof body.packageId === "string" ? body.packageId : "";
  const horseName = typeof body.horseName === "string" ? body.horseName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const utm = typeof body.utm === "string" ? body.utm.slice(0, MAX_UTM) : "";

  if (!packageId || !horseName || !email || body.agree !== true) {
    return NextResponse.json({ ok: false, error: "missing_required_fields" }, { status: 400 });
  }

  if (!orderChoiceName(packageId)) {
    return NextResponse.json({ ok: false, error: "unknown_package" }, { status: 400 });
  }

  if (horseName.length > MAX_HORSE_NAME || email.length > MAX_EMAIL || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ ok: false, error: "invalid_fields" }, { status: 400 });
  }

  // 選んだパッケージとオプション（パッケージ注文のみ）。決済 API と同じ検証を通す。見積り系は lines が空。
  let lines: OrderLine[] = [];
  if (hasItems || getPackage(packageId)) {
    const parsed = parseOrderItems(hasItems ? body.items : [{ packageId, options: body.options }]);
    if (!parsed.ok) return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
    lines = parsed.lines;
  }
  const pkg = lines[0]?.pkg; // 先頭（メイン）のパッケージ。見積り系は undefined
  const multi = lines.length > 1;

  const choiceName = lines.length ? lines.map((line) => line.pkg.name).join(" + ") : (orderChoiceName(packageId) ?? "");
  const optionLines: string[] = [];
  let optionsTotal = 0;
  for (const line of lines) {
    const names: string[] = [];
    for (const [id, quantity] of line.picked) {
      const option = OPTIONS[id];
      optionsTotal += (option.priceUsd ?? 0) * quantity;
      names.push(quantity > 1 ? `${option.name} x${quantity}` : option.name);
    }
    if (names.length) optionLines.push(multi ? `${line.pkg.name}: ${names.join(", ")}` : names.join(", "));
  }
  const choiceLabel = lines.length
    ? lines.map((line) => `${line.pkg.name} (${formatPackagePrice(line.pkg)} USD)`).join(" + ")
    : choiceName;
  const optionsLabel = optionLines.length
    ? `${optionLines.join(multi ? "; " : ", ")} (+${formatUsd(optionsTotal)} USD)`
    : "";
  const receivedAt = nowInJST();

  // 先に Stripe Checkout の Session を作る（見積り系は作らない）。失敗しても注文は取りこぼさない。
  let checkoutUrl = "";
  let sessionId = "";
  let checkoutError = "";
  if (pkg) {
    const result = await createCheckoutSession({
      lines,
      email,
      horseName,
      origin: new URL(req.url).origin,
    });
    if (result.ok) {
      checkoutUrl = result.url;
      sessionId = result.id;
    } else {
      checkoutError = result.error;
    }
  }

  // 本番以外（プレビュー・ローカル）と、テストの Session は、テスト注文扱いにする
  const isTest = process.env.VERCEL_ENV !== "production" || sessionId.startsWith("cs_test_");
  const optionDetail = formatOptionDetail(lines);

  // 「海外注文」に 1 注文 1 レコードで書く。選択肢は仕様書の表記と完全一致（packageId / optionId そのまま）。
  const fields: Record<string, unknown> = {
    注文名: `${choiceName} / ${horseName}`,
    ステータス: pkg ? "注文開始" : "見積り",
    注文開始日時: receivedAt,
    馬名: horseName,
    メール: email,
    パッケージ: packageId, // 複数のときは先頭（メイン）。全部は注文名と、入金後の「明細」に入る
  };
  put(fields, "Stripe Session ID", sessionId);
  put(fields, "オプション", optionIdsFromDetail(optionDetail));
  put(fields, "オプション詳細", optionDetail);
  put(fields, "流入元", utm);
  if (isTest) fields["テスト注文"] = true;

  let airtableOk = true;
  try {
    const { baseId, token } = enOrderAirtable();
    await createAirtableRecord(AIRTABLE_TABLE_EN_ORDERS, fields, baseId, token);
  } catch (err) {
    airtableOk = false;
    console.error(err);
  }

  const notified = await sendNotificationMail(
    `${isTest ? "【テスト】" : ""}【UMANUSI Design / EN】注文開始：${choiceName} / ${horseName}`,
    [
      `受信日時: ${receivedAt}`,
      `${multi ? "パッケージ（複数）" : "パッケージ"}: ${choiceLabel}`,
      optionsLabel ? `オプション: ${optionsLabel}` : null,
      `馬名: ${horseName}`,
      `メール: ${email}`,
      utm ? `流入元: ${utm}` : null,
      airtableOk ? null : "※ Airtable への記録に失敗しました。このメールが唯一の記録です。",
      "",
      !pkg
        ? "次の対応：見積り内容を確認のうえ、メールで返信。"
        : checkoutUrl
          ? `次の対応：${PAYMENT_PROVIDER} Checkout へ誘導済み。入金は ${PAYMENT_PROVIDER} ダッシュボードで確認。決済ページに進まなかった場合は、メールで個別に対応。`
          : `※ ${PAYMENT_PROVIDER} Checkout を作成できませんでした（${checkoutError}）。Session ID なしで「注文開始」として記録済み。メールで個別に対応してください。`,
    ]
      .filter((line) => line !== null)
      .join("\n")
  );

  // 記録（Airtable）も通知メールも失敗し、決済ページにも進めない場合だけ、送信失敗として返す。
  // 決済ページがあれば、入金時の webhook が記録を作るので、お客様は先へ進める。
  if (!airtableOk && !notified && !checkoutUrl) {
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
      `${multi ? "Packages" : "Package"}: ${choiceLabel}`,
      optionsLabel ? `Options: ${optionsLabel}` : null,
      `Horse: ${horseName}`,
      "",
      !pkg
        ? "We will reply by email to confirm the details."
        : checkoutUrl
          ? `Next you pay on ${PAYMENT_CHECKOUT_PHRASE}, ${PAYMENT_METHODS_PHRASE}. If you were not taken there, reply to this email and we will help.`
          : "We could not open the payment page automatically. We will email you shortly to complete your order.",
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

  return NextResponse.json({ ok: true, ...(checkoutUrl ? { url: checkoutUrl } : {}) });
}
