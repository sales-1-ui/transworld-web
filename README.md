# Transworld Imports: new website (prototype)

Next.js 16 + Tailwind 4. Three layouts on one shared design (Classic, Showcase
and App), using the same categories, products and photos as the current
transworldimports.com.

It builds to plain files (HTML, CSS, JS, JSON and photos), so it runs on any
static host. GitHub Pages publishes it automatically on every push to `main`
(see `.github/workflows/deploy.yml`).

## Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000 and pick a layout: `/classic`, `/showcase` or `/app`.
The dark bar at the top of every page flips between layouts on the same page.

## Publish on GitHub Pages

1. Push this repo to GitHub (public repo for the free plan).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` builds and publishes to `https://<owner>.github.io/<repo>/`.

To build the same thing locally: `NEXT_PUBLIC_BASE_PATH=/transworld-web npm run build`
writes the site to `out/`.

## Where things are

| Path | What it is |
|---|---|
| `data/catalog.json` | Snapshot of the current site: 344 categories, 5,932 products. Stand-in until the Blue Link sync exists. |
| `data/photos.json`, `public/products/` | Copies of the product photos (WebP, max 800 px). `python3 -I scripts/download-photos.py` fetches any that are missing. |
| `lib/catalog.ts` | The only code that reads catalog data. Swap its internals for Supabase later; pages don't change. |
| `lib/site.ts` | Phone, address, brands, layout names. **Add the sales email here** once the client gives it. |
| `components/ui.tsx` | The shared design: colours, type, cards, buttons, search. Change the look here. |
| `components/variants/` | The three layouts. `<layout>.tsx` has the server-built pages; `<layout>-views.tsx` has the product and search views, which also run in the browser. |
| `components/CatalogClient.tsx` | Product and search pages. A static host has no server, so these read `/data/catalog.json` (built from `lib/catalog.ts`) in the browser. |
| `app/[v]/...` | Routes: home, `c/[...slug]` (every category is built ahead of time), `product/?p=<slug>`, `search/?q=`, `company`. |

## Known gaps before launch

- **Product data** is a snapshot. New or changed products only appear after a
  re-crawl or, later, the Blue Link sync.
- **Sales email** is unknown, so there are no email links yet.
- **Logo** is a text wordmark. Swap in a vector logo when the client sends one.
- **Old URLs** (`/product/327448/...`, `/products/...`) need 301 redirects to the
  new ones before the domain switches. `oldUrl` is kept on every product for
  this. GitHub Pages can't do redirects; the production host (e.g. Vercel) can.
- The site is marked `noindex` while it's a prototype (`app/layout.tsx`).
- Pick one layout, then drop the `[v]` URL segment and the layout switcher.
