import { NextResponse } from "next/server";
import {
  AIRTABLE_EN_BASE_ID,
  AIRTABLE_TABLE_EN_INQUIRIES,
  createAirtableRecord,
  nowInJST,
} from "@/lib/airtable";
import { sendConfirmationMail, sendNotificationMail } from "@/lib/mail";
import { CONTACT_METHODS, CONTACT_TOPICS } from "@/data/en/copy";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME = 100;
const MAX_EMAIL = 200;
const MAX_HORSE = 120;
const MAX_COUNTRY = 100;
const MAX_MESSAGE = 5000;
const MAX_DEADLINE = 100;
const MAX_URL = 500;
const MAX_UTM = 300;
const CONTACT_EMAIL = "ec.yuma@gmail.com";

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// 英語版の問い合わせフォーム。Airtable「海外問い合わせ」に 1 件書く（日本語版の「問い合わせ」には書かない）。
export async function POST(req: Request) {
  let body: Record<string, unknown>;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  // honeypot に入力がある送信は、成功を装って何もしない
  if (str(body.website) !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = str(body.name);
  const email = str(body.email);
  const horseName = str(body.horseName);
  const country = str(body.country);
  const message = str(body.message);
  const deadline = str(body.deadline);
  const referenceUrl = str(body.referenceUrl);
  const contactMethod = str(body.contactMethod);
  const utm = str(body.utm).slice(0, MAX_UTM);
  const topics = Array.isArray(body.topics)
    ? Array.from(new Set(body.topics.filter((t): t is string => typeof t === "string")))
    : [];

  if (!name || !email || !country || !message || topics.length === 0 || body.agree !== true) {
    return NextResponse.json({ ok: false, error: "missing_required_fields" }, { status: 400 });
  }
  if (!topics.every((t) => (CONTACT_TOPICS as readonly string[]).includes(t))) {
    return NextResponse.json({ ok: false, error: "unknown_topic" }, { status: 400 });
  }
  if (contactMethod && !(CONTACT_METHODS as readonly string[]).includes(contactMethod)) {
    return NextResponse.json({ ok: false, error: "unknown_contact_method" }, { status: 400 });
  }
  if (
    name.length > MAX_NAME ||
    email.length > MAX_EMAIL ||
    horseName.length > MAX_HORSE ||
    country.length > MAX_COUNTRY ||
    message.length > MAX_MESSAGE ||
    deadline.length > MAX_DEADLINE ||
    referenceUrl.length > MAX_URL ||
    !EMAIL_PATTERN.test(email) ||
    (referenceUrl && !isHttpUrl(referenceUrl))
  ) {
    return NextResponse.json({ ok: false, error: "invalid_fields" }, { status: 400 });
  }

  const receivedAt = nowInJST();
  const topicText = topics.join(", ");
  // 本番以外（プレビュー・ローカル）からの送信は、テスト扱いにする
  const isTest = process.env.VERCEL_ENV !== "production";

  // 選択肢は仕様書の表記と完全一致させている。書かない項目（対応メモ・リンク）は送らない。
  const fields: Record<string, unknown> = {
    問い合わせ名: `[EN] Inquiry / ${topics[0]} / ${name}`,
    受信日時: receivedAt,
    ステータス: "新規",
    名前: name,
    メール: email,
    "国・地域": country,
    相談種別: topics,
    メッセージ: message,
    個人情報同意: true,
  };
  if (horseName) fields["馬名"] = horseName;
  if (deadline) fields["希望納期"] = deadline;
  if (referenceUrl) fields["添付・参考URL"] = referenceUrl;
  if (contactMethod) fields["返信希望手段"] = contactMethod;
  if (utm) fields["流入元"] = utm;
  if (isTest) fields["テスト"] = true;

  let airtableOk = true;
  try {
    await createAirtableRecord(
      AIRTABLE_TABLE_EN_INQUIRIES,
      fields,
      AIRTABLE_EN_BASE_ID,
      process.env.AIRTABLE_EN_INQUIRY_TOKEN
    );
  } catch (err) {
    airtableOk = false;
    console.error(err);
  }

  const notified = await sendNotificationMail(
    `${isTest ? "【テスト】" : ""}【UMANUSI Design / EN】問い合わせ：${topicText} / ${name}`,
    [
      `受信日時: ${receivedAt}`,
      `相談種別: ${topicText}`,
      `お名前: ${name}`,
      `メール: ${email}`,
      `国・地域: ${country}`,
      horseName ? `馬名: ${horseName}` : null,
      deadline ? `希望納期: ${deadline}` : null,
      referenceUrl ? `参考URL: ${referenceUrl}` : null,
      contactMethod ? `返信希望手段: ${contactMethod}` : null,
      utm ? `流入元: ${utm}` : null,
      airtableOk ? null : "※ Airtable への記録に失敗しました。このメールが唯一の記録です。",
      "",
      `内容:\n${message}`,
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
    "UMANUSI Design — we received your inquiry",
    [
      `Hello ${name},`,
      "",
      "Thank you for writing to UMANUSI Design. We received your inquiry:",
      "",
      `Topic: ${topicText}`,
      "",
      message,
      "",
      "We will reply by email.",
      "",
      "This is an automatic confirmation. If you did not send this message, please ignore this email.",
      "",
      "UMANUSI Design — Racehorse Keepsakes from Japan",
      "https://www.umanusi-design.com/en",
    ].join("\n"),
    CONTACT_EMAIL
  );

  return NextResponse.json({ ok: true });
}
