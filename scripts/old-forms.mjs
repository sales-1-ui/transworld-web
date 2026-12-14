// What the current site's forms look like, as this site depends on them.
//
// The login box (components/LoginBox.tsx) sends exactly LOGIN's fields to the
// current site's own login page. `npm run check` makes sure the built box
// still matches this list, and the daily check (scripts/check-old-forms.mjs)
// makes sure the current site still asks for the same things. If either one
// changes, a check fails instead of customers finding out.

/** The current site's login page: a Login ID, a password and two fixed values. */
export const LOGIN = {
  path: "/login.php",
  fields: [
    { name: "processLogin", type: "hidden", value: "1" },
    { name: "login", type: "text" },
    { name: "Password", type: "password" },
    { name: "formSubmit", type: "hidden", value: "" },
  ],
};

/** The Easy Quote form, with its picture code (a number in a picture, typed into secretNumber). */
export const QUOTE = {
  path: "/easy-quote.php",
  fields: [
    { name: "fname", type: "text" },
    { name: "Company", type: "text" },
    { name: "phone", type: "text" },
    { name: "email", type: "text" },
    { name: "message", type: "textarea" },
    { name: "secretNumber", type: "text" },
    { name: "formSubmit", type: "hidden" },
  ],
  pictureCode: "/inc/secureImage.php",
};

/** The Quote Basket page, which posts back to itself. */
export const BASKET = { path: "/cart/cart.php", action: "/cart/cart.php" };

/**
 * The "Request Quote" form on every product page of the current site: it sends
 * the product number to the Quote Basket. This site's "Add to Quote" buttons,
 * on product cards and product pages (components/AddToQuote.tsx), are the
 * same form. productsID is the product's number (the id in its page address).
 */
export const ADD_TO_BASKET = {
  action: "/cart/cart.php",
  fields: [
    { name: "productsID", type: "hidden" },
    { name: "addProduct", type: "hidden", value: "1" },
    { name: "quantity", type: "hidden", value: "1" },
  ],
};

/**
 * The current site's background "add to Quote Basket" (/inc/addToCart.php):
 * its own Request Quote buttons send these fields without leaving the page
 * (the addToCart() script on its product and category pages), and it answers
 * with the number of items now in the basket, or -1 if already there. Once
 * this site shares the current site's address, components/AddToQuote.tsx
 * sends exactly the same thing; on any other answer it falls back to the
 * ADD_TO_BASKET form above. The daily check reads the script on a product
 * page and fails if any of this changes.
 */
export const ADD_IN_BACKGROUND = {
  path: "/inc/addToCart.php",
  // In the order the current site's script sends them, with its fixed values.
  fields: { choose_country: "cad", currencyRate: "1", quantity: "1", addProduct: "1", productsID: null },
  // The script in the current site's pages: from "function addToCart(" to the next function or the end of the script.
  script: /function addToCart\s*\(\s*productsID\s*,\s*qty\s*,\s*n_price\s*\)([\s\S]*?)(?=\bfunction\s+\w+\s*\(|<\/script>)/,
};

/**
 * Reads the current site's addToCart() script out of one of its pages:
 * where it sends, which fields with which values, and how it reads the
 * answer. Returns null if the script is gone.
 */
export function backgroundAddIn(html) {
  const body = html.match(ADD_IN_BACKGROUND.script)?.[1];
  const url = body?.match(/url:\s*["']([^"']*)["']/);
  const data = body?.match(/data:\s*\{([^}]*)\}/);
  if (!url || !data) return null;
  const fields = {};
  for (const f of data[1].matchAll(/(\w+)\s*:\s*('([^']*)'|"([^"]*)"|[\w.]+)/g)) fields[f[1]] = f[3] ?? f[4] ?? f[2];
  const answer = body.slice(data.index);
  return {
    path: url[1],
    fields,
    // "1 * content >= 1" means added (the answer is the new count); "== -1" means already in it.
    readsCount: /1\s*\*\s*content\s*>=\s*1/.test(answer) && /cart_items/.test(answer),
    readsAlready: /1\s*\*\s*content\s*==\s*-1/.test(answer),
  };
}

/**
 * Differences between the script that was read and ADD_IN_BACKGROUND, in
 * plain words. Fields set from the button (productsID, quantity) only have to
 * be there; fixed ones must carry the same value.
 */
export function backgroundAddProblems(found) {
  if (!found) return ["the addToCart() script is gone"];
  const out = [];
  if (found.path !== ADD_IN_BACKGROUND.path) out.push(`it now sends to "${found.path}", not "${ADD_IN_BACKGROUND.path}"`);
  const fromButton = { productsID: "productsID", quantity: "qty" };
  for (const [name, value] of Object.entries(ADD_IN_BACKGROUND.fields)) {
    if (!(name in found.fields)) out.push(`it no longer sends "${name}"`);
    else if (name in fromButton) {
      if (found.fields[name] !== fromButton[name]) out.push(`"${name}" now comes from "${found.fields[name]}"`);
    } else if (found.fields[name] !== value) out.push(`"${name}" is now "${found.fields[name]}", not "${value}"`);
  }
  for (const name of Object.keys(found.fields)) if (!(name in ADD_IN_BACKGROUND.fields)) out.push(`it now also sends "${name}"`);
  if (!found.readsCount) out.push("it reads the answer differently (no longer the basket count)");
  if (!found.readsAlready) out.push('it reads the answer differently (no longer -1 for "already in")');
  return out;
}

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
};

/** Every form in a page: where it sends, how, its named fields, and its pictures. */
export function formsIn(html) {
  const forms = [];
  for (const m of html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/gi)) {
    const open = m[0].match(/<form\b[^>]*>/i)[0];
    const fields = [];
    for (const f of m[0].matchAll(/<(input|textarea|select)\b[^>]*>/gi)) {
      const name = attr(f[0], "name");
      if (!name) continue;
      const type = f[1].toLowerCase() === "input" ? (attr(f[0], "type") ?? "text").toLowerCase() : f[1].toLowerCase();
      fields.push({ name, type, value: attr(f[0], "value") });
    }
    const images = [...m[0].matchAll(/<img\b[^>]*>/gi)].map((i) => attr(i[0], "src")).filter(Boolean);
    forms.push({
      html: m[0],
      action: attr(open, "action") ?? "",
      method: (attr(open, "method") ?? "get").toLowerCase(),
      fields,
      images,
    });
  }
  return forms;
}

/**
 * Differences between a form's fields and the expected list, in plain words.
 * Hidden fields with an expected value must carry that value.
 */
export function fieldProblems(form, expected) {
  const out = [];
  const byName = new Map(form.fields.map((f) => [f.name, f]));
  for (const e of expected) {
    const f = byName.get(e.name);
    if (!f) out.push(`the "${e.name}" box is gone`);
    else if (f.type !== e.type) out.push(`"${e.name}" is now a ${f.type} box, not ${e.type}`);
    else if (e.value !== undefined && (f.value ?? "") !== e.value) out.push(`"${e.name}" now carries "${f.value ?? ""}", not "${e.value}"`);
  }
  const known = new Set(expected.map((e) => e.name));
  for (const f of form.fields) if (!known.has(f.name) && f.type !== "submit" && f.type !== "button") out.push(`a new "${f.name}" box was added`);
  return out;
}
