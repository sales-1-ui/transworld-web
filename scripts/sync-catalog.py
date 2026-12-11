"""
The weekly catalogue sync. Reads the current website's public category pages,
like a guest would, and brings this site's copy up to date:

  - new products are added, with their photo, name, details and item number;
  - products no longer on the current site are dropped;
  - changed names, details, photos and categories are updated.

    python3 -I scripts/sync-catalog.py              # check and update the files
    python3 -I scripts/sync-catalog.py --dry-run    # only say what would change
    python3 -I scripts/sync-catalog.py --allow-big-changes

It changes data/catalog.json, data/photos.json and public/home-assets/products/.
Runs every week from .github/workflows/catalog-sync.yml, which then builds the
site, runs the checks, saves the changes and starts the deploy.

Safety:
  - It only reads public pages (GET), one at a time with a pause. It never logs
    in, so customer prices are never seen.
  - It changes nothing if any page fails to load, if a page's layout changed
    (so products can't be read reliably), if more than 5% of products would go,
    or if a top category would go. --allow-big-changes (or ALLOW_BIG_CHANGES=true)
    lets a real big clear-out through.
  - Hand-picked products (data/home.json, data/industries.json) that are no
    longer on the current site are listed so a person can pick replacements.
"""
import argparse
import html
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SITE = os.environ.get("NEXT_PUBLIC_OLD_SITE", "https://www.transworldimports.com").rstrip("/")
CATALOG = os.path.join(ROOT, "data", "catalog.json")
PHOTO_MAP = os.path.join(ROOT, "data", "photos.json")
PHOTO_DIR = os.path.join(ROOT, "public", "home-assets", "products")
USER_AGENT = "Mozilla/5.0 (compatible; transworld-web weekly catalogue sync)"
PAUSE = 1.0  # seconds between pages, to be gentle with their server
MAX_REMOVED = 0.05  # more than 5% of products gone needs a person
MAX_PHOTO = 800  # px, longest side


class Stop(Exception):
    """Something looks wrong: change nothing and tell a person."""


# ---------------------------------------------------------------- reading pages


def get(path_or_url, binary=False):
    """One GET, with retries. Returns text (or bytes); raises Stop if the page won't load."""
    url = path_or_url if path_or_url.startswith("http") else SITE + path_or_url
    last = ""
    for attempt in range(3):
        if attempt:
            time.sleep(5 * attempt)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            return data if binary else data.decode("utf-8", "ignore")
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "ignore") if not binary else ""
            if re.search(r"just a moment|cf-chl|attention required", body, re.I):
                raise Stop(f'{url}: Cloudflare stopped the robot with an "are you a person?" page. Allow this robot in Cloudflare, then run it again.')
            if e.code == 404:
                raise
            last = f"answered {e.code}"
        except Exception as e:  # network trouble: try again
            last = str(getattr(e, "reason", e))
    raise Stop(f"{url}: couldn't load it ({last}). The site may be down; the next run will try again.")


class Menu(HTMLParser):
    """The category menu (ul#all_category) on the current site's home page."""

    def __init__(self):
        super().__init__()
        self.root = {"name": "root", "children": []}
        self.stack = [self.root]
        self.cur = None
        self.inmenu = False
        self.depth = 0
        self.in_a = False
        self.done = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.done:
            return
        if tag == "ul" and a.get("id") == "all_category":
            self.inmenu, self.depth = True, 1
            return
        if not self.inmenu:
            return
        if tag == "ul":
            self.depth += 1
            if self.cur:
                self.stack.append(self.cur)
        elif tag == "li":
            self.cur = {"name": "", "href": None, "children": []}
            self.stack[-1]["children"].append(self.cur)
        elif tag == "a" and self.cur is not None and self.cur["href"] is None:
            self.cur["href"] = a.get("href")
            self.in_a = True

    def handle_endtag(self, tag):
        if not self.inmenu or self.done:
            return
        if tag == "a":
            self.in_a = False
        elif tag == "ul":
            self.depth -= 1
            if self.depth == 0:
                self.done = True
                return
            self.cur = self.stack.pop()

    def handle_data(self, d):
        if self.in_a and self.cur is not None:
            self.cur["name"] += d


def read_menu(page):
    m = Menu()
    m.feed(page)
    tops = m.root["children"]

    def tidy(n, path):
        n["name"] = html.unescape(n["name"]).strip()
        n["path"] = path + [n["name"]]
        for c in n["children"]:
            tidy(c, n["path"])

    for t in tops:
        tidy(t, [])
    return tops


def leaves_of(nodes):
    out = []
    for n in nodes:
        out.extend(leaves_of(n["children"]) if n["children"] else [n])
    return out


CARD = re.compile(
    r'<li><figure class="product_img"><a href="(/product/(\d+)/[^"]+)">.*?background:url\(([^)]*)\)'
    r'.*?<p class="prodDscr">(.*?)</p><p class="details">(.*?)</p><p class="prodID"><b>Item #:</b>\s*(.*?)</p>',
    re.S,
)


def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def read_cards(page, where):
    cards = CARD.findall(page)
    shown = page.count('class="prodID"')
    if len(cards) != shown:
        raise Stop(f"{where}: the page shows {shown} products but only {len(cards)} could be read. The page layout changed; scripts/sync-catalog.py needs updating.")
    out = []
    for href, pid, img, name, details, sku in cards:
        out.append(
            {
                "id": pid,
                "sku": text(sku),
                "name": text(name),
                "details": re.sub(r"^Details:\s*", "", text(details)),
                "image": img.strip() or None,
                "oldUrl": href,
            }
        )
    return out


def crawl(old):
    """Read the menu and every category page. Returns a catalogue shaped like data/catalog.json."""
    tops = read_menu(get("/"))
    leaves = leaves_of(tops)
    if not tops or not leaves:
        raise Stop("The category menu on the current site's home page couldn't be read. The page layout changed; scripts/sync-catalog.py needs updating.")
    products = {}
    for i, leaf in enumerate(leaves, 1):
        if not leaf["href"]:
            raise Stop(f'The category "{" > ".join(leaf["path"])}" has no link on the current site.')
        time.sleep(PAUSE)
        where = leaf["href"]
        ids = []
        try:
            page = get(where + "?pageItems=10000")
        except urllib.error.HTTPError:
            raise Stop(f'The menu links to "{" > ".join(leaf["path"])}" ({where}) but that page is missing (404). Fix the menu on the current site, then run this again.')
        for card in read_cards(page, where):
            p = products.setdefault(card["id"], {**card, "categories": []})
            p["categories"].append(leaf["path"])
            ids.append(card["id"])
        leaf["productIds"] = ids
        if i % 50 == 0 or i == len(leaves):
            print(f"  read {i}/{len(leaves)} category pages, {len(products)} products so far", flush=True)
    return {
        "source": old.get("source", SITE),
        "crawledAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "categories": tops,
        "products": list(products.values()),
    }


# ---------------------------------------------------------------- comparing

FIELDS = ("sku", "name", "details", "image", "oldUrl", "categories")


def compare(old, new):
    o = {p["id"]: p for p in old["products"]}
    n = {p["id"]: p for p in new["products"]}
    added = [n[i] for i in n if i not in o]
    removed = [o[i] for i in o if i not in n]
    changed = []
    for i in n:
        if i in o:
            diff = [f for f in FIELDS if o[i].get(f) != n[i].get(f)]
            if diff:
                changed.append((o[i], n[i], diff))
    paths = lambda cat: {" > ".join(x["path"]) for x in all_nodes(cat["categories"])}
    return {
        "added": added,
        "removed": removed,
        "changed": changed,
        "cats_added": sorted(paths(new) - paths(old)),
        "cats_removed": sorted(paths(old) - paths(new)),
    }


def all_nodes(nodes):
    for x in nodes:
        yield x
        yield from all_nodes(x["children"])


def safety_problems(old, new, d):
    problems = []
    if not new["products"]:
        problems.append("No products could be read from the current site.")
        return problems
    total = len(old["products"])
    if total and len(d["removed"]) > total * MAX_REMOVED:
        problems.append(f"{len(d['removed'])} of {total} products would be removed (more than {MAX_REMOVED:.0%}).")
    old_tops = {t["name"] for t in old["categories"]}
    new_tops = {t["name"] for t in new["categories"]}
    for gone in sorted(old_tops - new_tops):
        problems.append(f'The top category "{gone}" would be removed.')
    return problems


def same_catalogue(a, b):
    strip = lambda c: {k: v for k, v in c.items() if k != "crawledAt"}
    return strip(a) == strip(b)


# ---------------------------------------------------------------- hand-picks


def missing_picks(new):
    skus = {p["sku"] for p in new["products"]}
    out = []
    home = json.load(open(os.path.join(ROOT, "data", "home.json")))
    for key, sku in home.get("categoryPhotos", {}).items():
        if sku not in skus:
            out.append(f"{sku} (home page, photo for the {key} tile)")
    for row in home.get("rows", []):
        out += [f'{s} (home page, "{row["title"]}")' for s in row["skus"] if s not in skus]
    industries = json.load(open(os.path.join(ROOT, "data", "industries.json")))
    for slug, rows in industries.items():
        if isinstance(rows, list):
            for row in rows:
                out += [f'{s} ({slug} page, "{row["title"]}")' for s in row["skus"] if s not in skus]
    return out


# ---------------------------------------------------------------- photos


def photo_name(path):
    base = re.sub(r"^/images/products/", "", path)
    base = re.sub(r"\.[a-z0-9]+$", "", base, flags=re.I)
    return re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-") + ".webp"


def save_photo(path, name):
    """Copy one photo as a web-sized WebP named name. Returns name, or None if the old server has no such file."""
    from PIL import Image

    try:
        data = get(urllib.parse.quote(path), binary=True)
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise
    img = Image.open(io.BytesIO(data))
    img.load()
    img = img.convert("RGBA") if img.mode in ("P", "LA", "RGBA") else img.convert("RGB")
    if img.mode == "RGBA":  # flatten transparency onto white
        bg = Image.new("RGB", img.size, "white")
        bg.paste(img, mask=img.split()[3])
        img = bg
    img.thumbnail((MAX_PHOTO, MAX_PHOTO), Image.LANCZOS)
    img.save(os.path.join(PHOTO_DIR, name), "WEBP", quality=78, method=5)
    return name


def sync_photos(new, photos):
    """Fetch photos that are new (or were missing last time); drop ones no product uses. Returns a short report."""
    wanted = {p["image"] for p in new["products"] if p.get("image") and not re.search("notavailable", p["image"], re.I)}
    fetched, still_missing, failed = [], [], []
    for path in sorted(wanted):
        have = photos.get(path)
        if have and os.path.exists(os.path.join(PHOTO_DIR, have)):
            continue
        # A file name no other photo uses ("A.jpg" and "a.png" would both be a.webp).
        taken = {v for k, v in photos.items() if v and k != path}
        name, n = photo_name(path), 2
        while name in taken:
            name, n = re.sub(r"(-\d+)?\.webp$", f"-{n}.webp", name), n + 1
        time.sleep(0.3)
        try:
            name = save_photo(path, name)
        except Exception as e:  # leave it out; the product shows a placeholder and the next run tries again
            failed.append(f"{path} ({e})")
            continue
        if name:
            fetched.append(path)
        elif path not in photos:  # only new ones; known gaps aren't listed every week
            still_missing.append(path)
        photos[path] = name
    dropped = sorted(set(photos) - wanted)
    keep = {photos[p] for p in photos if p in wanted and photos[p]}
    for path in dropped:
        name = photos.pop(path)
        if name and name not in keep and os.path.exists(os.path.join(PHOTO_DIR, name)):
            os.remove(os.path.join(PHOTO_DIR, name))
    return {"fetched": fetched, "still_missing": still_missing, "failed": failed, "dropped": dropped}


# ---------------------------------------------------------------- report


def esc(s):
    return s.replace("|", "\\|").replace("<", "&lt;").replace(">", "&gt;")


def report(d, photos_done, picks, problems, big=False):
    lines = ["# Weekly catalogue sync", ""]
    if problems:
        lines += ["**Stopped: nothing was changed.** Something looks wrong, so a person should check:", ""]
        lines += [f"- {esc(p)}" for p in problems]
        if big:
            lines += ["", "If Transworld really did remove these, run the sync again from the Actions tab with **Allow big changes** ticked."]
        return "\n".join(lines)
    a, r, c = d["added"], d["removed"], d["changed"]
    if not (a or r or c or d["cats_added"] or d["cats_removed"]) and not (photos_done and (photos_done["fetched"] or photos_done["dropped"])):
        lines.append("No changes: this site already matches the current site.")
    else:
        lines.append(f"**{len(a)} new, {len(r)} removed, {len(c)} changed.**")

    def section(title, items, fmt, limit=60):
        nonlocal lines
        if not items:
            return
        lines += ["", f"## {title} ({len(items)})", ""]
        lines += [f"- {esc(fmt(x))}" for x in items[:limit]]
        if len(items) > limit:
            lines.append(f"- and {len(items) - limit} more")

    section("New products", a, lambda p: f"{p['sku']}: {p['name']}")
    section("Removed products", r, lambda p: f"{p['sku']}: {p['name']}")
    section("Changed products", c, lambda x: f"{x[1]['sku']}: {x[1]['name']} ({', '.join(x[2])})")
    section("New categories", d["cats_added"], str)
    section("Removed categories", d["cats_removed"], str)
    if photos_done:
        section("Photos copied", photos_done["fetched"], str, 20)
        section("Photos the current site doesn't have (placeholder shown)", photos_done["still_missing"], str, 20)
        section("Photos that failed to copy (tried again next week)", photos_done["failed"], str, 20)
    if picks:
        lines += ["", f"## Hand-picked products no longer on the current site ({len(picks)})", ""]
        lines += ["They are left out of their rows. Pick replacements in data/home.json or data/industries.json.", ""]
        lines += [f"- {esc(p)}" for p in picks]
    return "\n".join(lines)


def github_output(**values):
    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a") as f:
            for k, v in values.items():
                f.write(f"{k}={v}\n")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--dry-run", action="store_true", help="only say what would change")
    ap.add_argument("--allow-big-changes", action="store_true", help="let a big clear-out through")
    ap.add_argument("--message-file", help="write a commit message here when something changed")
    args = ap.parse_args()
    allow_big = args.allow_big_changes or os.environ.get("ALLOW_BIG_CHANGES", "").lower() == "true"

    old = json.load(open(CATALOG))
    photos = json.load(open(PHOTO_MAP))
    print(f"Reading the current site ({SITE}) as a guest...", flush=True)
    problems, d, big = [], None, False
    try:
        new = crawl(old)
        d = compare(old, new)
        problems = safety_problems(old, new, d)
        big = bool(problems)
        if problems and allow_big:
            print("Big changes allowed by a person:\n  " + "\n  ".join(problems), flush=True)
            problems = []
    except Stop as e:
        problems = [str(e)]

    if problems:
        text_ = report(d, None, [], problems, big)
        print(text_)
        summary(text_)
        github_output(changed="false", picks_missing="false")
        sys.exit(1)

    picks = missing_picks(new)
    if args.dry_run:
        print(report(d, None, picks, []))
        return

    os.makedirs(PHOTO_DIR, exist_ok=True)
    before = json.dumps(photos, sort_keys=True)
    photos_done = sync_photos(new, photos)
    photos_changed = json.dumps(photos, sort_keys=True) != before
    if photos_changed:
        json.dump(photos, open(PHOTO_MAP, "w"), indent=0, sort_keys=True)
    catalog_changed = not same_catalogue(old, new)
    if catalog_changed:
        json.dump(new, open(CATALOG, "w"), indent=1, ensure_ascii=False)

    text_ = report(d, photos_done, picks, [])
    print(text_)
    summary(text_)
    changed = catalog_changed or photos_changed
    if changed and args.message_file:
        a, r, c = len(d["added"]), len(d["removed"]), len(d["changed"])
        with open(args.message_file, "w") as f:
            f.write(f"Weekly catalogue sync: {a} new, {r} removed, {c} changed\n\n")
            f.write("Copied from the current website's public category pages by\n.github/workflows/catalog-sync.yml.\n")
    github_output(changed=str(changed).lower(), picks_missing=str(bool(picks)).lower())


def summary(text_):
    out = os.environ.get("GITHUB_STEP_SUMMARY")
    if out:
        with open(out, "a") as f:
            f.write(text_ + "\n")


if __name__ == "__main__":
    main()
