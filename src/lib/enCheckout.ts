import { Stripe } from "stripe";
import type { OptionId } from "@/data/en/catalog";
import { getPriceIds, isConfiguredPriceId } from "@/data/en/stripePrices";
import { formatOptionDetail, type OrderLine } from "@/lib/enOrderOptions";

export type CheckoutResult =
  | { ok: true; id: string; url: string }
  | { ok: false; error: "not_configured" | "quote_required" | "checkout_failed"; status: number };

// Stripe Checkout（ホスト型ページ）の Session を作る。API バージョンは指定しない。
// 注文フォーム（/api/contact/en-order）と /api/checkout で共用する。
export async function createCheckoutSession(opts: {
  lines: OrderLine[];
  email: string;
  horseName: string;
  origin: string;
}): Promise<CheckoutResult> {
  const { lines, email, horseName } = opts;
  if (lines.length === 0) return { ok: false, error: "checkout_failed", status: 400 };

  if (!process.env.STRIPE_SECRET_KEY) {
    console.error("Stripe is not configured (STRIPE_SECRET_KEY missing)");
    return { ok: false, error: "not_configured", status: 503 };
  }
  // キーがテストか本番かで、使う Price ID の表が切り替わる
  const priceIds = getPriceIds(process.env.STRIPE_SECRET_KEY);

  // パッケージごとに 1 行。オプションは同じものを数量で合算して後ろに並べる（複数パッケージで同じオプションを選んだ場合など）。
  // 見積り扱い（Price なし）のオプションはここでは決済できない
  const lineItems: { price: string; quantity: number }[] = lines.map((line) => ({
    price: priceIds.packages[line.pkg.id],
    quantity: 1,
  }));
  const optionTotals = new Map<OptionId, number>();
  for (const line of lines) {
    for (const [id, quantity] of line.picked) optionTotals.set(id, (optionTotals.get(id) ?? 0) + quantity);
  }
  for (const [id, quantity] of optionTotals) {
    const price = priceIds.options[id];
    if (!price) return { ok: false, error: "quote_required", status: 400 };
    lineItems.push({ price, quantity });
  }

  if (!lineItems.every((li) => isConfiguredPriceId(li.price))) {
    console.error("Stripe Price IDs are not configured");
    return { ok: false, error: "not_configured", status: 503 };
  }

  // メールは Checkout の入力欄に先入れする
  const customerEmail = email.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined;

  // キー未設定でもビルドが通るよう、クライアントはリクエスト時に作る。
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  // 戻り先は、いま使われているサイト自身（本番・プレビュー・ローカルで自動で変わる）。DOMAIN で上書きできる。
  const domain = process.env.DOMAIN ?? opts.origin;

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
      packageId: lines[0].pkg.id, // 先頭（メイン）のパッケージ。全部は packages に入れる
      packages: lines.map((line) => line.pkg.id).join(","),
      ...(horseName ? { horseName: horseName.slice(0, 120) } : {}),
      options: formatOptionDetail(lines),
    },
  } as unknown as Stripe.Checkout.SessionCreateParams;

  try {
    const session = await stripe.checkout.sessions.create(sessionParams);
    if (!session.url) return { ok: false, error: "checkout_failed", status: 502 };
    return { ok: true, id: session.id, url: session.url };
  } catch (err) {
    console.error(err);
    return { ok: false, error: "checkout_failed", status: 502 };
  }
}
