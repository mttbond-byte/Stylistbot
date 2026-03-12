import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StylistBot - AI Personal Styling Platform",
  description:
    "Discover your style, build your capsule wardrobe, and get daily AI-powered outfit recommendations tailored to your life.",
  keywords: [
    "personal stylist",
    "AI fashion",
    "outfit recommendations",
    "capsule wardrobe",
    "style profile",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
