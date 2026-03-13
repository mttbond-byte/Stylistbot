import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hivemind — Crypto Marketing Intelligence",
  description:
    "AI-powered marketing intelligence for crypto. Powered by Myosin DAO expertise and Firecrawl data.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
