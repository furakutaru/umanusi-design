import { NextResponse } from "next/server";
import { createInquiryRecord, nowInJST } from "@/lib/airtable";
import { REPLY_TIME } from "@/data/contact";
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
  items?: string[];
  contactMethod?: string;
  deadline?: string;
  message?: string;
  paymentMethod?: string;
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
  const { name, email, items, contactMethod, deadline, message, paymentMethod, awareness, utm, agree } = body;

  if (!name || !email || !items || items.length === 0 || !message || !agree) {
    return NextResponse.json({ ok: false, error: "missing_required_fields" }, { status: 400 });
  }

  const summary = message.slice(0, 120);

  const fields: Record<string, unknown> = {
    問い合わせ内容: summary,
    受信日時: nowInJST(),
    氏名: name,
    メール: email,
    希望アイテム: items,
    希望内容詳細: photos.length > 0 ? `${message}\n\n【添付写真】${photos.length}枚` : message,
    ステータス: "新規",
  };

  if (contactMethod) fields["連絡手段希望"] = contactMethod;
  if (deadline) fields["希望納期"] = deadline;
  if (paymentMethod) fields["支払い方法"] = paymentMethod;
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
    `${airtableOk ? "" : UNSAVED_SUBJECT_PREFIX}【UMANUSI Design】新しい依頼：${name}様`,
    [
      airtableOk ? null : UNSAVED_NOTE,
      `受信日時: ${fields["受信日時"]}`,
      `お名前: ${name}`,
      `メール: ${email}`,
      `希望アイテム: ${items.join(", ")}`,
      contactMethod ? `連絡手段希望: ${contactMethod}` : null,
      deadline ? `希望納期: ${deadline}` : null,
      paymentMethod ? `お支払い方法: ${paymentMethod}` : null,
      `ご依頼内容の詳細:\n${message}`,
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
    "【UMANUSI Design】ご依頼ありがとうございます",
    [
      `${name}様`,
      "",
      "この度はUMANUSI Designへご依頼いただき、ありがとうございます。",
      `以下の内容で承りました。内容を確認のうえ、${REPLY_TIME}を目安に改めてご連絡いたします。`,
      "",
      `希望アイテム: ${items.join(", ")}`,
      deadline ? `希望納期: ${deadline}` : null,
      `ご依頼内容の詳細:\n${message}`,
      ...(photoText ? ["", photoText] : []),
      "",
      "※このメールは送信確認のための自動返信です。心当たりがない場合はこのメールを破棄してください。",
    ]
      .filter(Boolean)
      .join("\n")
  );

  return NextResponse.json({ ok: true, photosFailed: !photosDelivered });
}
