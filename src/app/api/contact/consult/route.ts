import { NextResponse } from "next/server";
import { createInquiryRecord, nowInJST } from "@/lib/airtable";
import { REPLY_TIME } from "@/data/contact";
import { CHEER_SET_ID, CHEER_SET_NAME } from "@/data/cheerSet";
import { ITEMS } from "@/data/items";
import {
  notifyWithPhotos,
  photoConfirmationText,
  readInquiryRequest,
  UNSAVED_NOTE,
  UNSAVED_SUBJECT_PREFIX,
  type InquiryRequest,
} from "@/lib/inquiryRequest";
import { sendConfirmationMail } from "@/lib/mail";

interface InquiryBody {
  name?: string;
  email?: string;
  message?: string;
  itemId?: string;
  awareness?: string[];
  utm?: string;
  agree?: boolean;
}

export async function POST(req: Request) {
  let request: InquiryRequest<InquiryBody>;

  try {
    request = await readInquiryRequest<InquiryBody>(req);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const { body, photos, rejectedPhotos } = request;
  const { name, email, itemId, awareness, utm, agree } = body;

  // 商品ページ経由の相談は、専用の列を増やさず本文の先頭に商品名を付けて記録する
  const itemName =
    itemId === CHEER_SET_ID ? CHEER_SET_NAME : ITEMS.find((item) => item.id === itemId)?.name;
  const message = body.message && itemName ? `【ご相談のアイテム】${itemName}\n${body.message}` : body.message;

  if (!email || !message || !agree) {
    return NextResponse.json({ ok: false, error: "missing_required_fields" }, { status: 400 });
  }

  const summary = message.slice(0, 120);

  const fields: Record<string, unknown> = {
    問い合わせ内容: summary,
    受信日時: nowInJST(),
    メール: email,
    希望内容詳細: photos.length > 0 ? `${message}\n\n【添付写真】${photos.length}枚` : message,
    ステータス: "新規",
  };

  if (name) fields["氏名"] = name;
  if (awareness && awareness.length > 0) fields["認知経路"] = awareness;
  if (utm) fields["流入元"] = utm;

  let airtableOk = true;
  try {
    await createInquiryRecord(fields);
  } catch (err) {
    airtableOk = false;
    console.error(err);
  }

  const { notified, photosDelivered } = await notifyWithPhotos(
    `${airtableOk ? "" : UNSAVED_SUBJECT_PREFIX}【UMANUSI Design】新しい相談：${name || "名前未入力"}様`,
    [
      airtableOk ? null : UNSAVED_NOTE,
      `受信日時: ${fields["受信日時"]}`,
      `お名前: ${name || "（未入力）"}`,
      `メール: ${email}`,
      `お問い合わせ内容:\n${message}`,
      awareness && awareness.length > 0 ? `認知経路: ${awareness.join(", ")}` : null,
      utm ? `流入元: ${utm}` : null,
    ]
      .filter(Boolean)
      .join("\n\n"),
    photos,
    rejectedPhotos
  );

  // 記録（Airtable）も通知メールも失敗した場合だけ、送信失敗として返す
  if (!airtableOk && !notified) {
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }

  const photoText = photoConfirmationText(photos.length, photosDelivered);
  await sendConfirmationMail(
    email,
    "【UMANUSI Design】お問い合わせありがとうございます",
    [
      `${name || "お客"}様`,
      "",
      "この度はUMANUSI Designへご相談いただき、ありがとうございます。",
      `以下の内容で承りました。内容を確認のうえ、${REPLY_TIME}を目安に改めてご連絡いたします。`,
      "",
      `お問い合わせ内容:\n${message}`,
      ...(photoText ? ["", photoText] : []),
      "",
      "※このメールは送信確認のための自動返信です。心当たりがない場合はこのメールを破棄してください。",
    ].join("\n")
  );

  return NextResponse.json({ ok: true, photosFailed: !photosDelivered });
}
