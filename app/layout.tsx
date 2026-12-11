import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "Orent Lighting and Poles | Satyabhan Singh, Vice President",
  description: "Decorative poles, street lighting, architectural and outdoor lighting. Meet Satyabhan Singh, Vice President at Orent Lighting and Poles.",
  openGraph: { title: "Orent Lighting and Poles", description: "Decorative poles, street, architectural and outdoor lighting.", images: ["/images/renders/scene-boulevard.jpg"] },
};
export const viewport: Viewport = { themeColor: "#08060D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
