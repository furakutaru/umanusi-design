import type { Metadata } from "next";
import { jaMetadata } from "@/lib/jaMetadata";
import Link from "next/link";
import { CONSULT_FORM_PATH, MCARD_FORM_PATH, ORDER_FORM_PATH } from "@/data/contact";
import { ContactChannelCards } from "@/components/ContactChannelCards";

export const metadata: Metadata = jaMetadata({
  title: "ご相談・お問い合わせ",
  description:
    "UMANUSI Designへのご相談・ご依頼はこちらから。まだ仕様が決まっていない段階でもお気軽にどうぞ。",
  path: "/contact",
});

const STEPS = [
  { title: "ひとこと相談", note: "未定のままでOK" },
  { title: "お見積り", note: "内容と金額を確認" },
  { title: "制作・お届け", note: "お支払いは到着後" },
];

function Card({
  href,
  title,
  description,
  cta,
}: {
  href: string;
  title: string;
  description: string;
  cta: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-2xl border-2 border-red-600 bg-white p-6 shadow-sm transition-all duration-200 ease-out hover:scale-[1.02] hover:shadow-md"
    >
      <h3 className="text-xl font-bold text-red-600">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-gray-700">{description}</p>
      <span className="mt-4 inline-block text-sm font-semibold text-red-600 underline">
        {cta}
      </span>
    </Link>
  );
}

export default function ContactHubPage() {
  return (
    <main className="min-h-screen w-full bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[800px] px-4">
        <header className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            ご相談・お問い合わせ
          </h1>
          <p className="mt-4 text-base leading-7 text-gray-700">
            仕様が決まっていなくても大丈夫です。
          </p>
          <ol className="mx-auto mt-6 flex max-w-[520px] items-start justify-center rounded-2xl bg-red-50 px-2 py-4 md:px-6 md:py-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative flex flex-1 flex-col items-center">
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-4 -translate-x-1/2 -translate-y-1/2 text-xl leading-none text-red-600"
                  >
                    ›
                  </span>
                )}
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <span className="mt-2 text-sm font-bold text-gray-900 md:text-base">{step.title}</span>
                <span className="mt-1 whitespace-nowrap text-[11px] leading-5 text-gray-600 md:text-sm">{step.note}</span>
              </li>
            ))}
          </ol>
        </header>

        <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card
            href={CONSULT_FORM_PATH}
            title="まずは相談してみる"
            description="「いくらくらいかかる？」「こんなの作れる？」など、気軽に聞きたい方向けの軽量フォームです。お名前は任意、1分程度で送信できます。"
            cta="相談フォームへ"
          />
          <Card
            href={ORDER_FORM_PATH}
            title="制作を依頼する"
            description="作りたいものがある程度決まっている方向けのフォームです。ご希望のアイテムや納期などをお伺いします。"
            cta="依頼フォームへ"
          />
          <Card
            href={MCARD_FORM_PATH}
            title="更新できる馬主名刺を申し込む"
            description="QRコードから愛馬情報を常に最新の状態で見せられる名刺の専用申し込みフォームです。UmanusiRewardへの登録が前提となります。"
            cta="馬主名刺フォームへ"
          />
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-bold text-gray-900">他の連絡方法</h2>
          <p className="mt-2 text-sm text-gray-600">
            フォーム以外でも、お好きな方法でご連絡いただけます。
          </p>
          <ContactChannelCards />
        </section>

        <section className="mt-12 text-center">
          <h2 className="text-xl font-bold text-gray-900">ご不安な点はありますか？</h2>
          <p className="mt-2 text-sm text-gray-600">
            料金やお支払い、納期などよくあるご質問をまとめています。
          </p>
          <Link
            href="/faq"
            className="mt-4 inline-block text-sm font-semibold text-red-600 underline"
          >
            よくある質問を見る
          </Link>
        </section>
      </div>
    </main>
  );
}
