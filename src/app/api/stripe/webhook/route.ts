import { NextResponse } from "next/server";
import { Stripe } from "stripe";
import {
  AIRTABLE_TABLE_EN_ORDERS,
  createAirtableRecord,
  findAirtableRecord,
  nowInJST,
  updateAirtableRecord,
} from "@/lib/airtable";
import { PAID_OR_LATER_STATUSES, enOrderAirtable, optionIdsFromDetail, put } from "@/lib/enOrderRecord";
import { sendConfirmationMail, sendNotificationMail } from "@/lib/mail";
import { LEAD_TIME_WEEKS, getPackage } from "@/data/en/catalog";

const CONTACT_EMAIL = "ec.yuma@gmail.com";

// Stripe からの支払い完了通知。署名を検証してから、記録・通知・お客様への確認メールを送る。
// 受け取るイベント: checkout.session.completed / checkout.session.async_payment_succeeded
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const apiKey = process.env.STRIPE_SECRET_KEY;
  if (!secret || !apiKey) {
    console.error("Stripe webhook is not configured (STRIPE_WEBHOOK_SECRET / STRIPE_SECRET_KEY)");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ ok: false, error: "missing_signature" }, { status: 400 });

  const stripe = new Stripe(apiKey);
  let event: Stripe.Event;
  try {
    // 署名の検証には、パースする前の生の本文が必要
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed", err);
    return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return NextResponse.json({ ok: true, ignored: event.type });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  // 入金がまだの完了（遅れて決済される方法）は、async_payment_succeeded を待つ
  if (session.payment_status !== "paid") return NextResponse.json({ ok: true, ignored: "unpaid" });

  const email = session.customer_details?.email ?? session.customer_email ?? "";
  const horseName = session.metadata?.horseName ?? "";
  // 複数パッケージの注文は metadata.packages（カンマ区切り）。古い Session は packageId だけ。
  const packageIds = (session.metadata?.packages || session.metadata?.packageId || "").split(",").filter(Boolean);
  const packageName = packageIds.map((id) => getPackage(id)?.name ?? id).join(" + ") || "(unknown)";
  const total = `${((session.amount_total ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ${(session.currency ?? "usd").toUpperCase()}`;

  // 明細（パッケージ＋オプション）。取れなければ metadata で代用する。
  let items = [packageName, session.metadata?.options].filter(Boolean).join(" + ");
  try {
    const lines = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
    if (lines.data.length) {
      items = lines.data.map((li) => `${li.description}${(li.quantity ?? 1) > 1 ? ` x${li.quantity}` : ""}`).join(", ");
    }
  } catch (err) {
    console.error("Could not list line items", err);
  }

  const shipping = session.collected_information?.shipping_details;
  const address = shipping?.address;
  const addressText = address
    ? [shipping?.name, address.line1, address.line2, `${address.city ?? ""} ${address.state ?? ""} ${address.postal_code ?? ""}`.trim(), address.country]
        .filter(Boolean)
        .join(", ")
    : "(none)";

  const receivedAt = nowInJST();
  const isTest = session.livemode === false;
  const phone = session.customer_details?.phone ?? "";

  // 「海外注文」に 1 注文 1 レコード。Stripe Session ID で探して、あれば更新、なければ新規作成。
  // 入金済み以降のレコードは巻き戻さず、メールも二重に送らない（同じイベントの再送）。
  let airtableOk = true;
  let alreadyPaid = false;
  try {
    const { baseId, token } = enOrderAirtable();
    const safeId = session.id.replace(/[^A-Za-z0-9_]/g, "");
    const existing = await findAirtableRecord(
      AIRTABLE_TABLE_EN_ORDERS,
      `{Stripe Session ID}="${safeId}"`,
      baseId,
      token
    );
    const currentStatus = typeof existing?.fields["ステータス"] === "string" ? existing.fields["ステータス"] : "";

    if (existing && PAID_OR_LATER_STATUSES.includes(currentStatus)) {
      alreadyPaid = true;
    } else {
      const fields: Record<string, unknown> = {
        ステータス: "入金済み",
        入金日時: receivedAt,
        金額: (session.amount_total ?? 0) / 100,
        通貨: (session.currency ?? "usd").toUpperCase(),
      };
      put(fields, "メール", email);
      put(fields, "明細", items);
      put(fields, "配送先 氏名", shipping?.name);
      put(fields, "配送先 住所1", address?.line1);
      put(fields, "配送先 住所2", address?.line2);
      put(fields, "配送先 市", address?.city);
      put(fields, "配送先 州", address?.state);
      put(fields, "配送先 郵便番号", address?.postal_code);
      put(fields, "配送先 国", address?.country);
      put(fields, "電話", phone);

      if (existing) {
        await updateAirtableRecord(AIRTABLE_TABLE_EN_ORDERS, existing.id, fields, baseId, token);
      } else {
        // フォームを経由しない注文への保険
        const optionDetail = session.metadata?.options ?? "";
        put(fields, "注文名", `${packageName} / ${horseName}`);
        put(fields, "Stripe Session ID", session.id);
        put(fields, "馬名", horseName);
        put(fields, "パッケージ", session.metadata?.packageId);
        put(fields, "オプション", optionIdsFromDetail(optionDetail));
        put(fields, "オプション詳細", optionDetail);
        if (isTest) fields["テスト注文"] = true;
        await createAirtableRecord(AIRTABLE_TABLE_EN_ORDERS, fields, baseId, token);
      }
    }
  } catch (err) {
    airtableOk = false;
    console.error(err);
  }

  // 再送されたイベント。記録は済んでいるので、メールを送り直さない。
  if (alreadyPaid) return NextResponse.json({ ok: true, ignored: "already_paid" });

  const notified = await sendNotificationMail(
    `${isTest ? "【テスト】" : ""}【UMANUSI Design / EN】入金済み：${packageName} / ${horseName}`,
    [
      `受信日時: ${receivedAt}`,
      `内容: ${items}`,
      `金額: ${total}`,
      `馬名: ${horseName}`,
      `メール: ${email}`,
      `配送先: ${addressText}`,
      `電話: ${session.customer_details?.phone ?? "(none)"}`,
      `Stripe Session: ${session.id}`,
      airtableOk ? null : "※ Airtable への記録に失敗しました。このメールが唯一の記録です。",
      "",
      "次の対応：お客様に写真と競走成績を送ってもらい、デジタルプルーフを作成。",
    ]
      .filter((line) => line !== null)
      .join("\n")
  );

  // 記録も通知も失敗したときだけ 500 を返し、Stripe に再送してもらう
  if (!airtableOk && !notified) {
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 500 });
  }

  if (email) {
    await sendConfirmationMail(
      email,
      "Your UMANUSI Design order — next steps",
      [
        "Thank you for your order. Your payment has been received through Stripe, and your order is confirmed.",
        "",
        `Order: ${items} (${total})`,
        "",
        "What happens next:",
        "1. Please reply to this email with your horse's photographs and racing record (or a link to them).",
        "2. We prepare a digital proof and send it to you. Nothing is produced before you approve it — two revision rounds are included.",
        `3. We produce your keepsake in Japan and ship it with tracking. Most orders ship in ${LEAD_TIME_WEEKS.min}–${LEAD_TIME_WEEKS.max} weeks.`,
        "",
        "If anything about your order looks wrong, reply to this email and we will fix it before production starts.",
        "",
        "— UMANUSI Design",
        CONTACT_EMAIL,
      ].join("\n"),
      CONTACT_EMAIL
    );
  }

  return NextResponse.json({ ok: true });
}
