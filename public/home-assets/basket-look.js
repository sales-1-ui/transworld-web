// The new look's small helpers on the current site's Quote Basket pages (the
// Worker adds this file; see cloudflare/basket-look.mjs). The new header and
// footer arrive on those pages as plain HTML, without the new site's React
// code, so this does the few things that need a script:
//
// - "Login" opens the login box, as on the new pages (Escape or a click
//   outside closes it). The box is a plain form that sends the Login ID and
//   password straight to the current site's login page; nothing here reads
//   them. If the current site's own (hidden) header shows a "Log out" link,
//   the customer is logged in: "Login" becomes that link.
// - The Search tab on phones puts the cursor in the search box.
// - On the Quote Basket: the basket icons show how many products are in it,
//   the Quote tab is marked, each product's number sits on its own line and
//   each Delete box gets a "Remove" label.
//
// It never changes a form field, what any form sends, or where it sends it.
(function () {
  "use strict";
  var chrome = document.querySelectorAll(".tw-chrome");
  if (!chrome.length) return;
  var $ = function (sel) {
    for (var i = 0; i < chrome.length; i++) {
      var el = chrome[i].querySelector(sel);
      if (el) return el;
    }
    return null;
  };
  var onBasket = /\/cart\/cart\.php$/.test(location.pathname);

  // Login box.
  var trigger = $('a[role="button"][aria-controls]');
  var box = trigger && document.getElementById(trigger.getAttribute("aria-controls"));
  var oldHeader = document.getElementById("top_section");
  var logout = null;
  if (oldHeader) {
    var links = oldHeader.querySelectorAll("a[href]");
    for (var k = 0; k < links.length; k++) {
      var text = (links[k].textContent || "").replace(/\s+/g, " ").trim();
      if (/log\s*-?\s*out|sign\s*-?\s*out/i.test(text + " " + links[k].getAttribute("href"))) logout = links[k];
    }
  }
  if (trigger && logout) {
    // Logged in: the current site's own Log out link, in the new header.
    var out = document.createElement("a");
    out.href = logout.getAttribute("href");
    out.className = trigger.className;
    out.textContent = "Log out";
    trigger.parentNode.replaceChild(out, trigger);
    if (box) box.parentNode.removeChild(box);
  } else if (trigger && box) {
    var wrap = trigger.parentNode;
    var setOpen = function (open) {
      box.hidden = !open;
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        var first = box.querySelector("input:not([type=hidden])");
        if (first) first.focus({ preventScroll: true });
      }
    };
    trigger.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      setOpen(box.hidden);
    });
    trigger.addEventListener("keydown", function (e) {
      if (e.key !== " ") return;
      e.preventDefault();
      setOpen(box.hidden);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || box.hidden) return;
      setOpen(false);
      trigger.focus();
    });
    document.addEventListener("pointerdown", function (e) {
      if (!box.hidden && !wrap.contains(e.target)) setOpen(false);
    });
  }

  // Phones: the Search tab puts the cursor in the search box under the header.
  var tabs = $('nav[aria-label="Quick links"]');
  var searchTab = tabs && tabs.querySelector("button");
  if (searchTab)
    searchTab.addEventListener("click", function () {
      var q = document.getElementById("q-mobile");
      if (!q) return;
      window.scrollTo({ top: 0, behavior: "smooth" });
      q.focus({ preventScroll: true });
    });

  if (!onBasket) return;
  var cart = document.getElementById("cart");
  if (!cart) return;

  // The Quote tab is the page you're on.
  var quoteTab = tabs && tabs.querySelector('a[href$="/cart/cart.php"]');
  if (quoteTab) {
    quoteTab.setAttribute("aria-current", "page");
    quoteTab.classList.add("text-navy-900");
    var icon = quoteTab.querySelector("span");
    if (icon) icon.classList.add("bg-navy-100");
  }

  // How many products are in the basket, on the basket icons.
  var lines = cart.querySelectorAll(".cart_line");
  if (lines.length) {
    var icons = [];
    var headerBasket = $('header a[href$="/cart/cart.php"] span.relative');
    if (headerBasket) icons.push([headerBasket, "absolute -right-2.5 -top-2"]);
    var tabIcon = quoteTab && quoteTab.querySelector("span.relative");
    if (tabIcon) icons.push([tabIcon, "absolute right-2 -top-1"]);
    for (var b = 0; b < icons.length; b++) {
      var badge = document.createElement("span");
      badge.className =
        "grid min-w-5 place-items-center rounded-full bg-brand-red px-1.5 text-[11px] font-bold leading-5 text-white " + icons[b][1];
      badge.appendChild(document.createTextNode(String(lines.length)));
      var sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = lines.length === 1 ? " item" : " items";
      badge.appendChild(sr);
      icons[b][0].appendChild(badge);
    }
  }

  // Each product: its number on its own line, and a label on its Delete box.
  for (var n = 0; n < lines.length; n++) {
    var link = lines[n].querySelector(".cart_link");
    var name = "";
    if (link) {
      var br = link.querySelector("br");
      name = (br && br.previousSibling ? br.previousSibling.textContent : link.textContent || "").trim();
      if (br && br.nextSibling && br.nextSibling.nodeType === 3 && br.nextSibling.textContent.trim()) {
        var sku = document.createElement("span");
        sku.className = "tw-sku";
        sku.textContent = br.nextSibling.textContent.trim();
        link.replaceChild(sku, br.nextSibling);
        link.removeChild(br);
      }
    }
    var box2 = lines[n].querySelector('input[type="checkbox"]');
    if (box2 && !box2.closest("label")) {
      var label = document.createElement("label");
      label.className = "tw-remove";
      box2.parentNode.insertBefore(label, box2);
      label.appendChild(box2);
      label.appendChild(document.createTextNode("Remove"));
      if (name) box2.setAttribute("aria-label", "Remove " + name);
    }
  }
  if (lines.length) {
    var hint = document.createElement("p");
    hint.className = "tw-hint";
    hint.textContent = "To take a product out, tick Remove, then press Update Quote Basket.";
    var last = lines[lines.length - 1];
    last.parentNode.insertBefore(hint, last.nextSibling);
  }
})();
