import type { OptionId, PackageId } from "./catalog";

// Stripe Price ID（ダッシュボードで作成した USD・one-time の Price）。
// "price_..." のままの項目は未設定扱いで、注文時に 503 を返す。
// ここにある ID はテストモードのもの。本番に出すときは本番の Price ID に差し替える。
// 価格の正は catalog.ts。ここは ID の対応表だけ。
export const PACKAGE_PRICE_IDS: Record<PackageId, string> = {
  "trading-card": "price_1Ui4jgPLNQ7Z8ilnZ2p1Zk3a", // Trading Card Pack $159
  "acrylic-stand": "price_1Ui4jhPLNQ7Z8ilntdPNZtYb", // Acrylic Stand Set $149
  "otaku-set": "price_1Ui4jhPLNQ7Z8iln42hzVDWp", // OTAKU SET $229
  tapestry: "price_1Ui4jiPLNQ7Z8iln4k2h0TfV", // Winner's Tapestry $149
  logo: "price_1Ui4jiPLNQ7Z8ilnL0f70DQz", // Logo Design $199 (from)
};

// large-stand-30 は見積りのため Price を作らない（含めない）。
export const OPTION_PRICE_IDS: Partial<Record<OptionId, string>> = {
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

export function isConfiguredPriceId(id: string | undefined): id is string {
  return !!id && /^price_[A-Za-z0-9]+$/.test(id);
}
