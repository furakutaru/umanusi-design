import { ConsultForm } from "./ConsultForm";
import { CHEER_SET_ID, CHEER_SET_NAME } from "@/data/cheerSet";
import { ITEMS } from "@/data/items";

// 商品データ全体をクライアントに送らないよう、フォームで使う id と名前だけを渡す
const ITEM_NAMES = {
  ...Object.fromEntries(ITEMS.map((item) => [item.id, item.name])),
  [CHEER_SET_ID]: CHEER_SET_NAME,
};

export default function ConsultFormPage() {
  return <ConsultForm itemNames={ITEM_NAMES} />;
}
