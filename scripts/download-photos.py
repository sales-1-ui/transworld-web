"""
Copies every product photo from the current website into public/home-assets/products as a
web-sized WebP, so the new site doesn't depend on the old server.

    python3 -I scripts/download-photos.py

Re-running only fetches photos that aren't there yet. Writes data/photos.json:
{ "<old path>": "<new file name>" or null if the old server has no such file }.
"""
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SITE = "https://transworldimports.com"
OUT = os.path.join(ROOT, "public", "home-assets", "products")
MAP = os.path.join(ROOT, "data", "photos.json")
MAX = 800  # px, longest side
WORKERS = 4  # be gentle with their server

catalog = json.load(open(os.path.join(ROOT, "data", "catalog.json")))
paths = sorted({p["image"] for p in catalog["products"] if p.get("image") and not re.search("notavailable", p["image"], re.I)})
done = json.load(open(MAP)) if os.path.exists(MAP) else {}
os.makedirs(OUT, exist_ok=True)


def name_for(path):
    base = re.sub(r"^/images/products/", "", path)
    base = re.sub(r"\.[a-z0-9]+$", "", base, flags=re.I)
    return re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-") + ".webp"


def fetch(path):
    if path in done and (done[path] is None or os.path.exists(os.path.join(OUT, done[path]))):
        return path, done[path], "skip"
    url = SITE + urllib.request.quote(path)
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (photo copy for new website)"})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
            img = Image.open(io.BytesIO(data))
            img.load()
            img = img.convert("RGBA") if img.mode in ("P", "LA", "RGBA") else img.convert("RGB")
            if img.mode == "RGBA":  # flatten transparency onto white
                bg = Image.new("RGB", img.size, "white")
                bg.paste(img, mask=img.split()[3])
                img = bg
            img.thumbnail((MAX, MAX), Image.LANCZOS)
            name = name_for(path)
            img.save(os.path.join(OUT, name), "WEBP", quality=78, method=5)
            return path, name, "ok"
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return path, None, "404"
            time.sleep(2 * (attempt + 1))
        except Exception:
            time.sleep(2 * (attempt + 1))
    return path, None, "failed"


counts = {"ok": 0, "skip": 0, "404": 0, "failed": 0}
with ThreadPoolExecutor(WORKERS) as pool:
    for i, (path, name, status) in enumerate(pool.map(fetch, paths), 1):
        counts[status] += 1
        if status != "failed":
            done[path] = name
        if i % 250 == 0 or i == len(paths):
            json.dump(done, open(MAP, "w"), indent=0, sort_keys=True)
            print(f"{i}/{len(paths)} {counts}", flush=True)

size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print(f"done: {counts}, {len(os.listdir(OUT))} files, {size / 1048576:.1f} MB", flush=True)
sys.exit(1 if counts["failed"] else 0)
