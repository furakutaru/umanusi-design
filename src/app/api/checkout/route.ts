import { NextResponse } from "next/server";
import { getPackage } from "@/data/en/catalog";
import { createCheckoutSession } from "@/lib/enCheckout";
import { parseOptions } from "@/lib/enOrderOptions";

// Stripe Checkout の Session だけを作る API（注文フォームは /api/contact/en-order が作るため、通常は使わない）。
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

  const result = await createCheckoutSession({
    pkg,
    picked: parsed.picked,
    email: typeof body.email === "string" ? body.email.trim() : "",
    horseName: typeof body.horseName === "string" ? body.horseName.trim() : "",
    origin: new URL(req.url).origin,
  });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, url: result.url });
}
