import type { Metadata } from "next";

import { StaticInfoPage } from "@/components/static-info/StaticInfoPage";
import { staticPages } from "@/lib/staticPages";

export const metadata: Metadata = {
  title: "Blog",
  description: staticPages.blog.description,
};

export default function BlogRoute() {
  return <StaticInfoPage page={staticPages.blog} />;
}
