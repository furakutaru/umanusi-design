import { enMetadata } from "@/lib/enMetadata";
import { ORDER_PAGE } from "@/data/en/copy";

export const metadata = enMetadata({
  title: ORDER_PAGE.metaTitle,
  description: ORDER_PAGE.metaDescription,
  path: "/en/order",
});

export default function EnOrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
