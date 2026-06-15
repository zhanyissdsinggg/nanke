import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Matches",
  description: "Review World Cup fixtures, match previews, venues, and watch scores.",
};

export default function MatchesLayout({ children }: { children: ReactNode }) {
  return children;
}
