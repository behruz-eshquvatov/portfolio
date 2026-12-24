import type { Metadata } from "next";
import { JetBrains_Mono, Phudu, Plus_Jakarta_Sans } from "next/font/google";
import "@/styles/globals.scss";
import { Motion } from "@/components/Motion";
import { FixedProfile } from "@/components/VoxelPortrait/VoxelPortrait";
import { profile } from "@/data/portfolio";
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const display = Phudu({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});
const title = `${profile.name} — Developer Portfolio`;
const publicUrl = process.env.PORTFOLIO_URL ??
  (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : undefined);

export const metadata: Metadata = {
  metadataBase: publicUrl ? new URL(publicUrl) : undefined,
  title,
  description: profile.metadataDescription,
  openGraph: { type: "website", title, description: profile.metadataDescription },
  twitter: { card: "summary_large_image", title, description: profile.metadataDescription },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${mono.variable} ${display.variable}`}>
      <body>
        <Motion>{children}</Motion>
        <FixedProfile />
      </body>
    </html>
  );
}
