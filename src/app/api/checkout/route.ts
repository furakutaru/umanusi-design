import { NextResponse } from "next/server";
import { Stripe } from "stripe";
import { getPackage } from "@/data/en/catalog";
import { parseOptions } from "@/lib/enOrderOptions";
import { getPriceIds, isConfiguredPriceId } from "@/data/en/stripePrices";

// Stripe Checkout（ホスト型ページ）。API バージョンは指定しない。
// body: { packageId: string, options?: { id: string, quantity?: number }[], email?: string, horseName?: string }
export async function POST(req: Request) {
  let body: { packageId?: unknown; options?: unknown; email?: unknown; horseName?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const pkg = typeof body.packageId === "string" ? getPackage(body.packageId) : undefined;
  if (!pkg) return NextResponse.json({ ok: false, error: "unknown_package" }, { status: 400 });

  const parsed = parseOptions(pkg, body.options);
  if (!parsed.ok) return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  const picked = parsed.picked;

  if (!process.env.STRIPE_SECRET_KEY) {
    console.error("Stripe is not configured (STRIPE_SECRET_KEY missing)");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }
  // キーがテストか本番かで、使う Price ID の表が切り替わる
  const priceIds = getPriceIds(process.env.STRIPE_SECRET_KEY);

  // 見積り扱い（Price なし）のオプションはここでは決済できない
  const lineItems: { price: string; quantity: number }[] = [
    { price: priceIds.packages[pkg.id], quantity: 1 },
  ];
  for (const [id, quantity] of picked) {
    const price = priceIds.options[id];
    if (!price) return NextResponse.json({ ok: false, error: "quote_required" }, { status: 400 });
    lineItems.push({ price, quantity });
  }

  if (!lineItems.every((li) => isConfiguredPriceId(li.price))) {
    console.error("Stripe Price IDs are not configured");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  // 注文フォームで入力済みのメールと馬名。メールは Checkout の入力欄に先入れする。
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const customerEmail = email.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined;
  const horseName = typeof body.horseName === "string" ? body.horseName.trim().slice(0, 120) : "";

  // キー未設定でもビルドが通るよう、クライアントはリクエスト時に作る。
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  // 戻り先は、いま使われているサイト自身（本番・プレビュー・ローカルで自動で変わる）。DOMAIN で上書きできる。
  const domain = process.env.DOMAIN ?? new URL(req.url).origin;

  // mode は一回払い。success_url / cancel_url は英語版のサンクス／キャンセルページ。
  const sessionParams = {
    ui_mode: "hosted_page",
    billing_address_collection: "auto",
    phone_number_collection: { enabled: true },
    automatic_tax: { enabled: false },
    allow_promotion_codes: false,
    submit_type: "auto",
    shipping_address_collection: { allowed_countries: ["US", "AU"] },
    consent_collection: { terms_of_service: "required" },
    integration_identifier: "hosted_web_0001",
    origin_context: "web",
    mode: "payment",
    success_url: `${domain}/en/order/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${domain}/en/order/cancel`,
    line_items: lineItems,
    ...(customerEmail ? { customer_email: customerEmail } : {}),
    metadata: {
      packageId: pkg.id,
      ...(horseName ? { horseName } : {}),
      options: [...picked].map(([id, q]) => (q > 1 ? `${id}x${q}` : id)).join(","),
    },
  } as unknown as Stripe.Checkout.SessionCreateParams;

  try {
    const session = await stripe.checkout.sessions.create(sessionParams);
    return NextResponse.json({ ok: true, url: session.url });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ ok: false, error: "checkout_failed" }, { status: 502 });
  }
}
