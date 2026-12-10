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
| `lib/site.ts` | Phone, email, address, brands, layout names. The email is `web@transworldimports.com` (the general inbox on the current site); quote requests go to it. Change it here if a sales@ or orders@ inbox is set up. |
| `data/refile.json` | Website-only filing changes on top of the Blue Link categories (e.g. every edible item under Food & Snacks). Blue Link is not changed. |
| `components/cart.tsx` | The cart and "Request a quote". The cart is kept in the visitor's browser (products only); the request opens the visitor's email app with the list filled in. Nothing is sent to or stored by the website. |
| `components/HeroSlider.tsx`, `components/hero-slides.ts` | The home-page photo slider and what each slide says. |
| `site.partners` in `lib/site.ts`, `public/img/partners/` | The "Our partners" logo strip under the App home slider. The logos were cut from a mockup screenshot, so ask the client for the official logo files, and confirm each hotel group is a current customer that is OK with being shown, before launch. An empty list hides the strip. |
| `public/img/feature-*.webp` | The photos on the two big "Popular categories" tiles (App home page), made from the catalog's own sharpest product shots. Swap in real photography by replacing the files, or change which file each tile uses in `FEATURED` in `components/variants/app.tsx`. |
| `components/ui.tsx` | The shared design: colours, type, cards, buttons, search. Change the look here. |
| `lib/solutions.ts` | The "Shop by industry" pages and Room-in-a-Box packages (from the client's improvement plan): names, wording and which categories each shows. Add an industry by copying an entry. App layout only. |
| `data/clearance.json` | The Clearance page's items: item #, price (CAD), quantity left, optional note. Empty shows "ask for the current list". An unknown item # fails the build. |
| `components/ProjectQuote.tsx` | The project quote form on the industry and package pages: rooms, budget, opening date, package. Opens the visitor's email app like the cart's form. |
| `lib/search.ts`, `components/SearchInput.tsx` | Search that forgives typos ("pilow", "hiar dryer"), split or joined words ("bath robe"), plurals and item numbers with or without dashes, plus suggestions as you type. Runs in the browser (MiniSearch, MIT licence). |
| `components/variants/` | The three layouts. `<layout>.tsx` has the server-built pages; `<layout>-views.tsx` has the product and search views, which also run in the browser. |
| `components/CatalogClient.tsx` | Product and search pages. A static host has no server, so these read `/data/catalog.json` (built from `lib/catalog.ts`) in the browser. |
| `app/[v]/...` | Routes: home, `c/[...slug]` (every category is built ahead of time), `product/?p=<slug>`, `search/?q=`, `company`; App only: `industries/<slug>`, `room-in-a-box`, `clearance` (the other layouts show "not found" there). |

## Known gaps before launch

- **Product data** is a snapshot. New or changed products only appear after a
  re-crawl or, later, the Blue Link sync.
- **Item numbers** are internal, so shoppers don't see them. They stay in the
  quote request (so sales knows the exact item), in product web addresses and in
  `/data/catalog.json` (search by item # still works).
- **Product pages** are built in the browser at `product/?p=<slug>`, so search
  engines index them poorly. For launch (one layout), build a static page per
  product with its own title, description and structured data.
- **Quote requests** rely on the visitor's email app. For launch, consider a
  real form endpoint on the production host (e.g. a Vercel function sending
  email) so requests arrive even from people without an email app.
- **Logo** uses the two 300px logo files from the current site, unchanged
  (`public/img/logo.png`, `logo-white.png`). Ask for a vector file to make it crisp.
- **Old URLs** (`/product/327448/...`, `/products/...`) need 301 redirects to the
  new ones before the domain switches. `oldUrl` is kept on every product for
  this. GitHub Pages can't do redirects; the production host (e.g. Vercel) can.
- The site is marked `noindex` while it's a prototype (`app/layout.tsx`).
- Pick one layout, then drop the `[v]` URL segment and the layout switcher.
