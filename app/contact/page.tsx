import type { Metadata } from "next";

import { StaticInfoPage } from "@/components/static-info/StaticInfoPage";
import { staticPages } from "@/lib/staticPages";

export const metadata: Metadata = {
  title: "Contact",
  description: staticPages.contact.description,
};

export default function ContactRoute() {
  return <StaticInfoPage page={staticPages.contact} />;
}
