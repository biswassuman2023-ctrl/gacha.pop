import type { Metadata } from "next";
import { GachaShare } from "@/components/share/gacha-share";
import { content, shareContent } from "@/lib/content";

export const metadata: Metadata = {
  title: `${shareContent.eyebrow} — ${content.brand}`,
  description: shareContent.body,
};

export default function SharePage() {
  // Same draft gacha as /preview, read client-side (see @/lib/gacha-draft).
  return <GachaShare />;
}
