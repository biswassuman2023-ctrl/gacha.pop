import type { Metadata } from "next";
import { CreatorForm } from "@/components/create/creator-form";
import { content, createPageContent } from "@/lib/content";

export const metadata: Metadata = {
  title: `${createPageContent.heading} — ${content.brand}`,
  description: createPageContent.subheading,
};

export default function CreatePage() {
  return <CreatorForm />;
}
