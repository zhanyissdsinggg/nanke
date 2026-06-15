import type { Metadata } from "next";

import { StaticInfoPage } from "@/components/static-info/StaticInfoPage";
import { staticPages } from "@/lib/staticPages";

export const metadata: Metadata = {
  title: "Press & Newsroom",
  description: staticPages.press.description,
};

export default function PressRoute() {
  return <StaticInfoPage page={staticPages.press} />;
}
