export interface Testimonial {
  id: string;
  customer: string;
  testimonial: string;
  // 制作事例にひもづく声だけに設定する。文言は works.ts の本文にある言葉をそのまま使い、推測でひもづけない
  workId?: string;
  // その声が指しているアイテム（商品ページでの表示と、事例リンクの文言に使う）
  itemId?: string;
  itemLabel?: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "namura-lilac-shield",
    customer: "ナムラライラック号のオーナー様",
    testimonial: "バッチリです！思ったよりも大きくてビビりましたが、大変ヨシ！",
    workId: "namura-lilac",
    itemId: "shoe-shield",
    itemLabel: "蹄鉄盾",
  },
  {
    id: "hasegawa-namecard",
    customer: "長谷川剛史調教師",
    testimonial: "しっかりと三毛猫です、可愛く作ってもらって大満足",
    workId: "hasegawa-namecard",
    itemId: "namecard-custom",
    itemLabel: "名刺",
  },
  {
    id: "south-express-shield",
    customer: "サウスエクスプレス号のオーナー様",
    testimonial: "ようやく引退した愛馬にも顔向けが出来そうでホッとしております",
    workId: "south-express-shield",
    itemId: "shoe-shield",
    itemLabel: "蹄鉄盾",
  },
  {
    id: "sun-or-slice-stand",
    customer: "サンオルソーライズ号のオーナー様",
    testimonial: "とても重厚感のあるシッカリとしたものに仕上げて頂き、どうもありがとうございました！",
    workId: "sun-or-slice-stand",
    itemId: "acrylic-stand",
    itemLabel: "アクリルスタンド",
  },
  {
    id: "namura-lilac-banner",
    customer: "ナムラライラック号のオーナー様",
    testimonial: "大変素敵に仕上がりました！",
    workId: "namura-lilac",
    itemId: "banner",
    itemLabel: "横断幕",
  },
  {
    id: "sun-or-slice-shield",
    customer: "サンオルソーライズ号のオーナー様",
    testimonial: "額縁届きました！素晴らしい出来栄えに仕上げて頂き、どうもありがとうございます！",
    workId: "sun-or-slice-shield",
    itemId: "shoe-shield",
    itemLabel: "蹄鉄盾",
  },
  {
    id: "t-customer",
    customer: "T様",
    testimonial:
      "細かい修正にも迅速にご対応いただき、本当に助かりました。デザインもすごく良くて大満足です！",
  },
  {
    id: "s-customer",
    customer: "S様",
    testimonial:
      "スピーディーなご対応と、丁寧な修正に助けられました。デザインもすごくカッコよくて気に入っています！",
  },
  {
    id: "i-customer",
    customer: "I様",
    testimonial:
      "度重なる修正にも快く応じてくださり、ありがとうございました。素晴らしいデザインにとても満足しています。",
  },
  {
    id: "m-customer",
    customer: "M様",
    testimonial:
      "対応が早く、細かな要望にも柔軟に応じていただけて感謝しています。めちゃくちゃカッコよく、完璧な仕上がりです！",
  },
  {
    id: "ta-customer",
    customer: "T.A様",
    testimonial:
      "早急にご対応いただき、無事に手元へ届きました。ご提案内容も素晴らしく、大変満足しております。",
  },
  {
    id: "r-customer",
    customer: "R様",
    testimonial:
      "早急なご対応ありがとうございました。無事に商品が届き、仕上がりにも大変満足しています！",
  },
  {
    id: "su-customer",
    customer: "S.U様",
    testimonial: "素晴らしい仕上がりで大変満足しております。また次回もぜひよろしくお願いいたします！",
  },
  {
    id: "ae-customer",
    customer: "A.E様",
    testimonial: "すごくカッコいいデザインで感動しました！本当に素晴らしい仕上がりで嬉しいです。",
  },
];
