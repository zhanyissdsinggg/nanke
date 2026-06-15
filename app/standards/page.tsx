import type { Metadata } from "next";

import { StaticInfoPage } from "@/components/static-info/StaticInfoPage";
import { staticPages } from "@/lib/staticPages";

export const metadata: Metadata = {
  title: "Data & Model Standards",
  description: staticPages.standards.description,
};

export default function StandardsRoute() {
  return <StaticInfoPage page={staticPages.standards} />;
}
