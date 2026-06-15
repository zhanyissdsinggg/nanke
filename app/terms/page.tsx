import type { Metadata } from "next";

import { StaticInfoPage } from "@/components/static-info/StaticInfoPage";
import { staticPages } from "@/lib/staticPages";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: staticPages.terms.description,
};

export default function TermsRoute() {
  return <StaticInfoPage page={staticPages.terms} />;
}
