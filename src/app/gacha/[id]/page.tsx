import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGachaSummary } from "@/lib/gacha-store";
import { isValidGachaId } from "@/lib/ids";
import { GachaMissing } from "@/components/gacha/gacha-missing";
import { RecipientGacha } from "@/components/gacha/recipient-gacha";
import { content, recipientContent } from "@/lib/content";

/**
 * Deliberately generic, and deliberately not the creator's title.
 *
 * This link gets pasted into chat apps whose servers fetch and cache the
 * preview card. Putting the real title in it would both leak the creator's
 * words to those services and spoil the surprise in the message thread
 * before the recipient has opened anything.
 */
export const metadata: Metadata = {
  title: content.brand,
  description: recipientContent.context,
};

// The gacha is looked up per request: a link shared today must reflect what
// is in the database when it is opened, not what was there at build time.
export const dynamic = "force-dynamic";

// Deliberately no loading.tsx alongside this page. It would open a Suspense
// boundary, and the 200 shell then streams before notFound() can run, so a
// dead link would answer 200 - verified. It also buys nothing here: a
// recipient always arrives by hard navigation from a link in someone's
// messages, where the browser shows its own progress until the first byte,
// so the shell would only add a flash before swapping to the machine.

export default async function RecipientGachaPage({
  params,
}: PageProps<"/gacha/[id]">) {
  const { id } = await params;

  // Shape-checked first, so a junk URL never reaches the store.
  if (!isValidGachaId(id)) notFound();

  let gacha;
  try {
    gacha = await getGachaSummary(id);
  } catch (error) {
    // The recipient cannot act on a database error and should never be shown
    // one, so it is logged and they get the same missing state as a bad link.
    console.error("Failed to load gacha:", error);
    // Rendered rather than thrown: an outage is not a 404, so this does not
    // claim the gacha does not exist.
    return <GachaMissing />;
  }

  if (!gacha) notFound();

  return <RecipientGacha gacha={gacha} />;
}
