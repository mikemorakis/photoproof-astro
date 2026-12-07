export { default as PhotoproofGallery } from "./src/PhotoproofGallery.astro";
export {
  DEFAULT_ORIGIN,
  MIN_HEIGHT,
  MAX_HEIGHT,
  DEFAULT_HEIGHT,
  galleryUrl,
  parseGallery,
  resolveOrigin,
  normalizeGalleryProps,
} from "./src/lib.ts";
export type { GalleryLayout, GalleryAlign, GalleryOptions, NormalizedGalleryProps } from "./src/lib.ts";
export type { PhotoproofGalleryProps } from "./src/PhotoproofGallery.astro";
