import { NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/enCheckout";
import { parseOrderItems } from "@/lib/enOrderOptions";

// Stripe Checkout の Session だけを作る API（注文フォームは /api/contact/en-order が作るため、通常は使わない）。
// body: { packageId: string, options?: { id: string, quantity?: number }[] }  または  { items: { packageId: string, options?: ... }[] }
//       + email?: string, horseName?: string
export async function POST(req: Request) {
  let body: { packageId?: unknown; options?: unknown; items?: unknown; email?: unknown; horseName?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const parsed = parseOrderItems(
    Array.isArray(body.items) ? body.items : [{ packageId: body.packageId, options: body.options }]
  );
  if (!parsed.ok) return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });

  const result = await createCheckoutSession({
    lines: parsed.lines,
    email: typeof body.email === "string" ? body.email.trim() : "",
    horseName: typeof body.horseName === "string" ? body.horseName.trim() : "",
    origin: new URL(req.url).origin,
  });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, url: result.url });
}
