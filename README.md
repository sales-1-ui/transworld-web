# Transworld Imports: new website (prototype)

Next.js 16 + Tailwind 4. Three layouts on one shared design, using the same
categories and products as the current transworldimports.com.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 to pick a layout: `/classic`, `/showcase` or `/app`.
The dark bar at the top of every page flips between layouts on the same page.

## Where things are

| Path | What it is |
|---|---|
| `data/catalog.json` | Snapshot of the current site: 344 categories, 5,932 products. Stand-in until the Blue Link sync exists. |
| `lib/catalog.ts` | The only code that reads catalog data. Swap its internals for Supabase later; pages don't change. |
| `lib/site.ts` | Phone, address, brands, layout names. **Add the sales email here** once the client gives it. |
| `components/ui.tsx` | The shared design: colours, type, cards, buttons, search. Change the look here. |
| `components/variants/` | The three layouts: `classic.tsx`, `showcase.tsx`, `app.tsx`. |
| `app/[v]/...` | Routes: home, `c/[...slug]` (category), `product/[slug]`, `search`, `company`. |

## Known gaps before launch

- **Product photos** are loaded from the old server. Its Cloudflare blocks other
  sites' images, so images are requested with no referrer. Move photos into our
  own storage as part of the sync.
- **Sales email** is unknown, so there are no email links yet.
- **Logo** is a text wordmark. Swap in a vector logo when the client sends one.
- **Old URLs** (`/product/327448/...`, `/products/...`) need 301 redirects to the
  new ones before the domain switches. `oldUrl` is kept on every product for this.
- The site is marked `noindex` while it's a prototype (`app/layout.tsx`).
- Pick one layout, then drop the `[v]` URL segment and the layout switcher.
