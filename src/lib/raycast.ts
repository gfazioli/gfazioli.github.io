/**
 * Raycast affiliate program (joined 2026-11-29): `?via=undolog` on any
 * raycast.com page credits the referral, so the store cards carry it too.
 * The URLs in projects.json stay bare: they key PROJECT_ICONS and come from
 * the profile README, so the parameter is added only where a link is drawn.
 */
export const RAYCAST_AFFILIATE_URL = "https://raycast.com/?via=undolog";

export function withRaycastReferral(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname !== "raycast.com" && u.hostname !== "www.raycast.com") return url;
    u.searchParams.set("via", "undolog");
    return u.toString();
  } catch {
    return url;
  }
}
