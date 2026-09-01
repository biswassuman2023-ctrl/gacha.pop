/**
 * Share ids appear in a URL a real person receives and sometimes reads aloud
 * or retypes, so this is not a UUID: it is short, lowercase, and drops the
 * characters that get confused by eye (0/o, 1/l/i) or mangled by
 * autocorrect. 10 characters of a 32-symbol alphabet is ~50 bits, which is
 * what actually protects a gacha - there is no auth on the recipient route,
 * so the id being unguessable IS the access control. Do not shorten it.
 */
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
const ID_LENGTH = 10;

export function createGachaId(): string {
  const bytes = new Uint8Array(ID_LENGTH);
  crypto.getRandomValues(bytes);
  let id = "";
  for (const byte of bytes) {
    // ALPHABET.length (31) does not divide 256, so the top of the byte range
    // is very slightly favoured. At this alphabet size the bias is under 1%
    // per character and does not meaningfully reduce the search space.
    id += ALPHABET[byte % ALPHABET.length];
  }
  return id;
}

/** Cheap shape check before touching the database with a URL segment. */
export function isValidGachaId(value: string): boolean {
  if (value.length !== ID_LENGTH) return false;
  for (const char of value) {
    if (!ALPHABET.includes(char)) return false;
  }
  return true;
}
