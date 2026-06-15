import type { Metadata } from "next";

import { StaticInfoPage } from "@/components/static-info/StaticInfoPage";
import { staticPages } from "@/lib/staticPages";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: staticPages.privacy.description,
};

export default function PrivacyRoute() {
  return <StaticInfoPage page={staticPages.privacy} />;
}
