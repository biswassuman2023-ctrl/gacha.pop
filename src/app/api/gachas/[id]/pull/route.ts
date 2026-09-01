import { pullMessage } from "@/lib/gacha-store";
import { isValidGachaId } from "@/lib/ids";

/**
 * One turn of the machine.
 *
 * This exists so the recipient's browser is never handed the whole gacha.
 * The message is chosen on the server and exactly one comes back, which
 * means the messages someone has not pulled yet are not sitting in a network
 * response waiting to be read.
 *
 * POST rather than GET because it is not cacheable and not idempotent in the
 * way that matters here: two identical requests are meant to be able to
 * return different messages.
 */
export async function POST(
  _request: Request,
  { params }: RouteContext<"/api/gachas/[id]/pull">,
) {
  const { id } = await params;

  // Rejected before the store is touched, so a junk URL costs nothing.
  if (!isValidGachaId(id)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const message = await pullMessage(id);
    if (!message) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    return Response.json(message);
  } catch (error) {
    console.error("Failed to pull message:", error);
    return Response.json({ error: "Could not pull" }, { status: 500 });
  }
}
