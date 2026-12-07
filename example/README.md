# @photoproof/astro example

A small Astro site that uses `<PhotoproofGallery />` in all three layouts, plus an on-demand (SSR) route at `/clients/[code]`.

```sh
cd .. && npm pack          # builds ../photoproof-astro-0.1.0.tgz, the same files npm would publish
cd example && npm install
npm run build              # static pages + server entry
npm start                  # node dist/server/entry.mjs on http://localhost:4321
```

`.env` points the demo at a public test gallery on a photoproof.io preview deployment. For your own site, delete
`PUBLIC_PHOTOPROOF_ORIGIN` and use one of your gallery codes.
