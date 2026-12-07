import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { beforeAll, describe, expect, it } from "vitest";
import PhotoproofGallery from "../src/PhotoproofGallery.astro";

let container: Awaited<ReturnType<typeof AstroContainer.create>>;
beforeAll(async () => {
  container = await AstroContainer.create();
});
const render = (props: Record<string, unknown>) => container.renderToString(PhotoproofGallery, { props });
const G = "smith-wedding-ab12cd";

describe("<PhotoproofGallery />", () => {
  it("renders a button by default, opening in a new tab safely", async () => {
    const html = await render({ gallery: G });
    expect(html).toContain('class="photoproof-button"');
    expect(html).toContain(`href="https://photoproof.io/g/${G}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("View your gallery");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("(opens in a new tab)");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<iframe");
  });

  it("uses the label, alignment and same-tab option", async () => {
    const html = await render({ gallery: G, label: "See the photos", align: "center", newTab: false });
    expect(html).toContain("See the photos");
    expect(html).toContain("photoproof-align-center");
    expect(html).not.toContain("target=");
    expect(html).not.toContain("opens in a new tab");
  });

  it("renders a text link", async () => {
    const html = await render({ gallery: G, layout: "link", label: "Open it" });
    expect(html).toContain('class="photoproof-link"');
    expect(html).toContain("Open it");
    expect(html).not.toContain("photoproof-button");
  });

  it("renders an accessible, lazy, sandboxed iframe with a fallback link", async () => {
    const html = await render({ gallery: `https://photoproof.io/g/${G}`, layout: "grid", height: 800 });
    expect(html).toContain("<iframe");
    expect(html).toContain(`src="https://photoproof.io/g/${G}"`);
    expect(html).toContain('title="Client gallery on photoproof.io"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("height:800px");
    expect(html).toContain('referrerpolicy="strict-origin-when-cross-origin"');
    expect(html).toMatch(/sandbox="[^"]*allow-same-origin/);
    expect(html).toContain("Open the gallery in a new tab");
    expect(html).not.toContain("<script");
  });

  it("lets you set the frame title and link texts (for other languages)", async () => {
    const html = await render({ gallery: G, layout: "grid", title: "Γκαλερί πελάτη", fallbackLabel: "Άνοιγμα σε νέα καρτέλα", newTabLabel: "(νέα καρτέλα)" });
    expect(html).toContain('title="Γκαλερί πελάτη"');
    expect(html).toContain("Άνοιγμα σε νέα καρτέλα");
    expect(html).not.toContain("(νέα καρτέλα)"); // grid layout has no button or link, only the fallback link whose label already says it
  });

  it("translates the new-tab hint on the button", async () => {
    const html = await render({ gallery: G, newTabLabel: "(νέα καρτέλα)" });
    expect(html).toContain("(νέα καρτέλα)");
    expect(html).not.toContain("(opens in a new tab)");
  });

  it("clamps the embed height", async () => {
    expect(await render({ gallery: G, layout: "grid", height: 5 })).toContain("height:300px");
    expect(await render({ gallery: G, layout: "grid", height: 5000 })).toContain("height:2000px");
  });

  it("supports a custom origin, and passes class and data attributes to the wrapper", async () => {
    const html = await render({ gallery: G, origin: "https://galleries.example.com", class: "my-gallery", "data-test": "x" });
    expect(html).toContain(`href="https://galleries.example.com/g/${G}"`);
    expect(html).toContain("my-gallery");
    expect(html).toContain('data-test="x"');
  });

  it("renders nothing (no link, no frame) for an invalid gallery", async () => {
    const html = await render({ gallery: "https://evil.example/g/aaaa", layout: "grid" });
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("evil.example");
  });

  it("throws in strict mode for an invalid gallery", async () => {
    await expect(render({ gallery: "nope nope", strict: true })).rejects.toThrow(/not a photoproof\.io gallery/);
  });
});
