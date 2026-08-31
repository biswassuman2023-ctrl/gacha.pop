import type { Metadata } from "next";
import { GachaPreview } from "@/components/preview/gacha-preview";
import { content, previewContent } from "@/lib/content";

export const metadata: Metadata = {
  title: `${previewContent.eyebrow} — ${content.brand}`,
  description: content.description,
};

export default function PreviewPage() {
  // The gacha being previewed lives in client-side storage (see
  // @/lib/gacha-draft), written by /create just before navigating here, so
  // it is read inside GachaPreview rather than fetched on the server.
  return <GachaPreview />;
}
