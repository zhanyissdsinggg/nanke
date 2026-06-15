import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Account",
  description: "Manage saved reports, premium prediction access, and account history.",
};

export default function AccountLayout({ children }: { children: ReactNode }) {
  return children;
}
