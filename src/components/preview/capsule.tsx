/**
 * A gacha capsule, drawn to match how the supplied artwork builds its own:
 * coloured dome on top, a darker seam band across the middle, cream base, one
 * soft highlight, and a dark outline. It is a UI object in the machine's
 * visual language - the artwork itself is never touched.
 */

export type CapsuleColor = "pink" | "green" | "blue" | "yellow";

/** Dome / seam pairs. Kept local: these are illustration colours for a
 *  physical object, not UI accents, so they stay out of the theme tokens. */
const SHELL: Record<CapsuleColor, { dome: string; seam: string }> = {
  pink: { dome: "#f25b87", seam: "#c23c66" },
  green: { dome: "#3f9e74", seam: "#2d7355" },
  blue: { dome: "#2f72c9", seam: "#22539a" },
  yellow: { dome: "#f0b23c", seam: "#c88a22" },
};

/** The four available capsule colours. */
export const CAPSULE_COLORS: CapsuleColor[] = [
  "pink",
  "green",
  "blue",
  "yellow",
];

/**
 * Picks a colour at random, independently every time. Repeats across
 * consecutive pulls are expected, not a bug - this is not an index that
 * advances, it is a fresh coin flip each call.
 */
export function pickCapsuleColor(): CapsuleColor {
  return CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)];
}

export function Capsule({
  color = "pink",
  className,
  title,
}: {
  color?: CapsuleColor;
  className?: string;
  title?: string;
}) {
  const { dome, seam } = SHELL[color];
  const clipId = `capsule-clip-${color}`;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="46" />
        </clipPath>
      </defs>

      {/* cream base */}
      <circle cx="50" cy="50" r="46" fill="#f7efdf" />

      <g clipPath={`url(#${clipId})`}>
        {/* coloured dome */}
        <rect x="0" y="0" width="100" height="52" fill={dome} />
        {/* seam where the two halves meet */}
        <rect x="0" y="46" width="100" height="9" fill={seam} />
        {/* soft highlight, matching the one painted on the artwork's capsule */}
        <ellipse cx="35" cy="26" rx="12" ry="8" fill="#ffffff" opacity="0.42" />
      </g>

      <circle
        cx="50"
        cy="50"
        r="46"
        fill="none"
        stroke="#182131"
        strokeWidth="3.5"
      />
    </svg>
  );
}
