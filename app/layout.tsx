import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "Satyabhan Singh | Vice President, Orent Lighting and Poles",
  description: "Executive portfolio of Satyabhan Singh, Vice President at Orent Lighting and Poles. Business development, sales, marketing and leadership in the lighting industry since 2013.",
  openGraph: { title: "Satyabhan Singh — Vice President", description: "Building Relationships. Creating Opportunities. Leading Growth.", images: ["/images/satyabhan-original.png"] },
};
export const viewport: Viewport = { themeColor: "#08060D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
