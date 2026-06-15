import type { Metadata } from "next";

import { StaticInfoPage } from "@/components/static-info/StaticInfoPage";
import { staticPages } from "@/lib/staticPages";

export const metadata: Metadata = {
  title: "Help Center",
  description: staticPages.help.description,
};

export default function HelpRoute() {
  return <StaticInfoPage page={staticPages.help} />;
}
