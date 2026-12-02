import type { OptionId, PackageId } from "./catalog";

// Stripe Price ID（USD・one-time）。サンドボックス（テスト）と本番で ID が違うため、
// STRIPE_SECRET_KEY の種類（sk_test_ / sk_live_）で自動的にどちらかを使う。
// "price_..." のままの項目は未設定扱いで、注文時に 503 を返す。
// 価格の正は catalog.ts。ここは ID の対応表だけ。
// ※ scripts/create-stripe-test-prices.mjs は、この TEST の表（先に出てくる側）を書き換える。
interface PriceIds {
  packages: Record<PackageId, string>;
  // large-stand-30 は見積りのため Price を作らない（含めない）。
  options: Partial<Record<OptionId, string>>;
}

// サンドボックス（テスト）
const TEST_PACKAGE_PRICE_IDS: Record<PackageId, string> = {
  "trading-card": "price_1Ui4jgPLNQ7Z8ilnZ2p1Zk3a", // Trading Card Pack $159
  "acrylic-stand": "price_1Ui4jhPLNQ7Z8ilntdPNZtYb", // Acrylic Stand Set $149
  "otaku-set": "price_1Ui4jhPLNQ7Z8iln42hzVDWp", // OTAKU SET $229
  tapestry: "price_1Ui4jiPLNQ7Z8iln4k2h0TfV", // Winner's Tapestry $149
  logo: "price_1Ui4jiPLNQ7Z8ilnL0f70DQz", // Logo Design $199 (from)
};

const TEST_OPTION_PRICE_IDS: Partial<Record<OptionId, string>> = {
  "cards-200": "price_1Ui4jjPLNQ7Z8ilnzl0bRxNI", // $15
  "cards-500": "price_1Ui4jjPLNQ7Z8ilnhs2B0rPl", // $35
  "top-loader": "price_1Ui4jkPLNQ7Z8ilnhgkS8Fj6", // $10
  "serial-seal": "price_1Ui4jkPLNQ7Z8ilnWodepqTR", // $15
  "extra-stand": "price_1Ui4jlPLNQ7Z8ilnBu1ICUFz", // $12 / 個（数量あり）
  diorama: "price_1Ui4jlPLNQ7Z8ilnjnrMF0HA", // $30 / セット
  "large-stand-15": "price_1Ui4jmPLNQ7Z8ilnSCpbw5KE", // $30 / セット
  "large-stand-20": "price_1Ui4jmPLNQ7Z8iln3OBnIfNA", // $60 / セット
  express: "price_1Ui4jnPLNQ7Z8ilnY3HevB5J", // $25 / 注文
};

// 本番（ダッシュボードで手動作成したもの）
const LIVE_PACKAGE_PRICE_IDS: Record<PackageId, string> = {
  "trading-card": "price_1Ui3omPO9pkM3hgBjiC2Heqm", // Trading Card Pack $159
  "acrylic-stand": "price_1Ui3tNPO9pkM3hgBIrn1GgDz", // Acrylic Stand Set $149
  "otaku-set": "price_1Ui3waPO9pkM3hgBM1XANfG3", // OTAKU SET $229
  tapestry: "price_1Ui3xQPO9pkM3hgBkdcQeSyF", // Winner's Tapestry $149
  logo: "price_1Ui3yTPO9pkM3hgBL4JA6WmA", // Logo Design $199 (from)
};

const LIVE_OPTION_PRICE_IDS: Partial<Record<OptionId, string>> = {
  "cards-200": "price_1Ui3zFPO9pkM3hgBJmIwCpWN", // $15
  "cards-500": "price_1Ui3zpPO9pkM3hgBGd1qceNE", // $35
  "top-loader": "price_1Ui40fPO9pkM3hgB96sTgaRP", // $10
  "serial-seal": "price_1Ui41LPO9pkM3hgBJgoVduBe", // $15
  "extra-stand": "price_1Ui41vPO9pkM3hgBsTJQrFGM", // $12 / 個（数量あり）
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
