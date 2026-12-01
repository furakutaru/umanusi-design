'use client';
import React from "react";
import Link from "next/link";
import { sendEvent } from "@/lib/analytics";
import { ORDER_PATH, PAYPAL_LINKS, orderHref, type EnquiryId, type PackageId } from "@/data/en/catalog";

interface OrderCtaProps {
  location: string;
  packageId?: PackageId | EnquiryId;
  variant?: "primary" | "inline" | "footer" | "outline";
  label?: string;
  className?: string;
}

// 既存の ConsultCTA と同じ pill ボタンのクラス。
const VARIANT_CLASSES: Record<NonNullable<OrderCtaProps["variant"]>, string> = {
  primary:
    "inline-block px-8 py-4 rounded-full bg-red-600 text-white text-lg md:text-xl font-bold shadow-md transition-all duration-200 ease-out hover:bg-red-700 hover:scale-105 w-full sm:w-auto min-w-[280px] text-center",
  inline:
    "inline-block px-6 py-3 rounded-full bg-red-600 text-white text-base font-bold shadow-md transition-all duration-200 ease-out hover:bg-red-700 hover:scale-105 text-center",
  footer:
    "inline-block px-8 py-4 rounded-full bg-white text-red-600 text-lg font-bold shadow-md transition-all duration-200 ease-out hover:bg-gray-100 hover:scale-105 w-full sm:w-[340px] text-center",
  outline:
    "inline-block px-8 py-4 rounded-full bg-white text-red-600 text-lg font-bold shadow-md border border-red-600 border-solid transition-all duration-200 ease-out hover:bg-red-600 hover:text-white hover:scale-105 text-center",
};

function isPackageId(id: string): id is PackageId {
  return id in PAYPAL_LINKS;
}

// PayPal リンクが設定されているパッケージは PayPal へ、未設定なら注文フォームへ。
export const OrderCta = ({ location, packageId, variant = "primary", label, className = "" }: OrderCtaProps) => {
  const paypalUrl = packageId && isPackageId(packageId) ? PAYPAL_LINKS[packageId] : "";
  const classes = `${VARIANT_CLASSES[variant]} ${className}`;

  const handleClick = () => {
    sendEvent("contact_form_click", { location });
    sendEvent("cta_click", { location, package: packageId, destination: paypalUrl ? "paypal" : "order_form" });
  };

  if (paypalUrl) {
    return (
      <a href={paypalUrl} onClick={handleClick} className={classes} rel="noopener noreferrer">
        {label ?? "Pay with PayPal"}
      </a>
    );
  }

  return (
    <Link href={packageId ? orderHref(packageId) : ORDER_PATH} onClick={handleClick} className={classes}>
      {label ?? "Start your order"}
    </Link>
  );
};

export default OrderCta;
