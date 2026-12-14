# Transworld Imports: new home page

Next.js 16 + Tailwind 4. This site is **the new home page, the "Shop by
industry" pages, the category pages** (`/shop/…`), **search** (`/search/?q=…`)
**and a product page** (`/item/?p=<product number>`). Everything else opens the
current transworldimports.com page that does the job: the Quote Basket, Easy
Quote, login and prices, favourites, specials, newsletter, live chat. Quotes,
orders, accounts and stock therefore stay in Transworld's existing systems (the
current PHP site and Blue Link behind it).

Categories and products are a weekly copy of the current site's public
catalogue (see "Weekly catalogue sync"). Prices aren't shown here: they depend
on the customer's account, so every category page and search has a "Have an
account? See your prices" link to the same page on the current site.

This site has:

- only three kinds of form:
  - the product search, which opens this site's `/search/` page (a plain GET
    with one field, `q`). It searches a copy of the public catalogue in the
    visitor's browser, forgiving typos ("pilow", "hiar dryer") and item
    numbers typed without dashes, and suggests categories and products as you
    type. What's typed isn't sent anywhere;
  - the **Login** box in the top bar (`components/LoginBox.tsx`), which sends
    the Login ID and password straight from the customer's browser to the
    current site's own login page, with exactly the fields that page's form
    sends. No code here reads, keeps or forwards them, and no page loads a
    script from another site. The customer lands on the current site, logged in;
  - **Add to Quote** on every product card and product page
    (`components/AddToQuote.tsx`), the same form as the current site's own
    "Request Quote" button: it sends the product number to the current site's
    Quote Basket. On the real address (once the Worker is live) it adds the
    item **without leaving the page**, exactly as the current site's own
    Request Quote buttons on its category pages do (same address,
    `/inc/addToCart.php`, same fields, the visitor's own session), then shows
    "Added", a short message with a link to the Quote Basket, and the basket
    count from the current site's answer. If that answer is ever anything
    else, or doesn't come, the button falls back to the plain form and the
    customer lands on the Quote Basket with the item added. On the GitHub
    Pages preview (another address) it's always the plain form;
- no cart of its own, no quote form and no prices;
- no server: every page is built ahead of time, one per category (about 400).
- nothing saved in the visitor's browser, and no customer details anywhere.

`npm run check` enforces all of that on every build (see "Checks" below).

It builds to plain files (HTML, CSS, JS and photos), so it runs on any static
host. GitHub Pages publishes a preview on every push to `main`
(`.github/workflows/deploy.yml`).

## Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Settings

| Setting | What it does |
|---|---|
| `NEXT_PUBLIC_OLD_SITE` | The current site's address. Default `https://www.transworldimports.com`. Every link to it is built from this. |
| `NEXT_PUBLIC_INDEX=1` | Lets search engines list the pages. Leave it off for previews; turn it on for the real domain, where this page replaces the current home page. |
| `NEXT_PUBLIC_BASE_PATH` | A sub-folder, for GitHub Pages (`/transworld-web`). Leave it unset on the real domain. |

## Going live (Cloudflare)

transworldimports.com is already on Cloudflare. A small Cloudflare Worker
(`cloudflare/`) puts the new home page at `/`, the new pages under
`/industries/`, `/shop/`, `/search/` and `/item/`, and sends every other
address, and every form, to the current site unchanged. The current site's own
category, search and product pages (`/categories/…`, `/products/…`,
`/products.php`, `/product/…`) keep working as today. It never sees logins, the Quote
Basket or any other current-site traffic. It only runs for the addresses listed
in `cloudflare/wrangler.toml`, and all of them return 404 on the current site today.

1. **Cloudflare Pages**: create a Pages project from this repo. Build command
   `npm run build && npm run check`, output folder `out`, environment variable
   `NEXT_PUBLIC_INDEX=1`. Note its address (e.g. `transworld-home.pages.dev`)
   and put it in `NEW_SITE` in `cloudflare/wrangler.toml`.
2. **Worker, new pages first**: deploy the Worker with every route except
   the home page (`www.transworldimports.com/`). Run `npx wrangler deploy` in
   `cloudflare/`; this needs someone with access to the Cloudflare account. Check
   `https://www.transworldimports.com/industries/hotels-and-resorts/`,
   `/shop/`, a category, `/search/?q=towel` and a product on the real domain.
   They should have the same header, footer and links as the new home page,
   and the current home page should be unchanged. Then test **Add to Quote**
   (below).
3. **Preview the home page on the real domain**: add the `/` route with
   `NEW_HOME = "preview"`. Open `https://www.transworldimports.com/?newhome=1`
   to see the new home page in your browser only (`/?newhome=0` turns it off).
   Everyone else still gets the current home page. Click through everything,
   and test the Login box with a real customer account: note the page you land
   on, then click into a few products and check that the customer's prices
   show. If the current site sends customers to the home page after logging
   in, they'd see the new home page (which always says "Login"): fix that
   before switching, e.g. by having the login go to the customer's account page.
4. **Switch**: set `NEW_HOME = "on"` and deploy.

**Testing Add to Quote on the real domain** (step 2, before switching the home
page). This is the first time the new pages and the current site share an
address, so the in-page add can only be tried there:

- As a guest, in a private window: on a category page, click "Add to Quote" on
  two products. Each should say "Added" without leaving the page, and the
  count by "Quote Basket" should go up. Open the Quote Basket: both items
  should be there. Click "Add to Quote" on one of them again: the message
  should say "Already in your Quote Basket".
- Logged in with a real customer account: the same, then check that the items
  are in that customer's own Quote Basket and that Request Quote there works
  as usual.
- After switching the current site to US dollars: add an item and check it
  shows in the Quote Basket like the others. (The current site's own script
  always sends "cad"; this site sends the same.)
- On the product page: "Add to Quote Basket" should say "Added · View Quote
  Basket", and clicking it again should open the Quote Basket.

If any of these fails, nothing is lost: the buttons still work as the plain
form (as on the preview) whenever the current site's answer isn't the one
expected. Tell the developer which step failed.
5. **Rollback** at any time: set `NEW_HOME = "off"` and deploy (takes seconds),
   or remove the Worker's routes.

The Worker also:

- sends `/?…` with any parameter other than ad tracking (`utm_…`, `gclid`, …)
  to the current home page, so anything the current site does through its home
  address (like `?currency_sel=usd`) keeps working;
- falls back to the current home page if Cloudflare Pages is ever down;
- passes no cookies to Cloudflare Pages.

The new pages can't show whether a visitor is logged in, and they only show
the Quote Basket count after an item is added on that page visit (the current
site's answer to the add); both live in the current site's session. The
current site's developer could add a tiny read-only status address (logged in
or not, basket count) to allow that later.

## Cost

- Cloudflare Pages: free (about 7,600 files; the free limit is 20,000).
- The Worker runs for every file the new pages load. A first visit to the home
  page makes about 100 requests (page, code and photos); each category page
  adds one per product photo shown, so a visit that browses a few categories
  and products makes roughly 200 to 300. Return visits make far fewer, because
  `public/_headers` lets browsers keep those files. The free Workers plan
  allows 100,000 requests a day, so roughly 400 browsing visitors a day. Above
  that, Workers Paid is US$5 a month for 10 million, which is the likely
  choice once categories are live. Set the routes' failure mode to "fail
  open": then, if the limit is ever hit, visitors get the current site instead
  of an error.

## Checks

`npm run check` runs after a build. GitHub Actions runs it before every deploy.

- `cloudflare/routes.test.mjs` tests which addresses the new site answers. It
  confirms that login, the Quote Basket, Easy Quote, the current site's own
  category, search and product pages, its files and every form (POST etc.)
  reach the current site.
  It also tests the Worker's fallback, redirects and preview switch.
- `scripts/check-routes.mjs` checks:
  - every file the pages load is one the Worker serves;
  - the only forms are the search (GET to this site's `/search/`, one field),
    "Add to Quote" and the login box, which must send exactly the
    current site's fields (`scripts/old-forms.mjs`) to its Quote Basket and
    login page; no other password box or field, no iframe, and no script from
    another site;
  - "Add to Quote" carries a product number, and the in-page add sends
    exactly the fields and values of the current site's own script, from one
    place in the code;
  - nothing is saved in the browser;
  - **parity**: every page the current home page links to is still linked
    (login, Quote Basket, Easy Quote, favourites, categories, specials, news,
    newsletter, FAQs, contact, about, history, terms, currency, support and
    live chat; the social links are left out on purpose). Its search and "Show
    All Items" are this site's `/search/` and `/shop/` now;
  - every link to this site's own pages and files leads to one that exists.

### Daily check of the current site's forms

`.github/workflows/old-site-check.yml` runs `scripts/check-old-forms.mjs`
every morning (about 5 to 6 am Vancouver time). It reads the current site's
login page, Easy Quote form, Quote Basket and one product page's Request
Quote form and the script behind its button, like any visitor, and fails if
they no longer ask for what `scripts/old-forms.mjs` lists: for example, if the
login form's boxes change, which would stop the Login box working, or if the
current site's own Request Quote script starts sending something different. GitHub then
emails a "run failed" warning to the account that set up the check. It never
logs in, sends a quote or types anything. Run it by hand with
`npm run check:old`, or "Run workflow" in the Actions tab. GitHub pauses
scheduled checks after 60 days without a push to the repo; "Enable workflow"
in the Actions tab restarts it.

### Weekly catalogue sync

`.github/workflows/catalog-sync.yml` runs `scripts/sync-catalog.py` every
Sunday night (about 2 to 3 am Vancouver time). It reads the current site's
menu and every category page as a guest (about 345 pages, one at a time with a
pause) and compares them with `data/catalog.json`:

- a new product is added, with its photo (copied as WebP), name, details and
  item number, so it gets a product page here;
- a product no longer on the current site is dropped, so no card leads to it;
- a changed name, details, photo or category is updated.

It then builds the site and runs `npm run check`, saves the changes to `main`
and starts the deploy. The run's summary in the Actions tab lists what changed.

It changes nothing, and GitHub emails a "run failed" warning, if a page won't
load, the current site's layout changed (so products can't be read
reliably), more than 5% of products would go, a top category would go, or the
build or checks fail. If Transworld really did remove that much, run it by
hand with **Allow big changes** ticked. It also fails, after saving, when a
hand-picked product (`data/home.json`, `data/industries.json`) is gone: the
site leaves it out of its row, and a person should pick a replacement.

It never logs in, so it never sees customer prices, and it never changes
anything on the current site. Hand-picked rows stay hand-picked: new products
appear on their product pages and in "More in …" rows, not on the home page.
Run it by hand with `npm run sync:catalog` (add `-- --dry-run` to only see what
would change; needs Python 3 with Pillow), or "Run workflow" in the Actions tab.

## Where things are

| Path | What it is |
|---|---|
| `data/home.json` | What the home page shows, hand-picked: the product rows (by item #), the order of the category bar and tiles, and a few tile photos. Edit the item numbers to change a row; send Transworld this list to approve. A picked item that is no longer on the current site is left out and named in the build log; a row left with fewer than 4 stops the build. |
| `data/industries.json` | The two product rows on each industry page, hand-picked the same way (by item #). |
| `data/catalog.json` | Copy of the current site's categories and products, refreshed every week by the catalogue sync. Categories are exactly as the current site (Blue Link) files them, and each keeps its current-site address (`href`, `oldUrl`). |
| `data/photos.json`, `public/home-assets/products/` | Copies of the product photos (WebP, max 800 px), kept up to date by the catalogue sync. |
| `public/home-assets/` | Every file this site serves itself (photos, logos, icon), in one folder the current site doesn't use. The current site already uses `/img/` and `/products/`. |
| `lib/catalog.ts` | The only code that reads catalog data. A category or product without a current-site address fails the build. |
| `lib/site.ts` | Phone, email, address, how the range is described (`productRange`), partners, and `oldPages`: every current-site page this site links to. |
| `components/ItemPage.tsx`, `app/item/`, `app/home-assets/data/` | The product page. It reads the product from small JSON files written at build time (`getClientData()` in `lib/catalog.ts`): an index of product numbers and one file per category. |
| `components/LoginBox.tsx`, `scripts/old-forms.mjs` | The Login box, and the list of the current site's form fields it, Add to Quote and the daily check rely on. |
| `components/AddToQuote.tsx` | "Add to Quote" on cards and product pages, the Quote Basket count by the header link and the phone's Quote tab, and the "Added to your Quote Basket" message. |
| `components/variants/app.tsx` | The header, top bar, footer, phone tab bar (`Shell`), sidebar and home page. |
| `components/variants/app-solutions.tsx`, `lib/solutions.ts` | The industry pages: a full-width top section (headline, badges and an optional big photo, set per industry in `lib/solutions.ts`), then the partner logos, every industry as picture cards (`IndustryGrid` in `components/variants/app.tsx`, also on the home page), then the category sidebar beside the categories, hand-picked rows, "Why choose Transworld" and the "Get a quote" box (Quote Basket, Easy Quote, phone). A category key that no longer exists fails the build. |
| `components/HeroSlider.tsx`, `components/hero-slides.ts` | The home-page photo slider and what each slide says. |
| `site.partners` in `lib/site.ts`, `public/home-assets/img/partners/` | The "Our partners" logo strip. Each hotel group agreed to be shown (keep the written OKs on file). The logos were cut from a mockup screenshot: swap in each group's official logo file when you have it. An empty list hides the strip. |
| `components/ui.tsx` | The shared design: colours, type, product cards (photo and name open the product page; "Add to Quote" below). |
| `components/variants/app-shop.tsx`, `app/shop/` | The category pages: All Categories (`/shop/`), then one page per category (`/shop/<path>/`). Upper levels show their subcategories as picture tiles; the bottom level shows every product, with its neighbours as buttons to switch between. The sidebar opens on the page's category. |
| `components/SearchBar.tsx`, `components/SearchPage.tsx`, `lib/search.ts`, `lib/catalog-client.ts`, `app/search/` | Search: the box with suggestions as you type, and the results page. Both read `/home-assets/data/search.json` (every product in short form, about 225 KB compressed), only once someone starts a search. `lib/search.ts` forgives typos, plurals, joined or split words and item numbers without dashes (MiniSearch, MIT licence). |
| `cloudflare/` | The Worker, its routes and settings, and its tests. |
| `app/not-found.tsx` | Sends links shared during the prototype (`/app/…`, `/c/…`, `/product/…`, `/cart/`, `/company/`) to the matching page. |

## Search engines

The home page and the industry pages are for search engines (with
`NEXT_PUBLIC_INDEX=1`). The category, search and product pages are not
(`noindex, follow`): Google already lists the current site's category and
product pages, and two copies of each would compete. To have Google list the
new ones instead, remove the `robots` lines in `app/shop/` and `app/item/` and
have the current site's developer redirect its old category addresses to the
new ones. That's a separate step; do it after launch, once the new pages have
run for a while.

## Known gaps before launch

- **Prices** show only on the current site, after a customer logs in. The new
  category and search pages link there ("Have an account? See your prices").
  Showing a logged-in customer's prices here would need the current site's
  developer to share them, which is a bigger change.
- **Products** are copied once a week. A product added or removed on the
  current site shows up here within a week. A photo replaced on the
  current site under the same file name isn't noticed; delete its line from
  `data/photos.json` to copy it again.
- **Partner logos** are cut from a mockup screenshot; ask each group for its official logo file.
- **Product count**: the home page says "Thousands of products". The current
  site lists about 5,900; Transworld's own notes say tens of thousands. Once
  Transworld confirms, set `productRange` in `lib/site.ts`.
- **Sales email**: the site shows sales-1@transworldimports.com (as on the
  flyers). Confirm that inbox is watched; `email` in `lib/site.ts` changes it.
- **Hotel-room photo**: the home page's first slide and the top of the Hotels
  & Resorts page use a hotel-room photo supplied in December 2026
  (`public/home-assets/img/hotel-room.jpg`). Before launch, confirm Transworld
  owns it or has a licence to use it; if not, swap it in
  `components/hero-slides.ts` and `photo` in `lib/solutions.ts`.
- **Industry page photos**: Hotels & Resorts uses the hotel-room photo and
  Spas & Wellness Transworld's own robe photo. The other five
  (`public/home-assets/img/industry-*.jpg`) are free stock photos from
  Unsplash, chosen December 2026: free to use on a business website, no credit
  needed. Each one's source page is noted next to its `photo` in
  `lib/solutions.ts`. The senior-living photo shows real people (posted by the
  charity Age Cymru); Unsplash doesn't promise the people in a photo signed a
  release, so swap it for an empty-room photo if Transworld prefers. To change
  any of them, add a 1600 px+ landscape photo and point `photo` at it.
- **Hotels & Resorts wording** from the website review ("Everything Your Hotel
  Needs. One Trusted Supplier.", "Competitive wholesale pricing", "Canadian
  warehouse") needs Transworld's OK. "Why choose Transworld" uses the home
  page's own claims (40+ years, Western Canada, Richmond, BC warehouse).
- **Hand-picked products** in `data/home.json` (home page) and
  `data/industries.json` (industry pages) need Transworld's OK.
- **Logo** uses the two 300 px files from the current site. Ask for a vector file.
  The header now shows it up to 247 px wide, so on sharp (retina) screens the
  300 px file looks a little soft; a vector (SVG) or 1000 px+ file fixes that.
- **"40+ years in business · Canadian owned" stamp** on the home page's top
  section and in the photo's top-right corner on every industry page
  (`components/YearsStamp.tsx`) is redrawn from a picture supplied in
  December 2026. Confirm with Transworld that "Canadian owned" is true and OK
  to say. The number comes from `yearsInBusiness` in `lib/site.ts`.
