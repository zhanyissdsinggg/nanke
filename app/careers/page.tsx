import type { Metadata } from "next";

import { StaticInfoPage } from "@/components/static-info/StaticInfoPage";
import { staticPages } from "@/lib/staticPages";

export const metadata: Metadata = {
  title: "Careers",
  description: staticPages.careers.description,
};

export default function CareersRoute() {
  return <StaticInfoPage page={staticPages.careers} />;
}
