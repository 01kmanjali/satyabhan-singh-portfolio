import type { Metadata, Viewport } from "next";
import { Syne, Inter } from "next/font/google";
import "./globals.css";

const display = Syne({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Satyabhan Singh | Vice President, Orent Lighting and Poles",
  description:
    "Portfolio of Satyabhan Singh, Vice President at Orent Lighting and Poles. Decorative poles, outdoor and architectural lighting.",
  openGraph: {
    title: "Satyabhan Singh | Vice President",
    description: "Decorative poles, outdoor and architectural lighting.",
    images: ["/images/satyabhan-original.png"],
  },
};

export const viewport: Viewport = { themeColor: "#07040c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
