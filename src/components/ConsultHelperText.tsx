import React from "react";
import { PAYMENT_REASSURANCE_SHORT } from "../data/contact";

interface ConsultHelperTextProps {
  className?: string;
  // 商品ページでは作るものが決まっているので「仕様は未定でOK」にする（スマホで1行に収まる長さ）
  undecidedLabel?: string;
}

// 相談CTA直下の一言。押す前の不安を消す2点だけに絞り、詳しい説明は遷移先に置く
export const ConsultHelperText = ({
  className = "",
  undecidedLabel = "内容が未定でもOK",
}: ConsultHelperTextProps) => {
  return (
    <ul className={`flex flex-wrap justify-center gap-x-4 gap-y-1 ${className}`}>
      {[undecidedLabel, PAYMENT_REASSURANCE_SHORT].map((text) => (
        <li key={text} className="whitespace-nowrap">
          <span aria-hidden="true">✓ </span>
          {text}
        </li>
      ))}
    </ul>
  );
};

export default ConsultHelperText;
