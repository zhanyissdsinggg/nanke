import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete checkout to unlock premium World Cup prediction reports and saved access.",
};

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return children;
}
