# photoproof-astro

Show a [photoproof.io](https://photoproof.io/astro) client gallery on your Astro site: a "View your gallery" button, a text link, or the gallery embedded on the page.

- **No client-side JavaScript.** Plain HTML and a few lines of CSS, rendered at build time or on the server.
- **Static and SSR.** No state, nothing read from the browser. Works with every Astro adapter.
- **Accessible.** A named frame, a keyboard-friendly fallback link, visible focus, a 44 px target, a hidden "opens in a new tab" hint, reduced-motion and forced-colors support.
- **Typed.** Props are typed in TypeScript (`PhotoproofGalleryProps`).
- **Same options as the photoproof.io WordPress plugin** ("Proovora Client Galleries for photoproof.io"), with the same limits and the same checks on the gallery value.

photoproof.io is a photo proofing service. This package does not create galleries or upload photos: it shows galleries you already have on photoproof.io.

## Install

```sh
npm install photoproof-astro
```

Needs Astro 4.9 or newer, up through Astro 7. There is no integration to add to `astro.config`.

## Use

```astro
---
import { PhotoproofGallery } from "photoproof-astro";
---

<!-- Button (default) -->
<PhotoproofGallery gallery="smith-wedding-ab12cd" />

<!-- Text link -->
<PhotoproofGallery gallery="smith-wedding-ab12cd" layout="link" label="See the photos" />

<!-- Embedded gallery -->
<PhotoproofGallery gallery="https://photoproof.io/g/smith-wedding-ab12cd" layout="grid" height={800} />
```

`gallery` can be the gallery code (the last part of the client link), a `/g/code` path or the full link. You can also import by path:
`import PhotoproofGallery from "photoproof-astro/PhotoproofGallery.astro"`.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `gallery` | `string` (required) | | Gallery code, `/g/code` path or full link. |
| `layout` | `"button" \| "link" \| "grid"` | `"button"` | Button, text link, or the gallery embedded in an iframe. |
| `label` | `string` | `"View your gallery"` | Button or link text, up to 80 characters. |
| `height` | `number` (300 to 2000) | `720` | Height in pixels of the embed (`layout="grid"`). |
| `align` | `"left" \| "center" \| "right"` | `"left"` | Alignment of the button or link. |
| `newTab` | `boolean` | `true` | Open the gallery in a new tab (button and link). |
| `title` | `string` | `"Client gallery on photoproof.io"` | Accessible name of the embedded frame. |
| `fallbackLabel` | `string` | `"Open the gallery in a new tab"` | Text of the link under the embed. |
| `newTabLabel` | `string` | `"(opens in a new tab)"` | Hidden hint for screen readers on links that open a new tab. |
| `origin` | `string` | `https://photoproof.io` | Studio custom gallery domain or a preview deployment. https only (http on localhost). |
| `strict` | `boolean` | `false` | Throw when `gallery` is not a valid gallery. Otherwise nothing is rendered (and a note shows in `astro dev`). |

Other attributes (`class`, `id`, `data-*`) go on the wrapper element. Translate `title`, `fallbackLabel`, `newTabLabel` and `label` on non-English sites.

### Custom gallery domain

```astro
<PhotoproofGallery gallery="smith-wedding-ab12cd" origin="https://galleries.example.com" />
```

or once for the whole site, in `.env`:

```sh
PUBLIC_PHOTOPROOF_ORIGIN=https://galleries.example.com
```

### Gallery code from the URL (SSR)

```astro
---
// src/pages/clients/[code].astro, with output: "server" or prerender = false
import { PhotoproofGallery } from "photoproof-astro";
const { code } = Astro.params;
---

<PhotoproofGallery gallery={code ?? ""} layout="grid" strict />
```

## Styling

The component inherits your fonts and uses class names that start with `photoproof-`. Set these CSS variables to change the look:

```css
:root {
  --photoproof-bg: #0b0b0f;     /* button background */
  --photoproof-fg: #fff;        /* button text */
  --photoproof-accent: #7dfa48; /* arrow and link underline */
  --photoproof-focus: #0b0b0f;  /* keyboard focus ring */
  --photoproof-radius: 8px;
}
```

## Helpers

`photoproof-astro` also exports the functions the component uses, for your own code: `parseGallery(input, origin?)`, `galleryUrl(slug, origin?)`, `resolveOrigin(origin?)` and `normalizeGalleryProps(props)`.

## The embedded gallery

`layout="grid"` loads the gallery page in an iframe. photoproof.io allows this for gallery pages only (`frame-ancestors https:` for browser iframe navigations, with partitioned cookies so a client's picks are saved inside the frame). The frame is lazy-loaded and sandboxed, and a "Open the gallery in a new tab" link sits under it for visitors whose browser blocks third-party frames. The button layout never needs framing.

## Security and privacy

- Nothing is sent and nothing is stored by this package. Visitors only contact photoproof.io when they open the gallery or the frame loads.
- The `gallery` value is validated before use. Links to other hosts are ignored, so a value that comes from a URL or a CMS cannot point the button or frame elsewhere. Only https origins are accepted (http only on localhost).
- Links that open a new tab use `rel="noopener noreferrer"`.

## Development

```sh
npm install
npm test            # vitest: helpers + component rendering (Astro container API)
npm run typecheck   # astro sync && astro-check
cd example && ...   # see example/README.md
```

The component is built and tested on Astro 4, 5, 6, and 7. CI runs the test suite and typecheck with Astro 4.9.2, 4.16.19, 5.18.2, 6.4.8, and 7.4.14. Component tests render through the Container API, which accepts `props` starting in Astro 4.9.2. A production build of the published package also renders on Astro 4.9.0. Typecheck runs `astro sync && astro-check` so the same command works on those Astro releases.

## License

MIT. See [LICENSE](LICENSE). The photoproof.io WordPress plugin is licensed separately, under GPL v2 or later.

[photoproof.io](https://photoproof.io) is made by Michail Morakis. Questions: support@photoproof.io.
