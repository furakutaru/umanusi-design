import React from "react";
import Link from "next/link";
import {
  OPTIONS,
  PACKAGES,
  formatOptionPrice,
  formatPackagePrice,
  getOptions,
  type OptionId,
  type Package,
} from "@/data/en/catalog";

const TH = "px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500";
const TD_BASE = "px-4 py-4 align-top";
const TD = `${TD_BASE} text-sm text-gray-800`;

// 出馬表のように「番号・名前・内容・価格」を並べるパッケージ一覧。
// 価格は必ず HTML テーブルのテキストとして出す（画像や JS の中に置かない）。
export const PackageTable = ({ caption }: { caption: string }) => (
  <div className="overflow-x-auto border border-gray-200 rounded-lg bg-white">
    <table className="w-full min-w-[640px] border-collapse">
      <caption className="sr-only">{caption}</caption>
      <thead className="border-b-2 border-gray-900">
        <tr>
          <th scope="col" className={`${TH} w-14`}>No.</th>
          <th scope="col" className={TH}>Package</th>
          <th scope="col" className={TH}>What you get</th>
          <th scope="col" className={`${TH} text-right`}>Price (USD)</th>
        </tr>
      </thead>
      <tbody>
        {PACKAGES.map((pkg) => (
          <tr key={pkg.id} className="border-b border-gray-200 last:border-b-0">
            <td className={`${TD_BASE} text-2xl font-bold leading-none tabular-nums text-red-600`}>{pkg.number}</td>
            <th scope="row" className={`${TD} text-left font-bold text-gray-900 whitespace-nowrap`}>
              <Link href={pkg.path} className="underline underline-offset-4 hover:text-red-600">
                {pkg.name}
              </Link>
            </th>
            <td className={`${TD} leading-6`}>{pkg.oneLine}</td>
            <td className={`${TD_BASE} text-right text-xl font-bold tabular-nums text-gray-900 whitespace-nowrap`}>
              {formatPackagePrice(pkg)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// 1 パッケージ分の価格とオプション。
export const PackagePriceTable = ({ pkg }: { pkg: Package }) => {
  const options = getOptions(pkg);
  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg bg-white">
      <table className="w-full min-w-[480px] border-collapse">
        <caption className="sr-only">{`${pkg.name}: price and options in US dollars`}</caption>
        <thead className="border-b-2 border-gray-900">
          <tr>
            <th scope="col" className={TH}>Item</th>
            <th scope="col" className={TH}>Details</th>
            <th scope="col" className={`${TH} text-right`}>Price (USD)</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-gray-200">
            <th scope="row" className={`${TD} text-left font-bold text-gray-900`}>{pkg.name}</th>
            <td className={`${TD} leading-6`}>{pkg.includes.join(" · ")}</td>
            <td className={`${TD_BASE} text-right text-xl font-bold tabular-nums text-gray-900 whitespace-nowrap`}>
              {formatPackagePrice(pkg)}
            </td>
          </tr>
          {options.map((option) => (
            <tr key={option.id} className="border-b border-gray-200 last:border-b-0">
              <th scope="row" className={`${TD} text-left font-semibold text-gray-900`}>
                Option: {option.name}
              </th>
              <td className={`${TD} leading-6`}>{option.detail}</td>
              <td className={`${TD} text-right font-bold tabular-nums text-gray-900 whitespace-nowrap`}>
                {formatOptionPrice(option)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// 全オプションと、適用できるパッケージ。
export const OptionTable = ({ caption }: { caption: string }) => (
  <div className="overflow-x-auto border border-gray-200 rounded-lg bg-white">
    <table className="w-full min-w-[640px] border-collapse">
      <caption className="sr-only">{caption}</caption>
      <thead className="border-b-2 border-gray-900">
        <tr>
          <th scope="col" className={TH}>Option</th>
          <th scope="col" className={TH}>Details</th>
          <th scope="col" className={TH}>Applies to</th>
          <th scope="col" className={`${TH} text-right`}>Price (USD)</th>
        </tr>
      </thead>
      <tbody>
        {(Object.keys(OPTIONS) as OptionId[]).map((id) => {
          const option = OPTIONS[id];
          const appliesTo = PACKAGES.filter((pkg) => pkg.optionIds.includes(id)).map((pkg) => pkg.name);
          return (
            <tr key={id} className="border-b border-gray-200 last:border-b-0">
              <th scope="row" className={`${TD} text-left font-bold text-gray-900`}>{option.name}</th>
              <td className={`${TD} leading-6`}>{option.detail}</td>
              <td className={`${TD} leading-6`}>{appliesTo.join(", ")}</td>
              <td className={`${TD} text-right font-bold tabular-nums text-gray-900 whitespace-nowrap`}>
                {formatOptionPrice(option)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
