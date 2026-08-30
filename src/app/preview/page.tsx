import type { Metadata } from "next";
import { GachaPreview } from "@/components/preview/gacha-preview";
import { content, previewContent } from "@/lib/content";
import { getGacha } from "@/lib/gacha";

export const metadata: Metadata = {
  title: `${previewContent.eyebrow} — ${content.brand}`,
  description: content.description,
};

export default async function PreviewPage() {
  // Single read point. Swapping this for a Supabase query later needs no
  // change to the components below.
  const gacha = await getGacha();
  return <GachaPreview gacha={gacha} />;
}
