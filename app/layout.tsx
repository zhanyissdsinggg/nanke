import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { ToastHost } from "@/components/ToastHost";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "AI World Cup Predictions & Match Intelligence",
    template: "%s | World Cup Match Intelligence",
  },
  description: "AI-powered World Cup predictions, live insights, and premium match analysis.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        {children}
        <ToastHost />
      </body>
    </html>
  );
}
