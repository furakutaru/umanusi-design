import { ConsultForm } from "./ConsultForm";
import { ITEMS } from "@/data/items";

// 商品データ全体をクライアントに送らないよう、フォームで使う id と名前だけを渡す
const ITEM_NAMES = Object.fromEntries(ITEMS.map((item) => [item.id, item.name]));

export default function ConsultFormPage() {
  return <ConsultForm itemNames={ITEM_NAMES} />;
}
