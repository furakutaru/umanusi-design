import type { OptionId, PackageId } from "./catalog";

// Stripe Price ID（USD・one-time）。サンドボックス（テスト）と本番で ID が違うため、
// STRIPE_SECRET_KEY の種類（sk_test_ / sk_live_）で自動的にどちらかを使う。
// "price_..." のままの項目は未設定扱いで、注文時に 503 を返す。
// 価格の正は catalog.ts。ここは ID の対応表だけ。
// ※ 2026-12 価格改定: 6品目（stand set / card / tapestry / OTAKU / logo / extra-stand）は TEST・LIVE とも新 Price に差し替え済み。
//    旧 Price はダッシュボードでアーカイブする。
// ※ scripts/create-stripe-test-prices.mjs は、この TEST の表（先に出てくる側）を書き換える。
interface PriceIds {
  packages: Record<PackageId, string>;
  // large-stand-30 は見積りのため Price を作らない（含めない）。
  options: Partial<Record<OptionId, string>>;
}

// サンドボックス（テスト）
const TEST_PACKAGE_PRICE_IDS: Record<PackageId, string> = {
  "trading-card": "price_1Ul9IGPLNQ7Z8ilnkJgOecoX", // Trading Card Pack $299
  "acrylic-stand": "price_1Ul9IGPLNQ7Z8ilnSPKIZJm4", // Acrylic Stand Set $349
  "otaku-set": "price_1Ul9IHPLNQ7Z8iln4iyjYs92", // OTAKU SET $499
  tapestry: "price_1Ul9IHPLNQ7Z8ilnCtVEzidE", // Winner's Tapestry $299
  logo: "price_1Ul9IIPLNQ7Z8ilnzQiX2g26", // Logo Design $399 (from)
};

const TEST_OPTION_PRICE_IDS: Partial<Record<OptionId, string>> = {
  "cards-200": "price_1Ui4jjPLNQ7Z8ilnzl0bRxNI", // $15
  "cards-500": "price_1Ui4jjPLNQ7Z8ilnhs2B0rPl", // $35
  "top-loader": "price_1Ui4jkPLNQ7Z8ilnhgkS8Fj6", // $10
  "serial-seal": "price_1Ui4jkPLNQ7Z8ilnWodepqTR", // $15
  "extra-stand": "price_1Ul9IJPLNQ7Z8iln3o5wIrZe", // $24 / 個（数量あり）
  diorama: "price_1Ui4jlPLNQ7Z8ilnjnrMF0HA", // $30 / セット
  "large-stand-15": "price_1Ui4jmPLNQ7Z8ilnSCpbw5KE", // $30 / セット
  "large-stand-20": "price_1Ui4jmPLNQ7Z8iln3OBnIfNA", // $60 / セット
  express: "price_1Ui4jnPLNQ7Z8ilnY3HevB5J", // $25 / 注文
};

// 本番（ダッシュボードで手動作成したもの）
const LIVE_PACKAGE_PRICE_IDS: Record<PackageId, string> = {
  "trading-card": "price_1Ul93FPO9pkM3hgB4m0K3Cnp", // Trading Card Pack $299
  "acrylic-stand": "price_1Ul93CPO9pkM3hgByGNsupM4", // Acrylic Stand Set $349
  "otaku-set": "price_1Ul93HPO9pkM3hgBZfMZ8vcX", // OTAKU SET $499
  tapestry: "price_1Ul93GPO9pkM3hgBHZqlE8eS", // Winner's Tapestry $299
  logo: "price_1Ul93JPO9pkM3hgBsgg4c1GL", // Logo Design $399 (from)
};

const LIVE_OPTION_PRICE_IDS: Partial<Record<OptionId, string>> = {
  "cards-200": "price_1Ui3zFPO9pkM3hgBJmIwCpWN", // $15
  "cards-500": "price_1Ui3zpPO9pkM3hgBGd1qceNE", // $35
  "top-loader": "price_1Ui40fPO9pkM3hgB96sTgaRP", // $10
  "serial-seal": "price_1Ui41LPO9pkM3hgBJgoVduBe", // $15
  "extra-stand": "price_1Ul93KPO9pkM3hgBBP6bHpDN", // $24 / 個（数量あり）
  diorama: "price_1Ui42fPO9pkM3hgBi2z2UC32", // $30 / セット
  "large-stand-15": "price_1Ui43IPO9pkM3hgBDhA17hyg", // $30 / セット
  "large-stand-20": "price_1Ui443PO9pkM3hgBFfMT94cn", // $60 / セット
  express: "price_1Ui44mPO9pkM3hgBBG6J6RkV", // $25 / 注文
};

/** シークレットキーが本番（sk_live_ / rk_live_）なら本番の ID、それ以外はテストの ID。 */
export function getPriceIds(secretKey: string): PriceIds {
  const live = /^(sk|rk)_live_/.test(secretKey);
  return live
    ? { packages: LIVE_PACKAGE_PRICE_IDS, options: LIVE_OPTION_PRICE_IDS }
    : { packages: TEST_PACKAGE_PRICE_IDS, options: TEST_OPTION_PRICE_IDS };
}

export function isConfiguredPriceId(id: string | undefined): id is string {
  return !!id && /^price_[A-Za-z0-9]+$/.test(id);
}
