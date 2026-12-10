// サンドボックス（テストモード）に商品と価格を作り、src/data/en/stripePrices.ts の Price ID を書き換える。
// 使い方: node --env-file=.env.local scripts/create-stripe-test-prices.mjs
// 何度実行しても重複しない（lookup_key で既存の Price を再利用する）。
import { readFileSync, writeFileSync } from "node:fs";
import { Stripe } from "stripe";

const key = process.env.STRIPE_SECRET_KEY ?? "";
if (!/^(sk|rk)_test_/.test(key) || key.includes("xxxxxxxx")) {
  console.error("STRIPE_SECRET_KEY がテストキー（sk_test_...）ではありません。中止します。");
  process.exit(1);
}
const stripe = new Stripe(key);

// [catalog の id, 商品名, 価格(USD), 税コード]
// 2026-12 改定で金額を変えた品目は REPRICED（lookup_key を _v2 にして旧 Price を再利用しない）。
const REPRICED = new Set(["trading-card", "acrylic-stand", "otaku-set", "tapestry", "logo", "extra-stand"]);
const ITEMS = [
  ["trading-card", "Trading Card Pack", 299, "txcd_99999999"],
  ["acrylic-stand", "Acrylic Stand Set", 349, "txcd_99999999"],
  ["otaku-set", "OTAKU SET", 499, "txcd_99999999"],
  ["tapestry", "Winner's Tapestry", 299, "txcd_99999999"],
  ["logo", "Logo Design", 399, "txcd_10000000"],
  ["cards-200", "Card upgrade: 200 cards", 15, "txcd_99999999"],
  ["cards-500", "Card upgrade: 500 cards", 35, "txcd_99999999"],
  ["top-loader", "Top loader", 10, "txcd_99999999"],
  ["serial-seal", "Serial-numbered seal", 15, "txcd_99999999"],
  ["extra-stand", "Extra acrylic stand", 24, "txcd_99999999"],
  ["diorama", "Diorama type", 30, "txcd_99999999"],
  ["large-stand-15", "Stand size upgrade: 15 cm set", 30, "txcd_99999999"],
  ["large-stand-20", "Stand size upgrade: 20 cm set", 60, "txcd_99999999"],
  ["express", "Express shipping (EMS)", 25, "txcd_92010001"],
];

const file = "src/data/en/stripePrices.ts";
let src = readFileSync(file, "utf8");

for (const [id, name, usd, taxCode] of ITEMS) {
  const lookup_key = `umanusi_en_${id}${REPRICED.has(id) ? "_v2" : ""}`;
  const found = await stripe.prices.list({ lookup_keys: [lookup_key], limit: 1 });
  let price = found.data[0];
  if (!price) {
    price = await stripe.prices.create({
      currency: "usd",
      unit_amount: usd * 100,
      lookup_key,
      product_data: { name, tax_code: taxCode },
    });
  }
  const re = new RegExp(`(\\n\\s*(?:"${id}"|${id}): )"[^"]*"`);
  if (!re.test(src)) throw new Error(`stripePrices.ts に ${id} が見つかりません`);
  src = src.replace(re, `$1"${price.id}"`);
  console.log(`${name.padEnd(32)} $${usd}  ${price.id}`);
}

writeFileSync(file, src);
console.log("\nstripePrices.ts を更新しました。");
