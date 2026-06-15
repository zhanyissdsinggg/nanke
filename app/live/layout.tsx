import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Live Center",
  description: "Track live World Cup matches, momentum, events, and match intelligence.",
};

export default function LiveLayout({ children }: { children: ReactNode }) {
  return children;
}
