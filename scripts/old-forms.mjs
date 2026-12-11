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
 * the product number to the Quote Basket. This site's product page
 * (components/ItemPage.tsx) has the same form on its "Add to Quote Basket"
 * button. productsID is the product's number (the id in its page address).
 */
export const ADD_TO_BASKET = {
  action: "/cart/cart.php",
  fields: [
    { name: "productsID", type: "hidden" },
    { name: "addProduct", type: "hidden", value: "1" },
    { name: "quantity", type: "hidden", value: "1" },
  ],
};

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
