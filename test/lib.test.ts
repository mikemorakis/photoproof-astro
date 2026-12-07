import { describe, expect, it } from "vitest";
import { DEFAULT_ORIGIN, galleryUrl, normalizeGalleryProps, parseGallery, resolveOrigin } from "../src/lib.ts";

describe("parseGallery (same rules as the WordPress plugin)", () => {
  it("accepts a bare code and lowercases it", () => {
    expect(parseGallery("smith-wedding-ab12cd")).toBe("smith-wedding-ab12cd");
    expect(parseGallery("  Smith-Wedding-AB12CD ")).toBe("smith-wedding-ab12cd");
  });
  it("accepts full links, with or without scheme, www, /password and a trailing slash", () => {
    for (const v of [
      "https://photoproof.io/g/smith-wedding-ab12cd",
      "http://photoproof.io/g/smith-wedding-ab12cd/",
      "photoproof.io/g/smith-wedding-ab12cd",
      "https://www.photoproof.io/g/smith-wedding-ab12cd/password",
      "https://photoproof.io/g/smith-wedding-ab12cd?utm=x#top",
      "/g/smith-wedding-ab12cd",
    ]) {
      expect(parseGallery(v)).toBe("smith-wedding-ab12cd");
    }
  });
  it("rejects other hosts, other paths, scripts and junk", () => {
    for (const v of [
      "https://evil.example/g/smith-wedding-ab12cd",
      "https://photoproof.io.evil.example/g/smith-wedding-ab12cd",
      "https://photoproof.io@evil.example/g/smith-wedding-ab12cd",
      "javascript:alert(1)",
      "//evil.example/g/smith-wedding-ab12cd",
      "https://photoproof.io/dashboard",
      "https://photoproof.io/g/x",
      "-leading-dash",
      "a",
      "has space",
      "../etc/passwd",
      "x".repeat(301),
      "",
      "   ",
    ]) {
      expect(parseGallery(v)).toBe("");
    }
    expect(parseGallery(undefined)).toBe("");
    expect(parseGallery(42)).toBe("");
    expect(parseGallery(null)).toBe("");
  });
  it("accepts a custom origin only when it is passed in", () => {
    const link = "https://galleries.example.com/g/smith-wedding-ab12cd";
    expect(parseGallery(link)).toBe("");
    expect(parseGallery(link, "https://galleries.example.com")).toBe("smith-wedding-ab12cd");
    expect(parseGallery("https://photoproof.io/g/smith-wedding-ab12cd", "https://galleries.example.com")).toBe("smith-wedding-ab12cd");
  });
});

describe("resolveOrigin", () => {
  it("defaults to photoproof.io", () => {
    expect(resolveOrigin()).toBe(DEFAULT_ORIGIN);
    expect(resolveOrigin("")).toBe(DEFAULT_ORIGIN);
    expect(resolveOrigin(null)).toBe(DEFAULT_ORIGIN);
  });
  it("accepts https and http on localhost, drops paths", () => {
    expect(resolveOrigin("https://Galleries.Example.com/some/path")).toBe("https://galleries.example.com");
    expect(resolveOrigin("https://abc123.photoproof.pages.dev")).toBe("https://abc123.photoproof.pages.dev");
    expect(resolveOrigin("http://localhost:4321/x")).toBe("http://localhost:4321");
  });
  it("refuses plain http elsewhere, credentials and junk", () => {
    expect(resolveOrigin("http://example.com")).toBe(DEFAULT_ORIGIN);
    expect(resolveOrigin("https://user:pw@example.com")).toBe(DEFAULT_ORIGIN);
    expect(resolveOrigin("javascript:alert(1)")).toBe(DEFAULT_ORIGIN);
    expect(resolveOrigin("not a url")).toBe(DEFAULT_ORIGIN);
  });
});

describe("galleryUrl", () => {
  it("builds the client URL", () => {
    expect(galleryUrl("smith-wedding-ab12cd")).toBe("https://photoproof.io/g/smith-wedding-ab12cd");
    expect(galleryUrl("smith-wedding-ab12cd", "https://galleries.example.com")).toBe("https://galleries.example.com/g/smith-wedding-ab12cd");
  });
});

describe("normalizeGalleryProps", () => {
  it("applies the plugin defaults", () => {
    const p = normalizeGalleryProps({ gallery: "smith-wedding-ab12cd" });
    expect(p).toMatchObject({ slug: "smith-wedding-ab12cd", layout: "button", align: "left", height: 720, newTab: true, label: "" });
  });
  it("clamps height to 300..2000 and handles strings", () => {
    expect(normalizeGalleryProps({ gallery: "aa", height: 10 }).height).toBe(300);
    expect(normalizeGalleryProps({ gallery: "aa", height: 99999 }).height).toBe(2000);
    expect(normalizeGalleryProps({ gallery: "aa", height: "800" }).height).toBe(800);
    expect(normalizeGalleryProps({ gallery: "aa", height: "abc" }).height).toBe(720);
  });
  it("falls back for unknown layout and align, and trims the label to 80 characters", () => {
    const p = normalizeGalleryProps({ gallery: "aa", layout: "carousel", align: "justify", label: "x".repeat(200) });
    expect(p.layout).toBe("button");
    expect(p.align).toBe("left");
    expect(p.label).toHaveLength(80);
  });
  it("is invalid (empty slug and url) for a bad gallery", () => {
    const p = normalizeGalleryProps({ gallery: "https://evil.example/g/aaaa" });
    expect(p.slug).toBe("");
    expect(p.url).toBe("");
  });
});
