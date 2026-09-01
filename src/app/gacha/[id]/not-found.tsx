import { GachaMissing } from "@/components/gacha/gacha-missing";

/**
 * Renders the designed missing state while letting Next send a real 404.
 * The page could return this component directly, but then a broken link
 * would answer 200 and look fine to anything that reads status codes.
 */
export default function NotFound() {
  return <GachaMissing />;
}
