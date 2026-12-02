import { enMetadata } from "@/lib/enMetadata";
import { CONTACT_PAGE } from "@/data/en/copy";

export const metadata = enMetadata({
  title: CONTACT_PAGE.metaTitle,
  description: CONTACT_PAGE.metaDescription,
  path: "/en/contact",
});

export default function EnContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
