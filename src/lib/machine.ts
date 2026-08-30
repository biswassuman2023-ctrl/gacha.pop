import { content } from "@/lib/content";

/**
 * Geometry for the supplied machine artwork, measured against its own pixel
 * space (1632x2176). Shared by the landing page's interactive machine and the
 * preview page so both read from one source of truth - if the asset is ever
 * re-exported, these numbers change in exactly one place.
 */
export const MACHINE_IMG = {
  w: content.machine.width,
  h: content.machine.height,
} as const;

export type Rect = { x: number; y: number; w: number; h: number };

/** Knob, concentric with the blue bezel. Rotating this crop turns the crank. */
export const DIAL: Rect = { x: 702, y: 1292, w: 240, h: 240 };

/** The capsule painted into the tray, used as a crop on the landing page. */
export const CAPSULE: Rect = { x: 1000, y: 1674, w: 182, h: 182 };

/** The tray mouth. Clips anything travelling down the chute. */
export const TRAY: Rect = { x: 940, y: 1576, w: 310, h: 286 };

/**
 * Slightly larger than CAPSULE and centred on it, so a drawn capsule laid
 * here completely covers the painted one underneath (which cannot be removed
 * without repainting the tray's shading). Lets the preview deliver capsules
 * in different colours without touching the artwork.
 */
export const DELIVERED_CAPSULE: Rect = { x: 992, y: 1666, w: 196, h: 196 };

/**
 * The supplied artwork has a capsule painted permanently into the tray. It
 * cannot be erased without editing the file, so anything animated into the
 * tray would read as a second capsule sitting beside it.
 *
 * This is a feathered disc that conceals exactly that painted capsule. It is
 * not a flat rectangle over the tray: earlier rectangular patches failed
 * because their corners spilled into the tray's structured side walls. The
 * fill and radius come from sampling the artwork itself - the back wall
 * immediately around the capsule measures #0a2138 and stays within about
 * +/-15 per channel from r=100 to r=124, so a soft-edged disc of that colour
 * disappears into it. The capsule casts no shadow onto the tray, so nothing
 * is orphaned by hiding it.
 *
 * Rendered inside the tray clip, which ends just above the pink lip, so the
 * feathered edge can never tint the lip below.
 */
export const BAKED_CAPSULE_MASK = {
  cx: 1090.5,
  cy: 1764.5,
  r: 126,
  /** Sampled back-wall navy. */
  fill: "#0a2138",
  /** Percentage of the radius that stays fully opaque before feathering. */
  solidStop: 78,
} as const;

/** Rect + background for the concealing disc, ready to spread onto a div. */
export function bakedCapsuleMask() {
  const { cx, cy, r, fill, solidStop } = BAKED_CAPSULE_MASK;
  return {
    rect: { x: cx - r, y: cy - r, w: r * 2, h: r * 2 } as Rect,
    background: `radial-gradient(circle at 50% 50%, ${fill} 0%, ${fill} ${solidStop}%, rgba(10,33,56,0) 100%)`,
  };
}

/** Position a source rect inside a parent rect, in percentages so it scales. */
export function place(r: Rect, p: Rect = { x: 0, y: 0, ...MACHINE_IMG }) {
  return {
    left: `${((r.x - p.x) / p.w) * 100}%`,
    top: `${((r.y - p.y) / p.h) * 100}%`,
    width: `${(r.w / p.w) * 100}%`,
    height: `${(r.h / p.h) * 100}%`,
  };
}

/** Show exactly source-rect `r` of the artwork, scaled to fill the element. */
export function crop(r: Rect) {
  return {
    backgroundImage: `url(${content.machine.src})`,
    backgroundSize: `${(MACHINE_IMG.w / r.w) * 100}% ${(MACHINE_IMG.h / r.h) * 100}%`,
    backgroundPosition: `${(r.x / (MACHINE_IMG.w - r.w)) * 100}% ${(r.y / (MACHINE_IMG.h - r.h)) * 100}%`,
    backgroundRepeat: "no-repeat" as const,
  };
}
