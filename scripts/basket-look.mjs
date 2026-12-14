// Runs after every build (npm's "postbuild"): takes the new site's header and
// footer from the built page out/home-assets/basket-look/index.html and writes
// them to out/home-assets/basket-look.json. On the real domain, the Worker puts
// them around the current site's Quote Basket pages (cloudflare/basket-look.mjs).
// The stylesheet and script links carry a fingerprint, so browsers fetch the
// new ones after each change.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { lookFromShell } from "../cloudflare/basket-look.mjs";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const out = new URL("../out/", import.meta.url);
const fingerprint = (file) => createHash("sha256").update(readFileSync(new URL(file, out))).digest("hex").slice(0, 10);

const shell = readFileSync(new URL("home-assets/basket-look/index.html", out), "utf8");
const look = lookFromShell(shell, {
  css: `${BASE}/home-assets/basket-look.css?v=${fingerprint("home-assets/basket-look.css")}`,
  js: `${BASE}/home-assets/basket-look.js?v=${fingerprint("home-assets/basket-look.js")}`,
});
writeFileSync(new URL("home-assets/basket-look.json", out), JSON.stringify(look));
console.log(`basket-look: wrote out/home-assets/basket-look.json (${Math.round(JSON.stringify(look).length / 1024)} KB)`);
