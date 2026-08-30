import type { Metadata } from "next";
import { DM_Sans, M_PLUS_Rounded_1c } from "next/font/google";
import { content } from "@/lib/content";
import "./globals.css";

// M PLUS Rounded 1c is split into ~120 unicode-range files per weight, so
// preloading is disabled: the browser fetches only the ranges it actually
// renders instead of the page shipping hundreds of <link rel="preload"> tags.
const rounded = M_PLUS_Rounded_1c({
  variable: "--font-rounded",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
  preload: false,
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${content.brand} — ${content.supportingLine}`,
  description: content.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${rounded.variable} ${dmSans.variable} bg-surface scheme-light antialiased`}
    >
      <head>
        {/* Without JS the entrance never runs, so the content must not stay hidden. */}
        <noscript>
          <style>{`[data-reveal-root],[data-reveal]{opacity:1 !important}`}</style>
        </noscript>
      </head>
      <body className="bg-surface text-ink font-body">{children}</body>
    </html>
  );
}
