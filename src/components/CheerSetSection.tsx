import Image from "next/image";
import Link from "next/link";
import { ConsultCTA } from "./ConsultCTA";
import {
  CHEER_SET_ID,
  CHEER_SET_ITEMS,
  CHEER_SET_LEAD,
  CHEER_SET_NAME,
  CHEER_SET_NOTES,
  CHEER_SET_PATH,
  CHEER_SET_PRICE,
  CHEER_SET_WORK_ID,
} from "../data/cheerSet";
import { CONSULT_FORM_PATH } from "../data/contact";

const Photos = () => (
  <div className="grid grid-cols-2 gap-2">
    <div className="relative col-span-2 aspect-[16/9] rounded-lg overflow-hidden">
      {/* 横断幕と馬が入る範囲に寄せる */}
      <Image
        src="/namura-lilac-banner-photo.webp"
        alt="競馬場に掲げたナムラライラック号の横断幕"
        fill
        className="object-cover origin-[45%_62%] scale-[1.6]"
        sizes="(max-width: 768px) 160vw, 800px"
      />
    </div>
    <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-gray-200 bg-white">
      <Image
        src="/namura-lilac-logo-final.png"
        alt="ナムラライラック号の馬名ロゴ"
        fill
        className="object-contain p-3"
        sizes="(max-width: 768px) 50vw, 250px"
      />
    </div>
    <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
      <Image
        src="/namura-lilac-towel-photo.webp"
        alt="ナムラライラック号の応援タオル"
        fill
        className="object-cover"
        sizes="(max-width: 768px) 50vw, 250px"
      />
    </div>
  </div>
);

/** トップの料金セクション用。詳細は料金ページへ送る */
export const CheerSetBanner = () => (
  <div className="mt-10 md:mt-14 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center rounded-lg border-2 border-red-600 bg-white p-5 md:p-8">
    <Photos />
    <div>
      <h3 className="text-2xl font-bold text-black">{CHEER_SET_NAME}</h3>
      <p className="mt-2 text-sm font-bold text-gray-900">馬名ロゴ＋応援タオル＋横断幕</p>
      <p className="mt-3 text-sm leading-7 text-gray-700">{CHEER_SET_LEAD}</p>
      <p className="mt-4 text-sm text-gray-700">
        デザイン代
        <span className="mx-1 text-2xl font-bold text-red-600">{CHEER_SET_PRICE.designTotal}</span>
        <span className="inline-block">（単品合計から{CHEER_SET_PRICE.discount}引き）</span>
      </p>
      <p className="mt-1 text-sm text-gray-700">印刷代を含む総額の目安 {CHEER_SET_PRICE.total}</p>
      <Link
        href={CHEER_SET_PATH}
        className="mt-5 inline-block text-sm font-semibold text-red-600 underline underline-offset-4"
      >
        応援セットの内容と内訳を見る
      </Link>
    </div>
  </div>
);

/** 料金ページ用。内訳と注意書きまで載せる */
export const CheerSetSection = () => (
  <section id={CHEER_SET_ID} className="mt-14 md:mt-20 scroll-mt-28 max-w-4xl mx-auto">
    <header className="text-center mb-8">
      <h2 className="text-2xl md:text-3xl font-bold text-black">{CHEER_SET_NAME}</h2>
      <p className="mt-3 text-base leading-7 text-gray-700">{CHEER_SET_LEAD}</p>
    </header>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <div>
        <Photos />
        <p className="mt-3 text-sm leading-7 text-gray-700">
          写真は、名古屋競馬で走るナムラライラック号の制作例です。横断幕は「他に横断幕を出している方や調教師さんにも好評でした」とのお声をいただきました。
          <Link
            href={`/works/${CHEER_SET_WORK_ID}`}
            className="ml-1 text-red-600 underline underline-offset-4"
          >
            制作の経緯を見る
          </Link>
        </p>
      </div>

      <div>
        <table className="w-full text-left text-sm text-gray-800">
          <thead>
            <tr className="border-b-2 border-red-600">
              <th scope="col" className="py-2 pr-2">セット内容</th>
              <th scope="col" className="py-2 pr-2 text-right whitespace-nowrap">デザイン代</th>
              <th scope="col" className="py-2 text-right whitespace-nowrap">印刷代</th>
            </tr>
          </thead>
          <tbody>
            {CHEER_SET_ITEMS.map((item) => (
              <tr key={item.id} className="border-b border-gray-200 align-top">
                <th scope="row" className="py-2 pr-2 font-normal">
                  <Link href={`/items/${item.id}`} className="font-bold underline underline-offset-4 hover:text-red-600">
                    {item.name}
                  </Link>
                  <span className="block text-xs leading-5 text-gray-600">{item.spec}</span>
                </th>
                <td className="py-2 pr-2 text-right whitespace-nowrap">{item.design}</td>
                <td className="py-2 text-right whitespace-nowrap">{item.print}</td>
              </tr>
            ))}
            <tr className="border-b border-gray-200">
              <th scope="row" className="py-2 pr-2 font-normal">セット割引</th>
              <td className="py-2 pr-2 text-right whitespace-nowrap">−{CHEER_SET_PRICE.discount}</td>
              <td className="py-2 text-right">—</td>
            </tr>
            <tr className="border-b border-gray-200 font-bold">
              <th scope="row" className="py-2 pr-2">小計</th>
              <td className="py-2 pr-2 text-right whitespace-nowrap">{CHEER_SET_PRICE.designTotal}</td>
              <td className="py-2 text-right whitespace-nowrap">{CHEER_SET_PRICE.printTotal}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-4 flex items-baseline justify-between text-gray-900">
          <span className="font-bold">総額の目安</span>
          <span className="text-2xl font-bold text-red-600">{CHEER_SET_PRICE.total}</span>
        </p>
        <p className="mt-1 text-right text-sm text-gray-700">
          タオルを5枚にした場合 {CHEER_SET_PRICE.totalWithFiveTowels}
        </p>
        <p className="mt-4 text-sm leading-7 text-gray-700">
          3点を同時に作るとデザインの共通部分を一度で仕上げられるため、その分をお安くしています。ロゴのデータは、今後の記念品やSNSにもお使いいただけます。
        </p>
      </div>
    </div>

    <ul className="mt-6 space-y-1 text-xs leading-5 text-gray-600">
      {CHEER_SET_NOTES.map((note) => (
        <li key={note}>※ {note}</li>
      ))}
    </ul>

    <ConsultCTA
      location="price_cheer_set"
      href={`${CONSULT_FORM_PATH}?item=${CHEER_SET_ID}`}
      label="応援セットについて相談する"
      item={CHEER_SET_ID}
      className="mt-8"
    />
  </section>
);
