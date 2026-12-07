/**
 * Pure helpers shared by the component and its tests. No Astro, no DOM, no runtime dependencies.
 * They mirror the photoproof.io WordPress plugin (Photoproof_API::parse_gallery / Photoproof_Render::sanitize_atts),
 * so a gallery value that works in the plugin works here, and the other way around.
 */

export type GalleryLayout = "button" | "link" | "grid";
export type GalleryAlign = "left" | "center" | "right";

export const DEFAULT_ORIGIN = "https://photoproof.io";
export const LAYOUTS: readonly GalleryLayout[] = ["button", "link", "grid"];
export const ALIGNMENTS: readonly GalleryAlign[] = ["left", "center", "right"];
export const MIN_HEIGHT = 300;
export const MAX_HEIGHT = 2000;
export const DEFAULT_HEIGHT = 720;
export const MAX_LABEL_LENGTH = 80;

/** A gallery code (the slug in the client link): 2 to 120 characters, a-z, 0-9 and "-", not starting with "-". */
const SLUG = "[a-z0-9][a-z0-9-]{1,119}";
const SLUG_ONLY = new RegExp(`^${SLUG}$`, "i");
const GALLERY_PATH = new RegExp(`^/g/(${SLUG})(?:/password)?/?$`, "i");

/**
 * The photoproof.io origin to use. Anything that is not https (or http on localhost) falls back to photoproof.io,
 * so a bad value can never point the embed at an unexpected scheme.
 */
export function resolveOrigin(input?: string | null): string {
  const raw = typeof input === "string" ? input.trim() : "";
  if (!raw) return DEFAULT_ORIGIN;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return DEFAULT_ORIGIN;
  }
  const host = url.hostname.toLowerCase();
  const local = url.protocol === "http:" && (host === "localhost" || host === "127.0.0.1");
  if (!host || !(url.protocol === "https:" || local) || url.username || url.password) return DEFAULT_ORIGIN;
  return `${url.protocol}//${url.host.toLowerCase()}`;
}

function allowedHosts(origin: string): string[] {
  const hosts = new Set(["photoproof.io", "www.photoproof.io"]);
  try {
    hosts.add(new URL(origin).host.toLowerCase());
  } catch {
    /* origin is always valid after resolveOrigin */
  }
  return [...hosts];
}

/**
 * Turn a gallery link, a /g/slug path or a bare code into a validated, lowercase slug.
 * Returns "" when the value is not a gallery on photoproof.io (or on the custom origin you pass).
 */
export function parseGallery(input: unknown, origin?: string | null): string {
  if (typeof input !== "string") return "";
  const value = input.trim();
  if (!value || value.length > 300) return "";
  if (SLUG_ONLY.test(value)) return value.toLowerCase();

  let path: string;
  if (value.startsWith("/")) {
    if (value.startsWith("//")) return "";
    path = value.split(/[?#]/)[0] ?? "";
  } else {
    let url: URL;
    try {
      url = new URL(value.includes("://") ? value : `https://${value}`);
    } catch {
      return "";
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    const allowed = allowedHosts(resolveOrigin(origin));
    if (!allowed.includes(url.host.toLowerCase()) && !allowed.includes(url.hostname.toLowerCase())) return "";
    path = url.pathname;
  }
  const m = GALLERY_PATH.exec(path);
  return m ? (m[1] as string).toLowerCase() : "";
}

/** The client-facing URL of a validated slug. */
export function galleryUrl(slug: string, origin?: string | null): string {
  return `${resolveOrigin(origin)}/g/${encodeURIComponent(slug)}`;
}

export interface GalleryOptions {
  /** Gallery code, /g/code path or full gallery link. */
  gallery: string;
  layout?: string | undefined;
  label?: string | undefined;
  height?: number | string | undefined;
  align?: string | undefined;
  newTab?: boolean | undefined;
  origin?: string | undefined;
}

export interface NormalizedGalleryProps {
  slug: string;
  url: string;
  origin: string;
  layout: GalleryLayout;
  label: string;
  height: number;
  align: GalleryAlign;
  newTab: boolean;
}

/** Clean up props the same way the WordPress plugin cleans shortcode attributes. */
export function normalizeGalleryProps(opts: GalleryOptions): NormalizedGalleryProps {
  const origin = resolveOrigin(opts.origin);
  const slug = parseGallery(opts.gallery, origin);
  const layout = LAYOUTS.includes(opts.layout as GalleryLayout) ? (opts.layout as GalleryLayout) : "button";
  const align = ALIGNMENTS.includes(opts.align as GalleryAlign) ? (opts.align as GalleryAlign) : "left";
  const parsedHeight = Number.parseInt(String(opts.height ?? DEFAULT_HEIGHT), 10);
  const height = Number.isFinite(parsedHeight) ? Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, parsedHeight)) : DEFAULT_HEIGHT;
  const label = typeof opts.label === "string" ? [...opts.label.trim()].slice(0, MAX_LABEL_LENGTH).join("") : "";
  return {
    slug,
    url: slug ? galleryUrl(slug, origin) : "",
    origin,
    layout,
    label,
    height,
    align,
    newTab: opts.newTab !== false,
  };
}
