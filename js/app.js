/* ==========================================================================
   Ember & Oak Coffee Roasters — Front-end interactions
   No backend: the cart persists in localStorage, orders and reservations
   are handled entirely in the browser.
   ========================================================================== */
(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const fmt = (cents) => currency.format(cents / 100);
  const pad2 = (value) => String(value).padStart(2, "0");
  const escapeHTML = (value = "") =>
    String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character]));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const STORAGE_KEY = "emberOakCartV1";

  /* ------------------------------------------------------------------------
     Catalog
     ------------------------------------------------------------------------ */
  const CATEGORY_LABELS = {
    espresso: "Espresso",
    brew: "Brew Bar",
    noncoffee: "Not Coffee",
    bakery: "Bakery",
  };

  const TAG_CLASSES = {
    Bestseller: "tag--hot",
    New: "tag--new",
    "Single Origin": "tag--dark",
    Vegan: "tag--green",
    Seasonal: "tag--gold",
  };

  const PRODUCTS = [
    {
      id: "ember-latte",
      name: "Ember Signature Latte",
      category: "espresso",
      price: 5.5,
      tags: ["Bestseller"],
      sizes: [{ label: "12 oz", delta: 0 }, { label: "16 oz", delta: 0.75 }],
      image: "assets/images/menu-ember-latte.jpg",
      alt: "A latte with leaf-shaped latte art in a white cup, surrounded by roasted coffee beans",
      description: "Double ristretto, velvety oat milk, house-made vanilla bean, and a whisper of cinnamon.",
      long: "Our house signature — balanced, gently sweet, and the drink we make most often for ourselves.",
    },
    {
      id: "velvet-flat-white",
      name: "Velvet Flat White",
      category: "espresso",
      price: 4.85,
      tags: [],
      sizes: [{ label: "8 oz", delta: 0 }, { label: "12 oz", delta: 0.6 }],
      image: "assets/images/menu-velvet-flat-white.jpg",
      alt: "A flat white with delicate latte art in a white cup on a wooden saucer",
      description: "Silky microfoam poured over a rich, chocolatey double shot.",
      long: "Made with our Oak Street espresso blend — notes of dark cocoa, toasted hazelnut, and brown sugar.",
    },
    {
      id: "honey-cinnamon-latte",
      name: "Honey Cinnamon Latte",
      category: "espresso",
      price: 5.25,
      tags: [],
      sizes: [{ label: "12 oz", delta: 0 }, { label: "16 oz", delta: 0.75 }],
      image: "assets/images/menu-honey-cinnamon-latte.jpg",
      alt: "Three honey cinnamon lattes in ceramic cups beside fresh greenery",
      description: "Local wildflower honey, Ceylon cinnamon, and a smooth double shot.",
      long: "Comfort in a cup, finished with a dusting of cinnamon and a drizzle of honey.",
    },
    {
      id: "iced-brown-sugar-latte",
      name: "Iced Brown Sugar Latte",
      category: "espresso",
      price: 5.75,
      tags: ["New"],
      sizes: [{ label: "16 oz", delta: 0 }, { label: "20 oz", delta: 0.75 }],
      image: "assets/images/menu-iced-brown-sugar-latte.jpg",
      alt: "An iced latte in a tall glass with swirls of milk and brown sugar syrup",
      description: "Slow-cooked brown sugar syrup, double shot, and cold milk over ice.",
      long: "We simmer our brown sugar syrup in-house for a deep molasses sweetness that plays beautifully against the espresso.",
    },
    {
      id: "yirgacheffe-pour-over",
      name: "Yirgacheffe Pour Over",
      category: "brew",
      price: 5.0,
      tags: ["Single Origin"],
      sizes: [{ label: "12 oz", delta: 0 }],
      image: "assets/images/menu-yirgacheffe-pour-over.jpg",
      alt: "A top-down view of black pour-over coffee in a white cup with golden crema",
      description: "Bright and floral, with notes of jasmine, white peach, and bergamot.",
      long: "Brewed by the cup with Ethiopia Yirgacheffe — washed, light-roasted, and ground fresh for every order.",
    },
    {
      id: "french-press",
      name: "French Press for Two",
      category: "brew",
      price: 8.5,
      tags: [],
      sizes: [],
      image: "assets/images/menu-french-press.jpg",
      alt: "A French press and two cups of coffee on a wooden table beside a sunny window",
      description: "A generous 24 oz press of our rotating single origin. Made for sharing.",
      long: "Steeped for four minutes and brought to your table with two cups. Ask your barista what is in the press today.",
    },
    {
      id: "maple-cold-brew",
      name: "Maple Cream Cold Brew",
      category: "brew",
      price: 4.75,
      tags: ["Vegan"],
      sizes: [{ label: "16 oz", delta: 0 }, { label: "20 oz", delta: 0.75 }],
      image: "assets/images/menu-maple-cold-brew.jpg",
      alt: "An iced cold brew in a tall glass with cream swirling through it",
      description: "Steeped for 18 hours, then topped with maple-sweetened oat cream.",
      long: "Smooth, low-acid, and just sweet enough. Made with our house oat cream and real maple syrup.",
    },
    {
      id: "whole-bean-bag",
      name: "Yirgacheffe Whole Bean",
      category: "brew",
      price: 19.0,
      tags: ["Single Origin"],
      sizes: [],
      unit: "12 oz bag",
      image: "assets/images/menu-whole-bean-bag.jpg",
      alt: "A close-up of glossy dark-roasted coffee beans",
      description: "A 12 oz bag of this week's pour-over: jasmine, peach, and honey.",
      long: "Roasted in small batches every Tuesday and Friday. Whole bean only — we'll gladly grind it for you at the counter.",
    },
    {
      id: "matcha-latte",
      name: "Ceremonial Matcha Latte",
      category: "noncoffee",
      price: 5.1200,
      tags: ["Vegan"],
      sizes: [{ label: "12 oz", delta: 0 }, { label: "16 oz", delta: 0.75 }],
      image: "assets/images/menu-matcha-latte.jpg",
      alt: "A vibrant green matcha latte with latte art in a white cup",
      description: "Stone-ground ceremonial matcha whisked with creamy oat milk.",
      long: "First-harvest, shade-grown matcha whisked by hand for a smooth, never-bitter cup with grassy sweetness.",
    },
    {
      id: "chai-latte",
      name: "Spiced Chai Latte",
      category: "noncoffee",
      price: 5.25,
      tags: [],
      sizes: [{ label: "12 oz", delta: 0 }, { label: "16 oz", delta: 0.75 }],
      image: "assets/images/menu-chai-latte.jpg",
      alt: "A spiced chai latte with a dusting of cinnamon in a white cup",
      description: "House-brewed masala chai with cardamom, clove, and cracked black pepper.",
      long: "We simmer whole spices and Assam tea each morning, then finish with steamed milk and a touch of honey.",
    },
    {
      id: "hot-chocolate",
      name: "Dark Hot1 Chocolate",
      category: "noncoffee",
      price: 4.95,
      tags: [],
      sizes: [{ label: "12 oz", delta: 0 }, { label: "16 oz", delta: 0.75 }],
      image: "assets/images/menu-hot-chocolate.jpg",
      alt: "A mug of rich dark hot chocolate with a dusting of cocoa on a saucer",
      description: "70% single-origin cocoa melted into steamed milk, topped with cocoa dust.",
      long: "Rich but never cloying. Made with Ecuadorian dark chocolate and your choice of milk.",
    },
    {
      id: "citrus-tea",
      name: "Citrus Cold Brew Tea",
      category: "noncoffee",
      price: 4.5,
      tags: ["Vegan"],
      sizes: [{ label: "16 oz", delta: 0 }],
      image: "assets/images/menu-citrus-tea.jpg",
      alt: "A glass of iced citrus tea with an orange slice and a sprig of rosemary",
      description: "Ceylon black tea cold-steeped with orange peel and a touch of raw sugar.",
      long: "Bright, lightly sweet, and seriously refreshing — our most-ordered non-coffee sip when the sun comes out.",
    },
    {
      id: "butter-croissant",
      name: "Butter Croissant",
      category: "bakery",
      price: 3.95,
      tags: [],
      sizes: [],
      image: "assets/images/menu-butter-croissant.jpg",
      alt: "Golden, flaky butter croissants dusted with flour",
      description: "Laminated for 72 hours with cultured European butter. Baked at dawn.",
      long: "Shatteringly crisp outside, honeycomb-soft inside. Ask us to warm it — it's worth the two-minute wait.",
    },
    {
      id: "cinnamon-roll",
      name: "Cinnamon Morning Roll",
      category: "bakery",
      price: 4.5,
      tags: ["Bestseller"],
      sizes: [],
      image: "assets/images/menu-cinnamon-roll.jpg",
      alt: "Freshly baked cinnamon rolls topped with white icing",
      description: "Soft brioche swirled with Saigon cinnamon and vanilla cream-cheese glaze.",
      long: "Baked in small trays every morning and glazed while still warm. They usually sell out by early afternoon.",
    },
    {
      id: "chocolate-chip-cookie",
      name: "Chocolate Chunk Cookie",
      category: "bakery",
      price: 3.26,
      tags: [],
      sizes: [],
      image: "assets/images/menu-chocolate-chip-cookie.jpg",
      alt: "Chocolate chunk cookies with melty dark chocolate and flaky salt",
      description: "Brown-butter dough, dark chocolate chunks, and flaky sea salt.",
      long: "Crisp at the edges, soft in the middle, and finished with a pinch of Maldon salt.",
    },
    {
      id: "raspberry-cake",
      name: "Raspberry Cloud Cake",
      category: "bakery",
      price: 6.25,
      tags: ["Seasonal"],
      sizes: [],
      image: "assets/images/menu-raspberry-cake.jpg",
      alt: "A slice of layered vanilla cake with raspberry jam and fresh raspberries",
      description: "Vanilla sponge, tart raspberry jam, and whipped mascarpone.",
      long: "A light, bright slice layered with raspberries from a family farm in the Willamette Valley.",
    },
  ];

  const PRODUCT_MAP = new Map(PRODUCTS.map((product) => [product.id, product]));

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  let cart = loadCart();
  let activeFilter = "all";
  let modalProductId = null;
  let modalSizeIndex = 0;
  let modalQty = 1;
  let tipRate = 0;
  let activeOverlay = null;
  let overlayReturnFocus = null;

  /* ------------------------------------------------------------------------
     Storage
     ------------------------------------------------------------------------ */
  function storageGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* Storage unavailable (private mode, blocked cookies) — cart still works in memory. */
    }
  }

  /* ------------------------------------------------------------------------
     Cart logic
     ------------------------------------------------------------------------ */
  function normalizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    const result = [];
    raw.forEach((entry) => {
      if (!entry || typeof entry !== "object") return;
      const product = PRODUCT_MAP.get(entry.id);
      if (!product) return;
      let size = "";
      if (product.sizes && product.sizes.length) {
        size = product.sizes.some((option) => option.label === entry.size) ? entry.size : product.sizes[0].label;
      }
      const qty = Math.max(1, Math.min(99, parseInt(entry.qty, 10) || 1));
      const existing = result.find((item) => item.id === product.id && item.size === size);
      if (existing) existing.qty = Math.min(99, existing.qty + qty);
      else result.push({ id: product.id, size, qty });
    });
    return result;
  }

  function loadCart() {
    return normalizeCart(storageGet(STORAGE_KEY, []));
  }

  function saveCart() {
    storageSet(STORAGE_KEY, cart);
  }

  function getUnitPriceCents(item) {
    const product = PRODUCT_MAP.get(item.id);
    if (!product) return 0;
    let delta = 0;
    if (product.sizes && product.sizes.length) {
      const size = product.sizes.find((option) => option.label === item.size) || product.sizes[0];
      delta = size.delta || 0;
    }
    return Math.round(product.price * 100) + Math.round(delta * 100);
  }

  function cartCount() {
    return cart.reduce((total, item) => total + item.qty, 0);
  }

  function cartSubtotalCents() {
    return cart.reduce((total, item) => total + getUnitPriceCents(item) * item.qty, 0);
  }

  function itemLabel(item) {
    const product = PRODUCT_MAP.get(item.id);
    if (!product) return "";
    return item.size ? `${product.name} (${item.size})` : product.name;
  }

  function addToCart(id, size, qty = 1, options = {}) {
    const product = PRODUCT_MAP.get(id);
    if (!product) return;
    let sizeLabel = "";
    if (product.sizes && product.sizes.length) {
      sizeLabel = product.sizes.some((option) => option.label === size) ? size : product.sizes[0].label;
    }
    const amount = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));
    const existing = cart.find((item) => item.id === id && item.size === sizeLabel);
    if (existing) existing.qty = Math.min(99, existing.qty + amount);
    else cart.push({ id, size: sizeLabel, qty: amount });

    saveCart();
    renderCart();
    bumpCartBadge();

    if (options.open) {
      openOverlay("cartDrawer");
    } else if (!options.silent) {
      showToast(`${product.name}${sizeLabel ? ` (${sizeLabel})` : ""} added to your order`, {
        actionLabel: "View order",
        onAction: () => openOverlay("cartDrawer"),
      });
    }
  }

  function bumpCartBadge(animate = true) {
    const badge = $("#cartCount");
    if (!badge || !animate) return;
    badge.classList.remove("is-bump");
    void badge.offsetWidth;
    badge.classList.add("is-bump");
  }

  function renderCart() {
    const count = cartCount();
    const badge = $("#cartCount");
    if (badge) badge.textContent = String(count);

    const cartButton = $("#cartOpenBtn");
    if (cartButton) cartButton.setAttribute("aria-label", `Open your order, ${count} ${count === 1 ? "item" : "items"}`);

    const body = $("#cartBody");
    const foot = $("#cartFoot");
    if (!body || !foot) return;

    if (!cart.length) {
      body.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty__icon" aria-hidden="true"><svg><use href="#icon-cup"/></svg></span>
          <h3>Your cup is empty</h3>
          <p>Add a drink or a pastry from the menu and we'll have it waiting at the bar.</p>
          <button class="btn btn--primary" type="button" id="cartBrowseBtn">Browse the menu <svg aria-hidden="true"><use href="#icon-arrow"/></svg></button>
        </div>`;
      foot.innerHTML = "";
      foot.hidden = true;
      return;
    }

    foot.hidden = false;
    body.innerHTML = `<ul class="cart-list">${cart.map((item, index) => {
      const product = PRODUCT_MAP.get(item.id);
      const unitCents = getUnitPriceCents(item);
      const lineCents = unitCents * item.qty;
      const metaParts = [];
      if (item.size) metaParts.push(item.size);
      else metaParts.push(CATEGORY_LABELS[product.category]);
      if (product.unit) metaParts.push(product.unit);
      metaParts.push(`${fmt(unitCents)} each`);
      return `
        <li class="cart-item">
          <img class="cart-item__img" src="${product.image}" alt="" width="76" height="76" loading="lazy" decoding="async">
          <div class="cart-item__info">
            <div class="cart-item__top">
              <p class="cart-item__name">${product.name}</p>
              <button class="cart-item__remove" type="button" data-cart-action="remove" data-index="${index}" aria-label="Remove ${product.name} from your order"><svg aria-hidden="true"><use href="#icon-trash"/></svg></button>
            </div>
            <p class="cart-item__meta">${metaParts.join(" · ")}</p>
            <div class="cart-item__bottom">
              <div class="qty" role="group" aria-label="Quantity for ${product.name}">
                <button type="button" data-cart-action="dec" data-index="${index}" aria-label="Decrease quantity of ${product.name}"><svg aria-hidden="true"><use href="#icon-minus"/></svg></button>
                <span aria-live="polite">${item.qty}</span>
                <button type="button" data-cart-action="inc" data-index="${index}" aria-label="Increase quantity of ${product.name}"><svg aria-hidden="true"><use href="#icon-plus"/></svg></button>
              </div>
              <span class="cart-item__price">${fmt(lineCents)}</span>
            </div>
          </div>
        </li>`;
    }).join("")}</ul>`;

    const subtotal = cartSubtotalCents();
    foot.innerHTML = `
      <div class="cart-summary"><span>Subtotal</span><strong>${fmt(subtotal)}</strong></div>
      <p class="cart-foot__note"><svg aria-hidden="true"><use href="#icon-clock"/></svg> Pickup at 214 Alder St · Ready in 15–20 min</p>
      <button class="btn btn--primary btn--lg btn--block" type="button" id="checkoutBtn">Checkout · ${fmt(subtotal)} <svg aria-hidden="true"><use href="#icon-arrow"/></svg></button>
      <p class="cart-foot__tax">No sales tax in Oregon · Pay at pickup</p>`;
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  function showToast(message, options = {}) {
    const stack = $("#toastStack");
    if (!stack) return;

    const toast = document.createElement("div");
    toast.className = "toast";

    const icon = document.createElement("span");
    icon.className = "toast__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = '<svg><use href="#icon-check"/></svg>';

    const text = document.createElement("span");
    text.className = "toast__msg";
    text.textContent = message;

    toast.append(icon, text);

    let timer = null;
    const dismiss = () => {
      if (!toast.isConnected) return;
      window.clearTimeout(timer);
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 300);
    };

    if (options.actionLabel && typeof options.onAction === "function") {
      const action = document.createElement("button");
      action.type = "button";
      action.className = "toast__action";
      action.textContent = options.actionLabel;
      action.addEventListener("click", () => {
        dismiss();
        options.onAction();
      });
      toast.appendChild(action);
    }

    while (stack.children.length >= 2) stack.firstElementChild.remove();
    stack.appendChild(toast);
    timer = window.setTimeout(dismiss, options.duration || 3400);
  }

  /* ------------------------------------------------------------------------
     Overlay manager (drawer, modals, mobile nav)
     ------------------------------------------------------------------------ */
  function getDialog(overlay) {
    return overlay.querySelector('[role="dialog"]') || overlay;
  }

  function getFocusable(container) {
    const selector = [
      "a[href]",
      "button:not([disabled])",
      'input:not([disabled]):not([type="hidden"])',
      "select:not([disabled])",
      "textarea:not([disabled])",
      '[tabindex]:not([tabindex="-1"])',
    ].join(", ");
    return $$(selector, container).filter((node) =>
      node.getClientRects().length > 0 &&
      window.getComputedStyle(node).visibility !== "hidden" &&
      !node.closest("[hidden]") &&
      !node.closest("[inert]")
    );
  }

  function openOverlay(id, options = {}) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    if (activeOverlay === overlay) return;

    if (activeOverlay) {
      activeOverlay.classList.remove("is-open");
      activeOverlay.setAttribute("aria-hidden", "true");
      activeOverlay.inert = true;
      activeOverlay.setAttribute("inert", "");
      if (options.returnFocus) overlayReturnFocus = options.returnFocus;
    } else {
      overlayReturnFocus = options.returnFocus || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    }

    activeOverlay = overlay;
    overlay.inert = false;
    overlay.removeAttribute("inert");
    overlay.setAttribute("aria-hidden", "false");
    overlay.classList.add("is-open");
    document.body.classList.add("no-scroll");
    overlay.scrollTop = 0;

    if (id === "mobileNav") {
      const toggle = $("#navToggle");
      if (toggle) toggle.setAttribute("aria-expanded", "true");
    }

    const dialog = getDialog(overlay);
    const focusDialog = () => {
      if (activeOverlay !== overlay) return;
      const focusable = getFocusable(dialog);
      const target = dialog.querySelector("[data-autofocus]") || focusable[0] || dialog;
      target.focus({ preventScroll: true });
    };
    // Focus right away (visibility switches immediately when .is-open is added),
    // then re-assert on the next frame in case layout was still settling.
    focusDialog();
    window.requestAnimationFrame(focusDialog);
  }

  function closeOverlay(restoreFocus = true) {
    if (!activeOverlay) return;
    const overlay = activeOverlay;
    activeOverlay = null;

    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    overlay.inert = true;
    overlay.setAttribute("inert", "");
    document.body.classList.remove("no-scroll");

    if (overlay.id === "mobileNav") {
      const toggle = $("#navToggle");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }

    if (restoreFocus) {
      const target = overlayReturnFocus && document.contains(overlayReturnFocus) ? overlayReturnFocus : $("#cartOpenBtn");
      if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
    }
  }

  function scrollToId(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  }

  function initOverlayKeyboard() {
    document.addEventListener("keydown", (event) => {
      if (!activeOverlay) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeOverlay();
        return;
      }

      if (event.key !== "Tab") return;
      const dialog = getDialog(activeOverlay);
      const focusable = getFocusable(dialog);

      if (!focusable.length) {
        event.preventDefault();
        dialog.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;

      if (event.shiftKey) {
        if (current === first || current === dialog || !dialog.contains(current)) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (current === last || !dialog.contains(current)) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Menu
     ------------------------------------------------------------------------ */
  function tagMarkup(product) {
    if (!product.tags || !product.tags.length) return "";
    const tag = product.tags[0];
    return `<span class="menu-card__tag"><span class="tag ${TAG_CLASSES[tag] || "tag--dark"}">${tag}</span></span>`;
  }

  function productCardHTML(product, index) {
    return `
      <article class="menu-card" style="--i:${index}">
        <button class="menu-card__media" type="button" data-open-product="${product.id}" aria-label="View details for ${product.name}">
          <img src="${product.image}" alt="${product.alt}" width="700" height="525" loading="lazy" decoding="async">
          ${tagMarkup(product)}
          <span class="menu-card__view" aria-hidden="true"><svg><use href="#icon-arrow-up-right"/></svg></span>
        </button>
        <div class="menu-card__body">
          <div class="menu-card__meta">
            <span class="menu-card__cat">${CATEGORY_LABELS[product.category]}</span>
            <span class="menu-card__price">${fmt(Math.round(product.price * 100))}</span>
          </div>
          <h3 class="menu-card__title">
            <button class="menu-card__title-btn" type="button" data-open-product="${product.id}">${product.name}</button>
          </h3>
          <p class="menu-card__desc">${product.description}</p>
          <button class="menu-card__add" type="button" data-add="${product.id}" aria-label="Add ${product.name} to order">
            <span>Add to order</span>
            <span class="add-icon" aria-hidden="true"><svg><use href="#icon-plus"/></svg></span>
          </button>
        </div>
      </article>`;
  }

  function renderMenu() {
    const grid = $("#menuGrid");
    if (!grid) return;
    const items = activeFilter === "all" ? PRODUCTS : PRODUCTS.filter((product) => product.category === activeFilter);
    grid.innerHTML = items.map((product, index) => productCardHTML(product, index)).join("");

    const status = $("#menuStatus");
    if (status) {
      const label = activeFilter === "all" ? "" : ` in ${CATEGORY_LABELS[activeFilter]}`;
      status.textContent = `Showing ${items.length} ${items.length === 1 ? "item" : "items"}${label}.`;
    }
  }

  function setFilter(filter, scrollTab = false) {
    if (filter !== "all" && !CATEGORY_LABELS[filter]) return;
    activeFilter = filter;
    $$(".menu-tab").forEach((tab) => {
      const isActive = tab.dataset.filter === filter;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-pressed", String(isActive));
      if (isActive && scrollTab) {
        const tabs = tab.parentElement;
        if (tabs && tabs.scrollWidth > tabs.clientWidth) {
          tabs.scrollTo({
            left: Math.max(0, tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2),
            behavior: prefersReducedMotion ? "auto" : "smooth",
          });
        }
      }
    });
    renderMenu();
  }

  function initMenu() {
    const grid = $("#menuGrid");
    if (!grid) return;

    const counts = { all: PRODUCTS.length };
    Object.keys(CATEGORY_LABELS).forEach((category) => {
      counts[category] = PRODUCTS.filter((product) => product.category === category).length;
    });
    $$("[data-count]").forEach((element) => {
      element.textContent = String(counts[element.dataset.count] ?? "");
    });

    $$(".menu-tab").forEach((tab) => {
      tab.addEventListener("click", () => setFilter(tab.dataset.filter, true));
    });

    const jumpButton = $("[data-jump-filter]");
    if (jumpButton) {
      jumpButton.addEventListener("click", () => {
        setFilter(jumpButton.dataset.jumpFilter, true);
        scrollToId("menu");
      });
    }

    renderMenu();
  }

  /* ------------------------------------------------------------------------
     Product modal
     ------------------------------------------------------------------------ */
  function updateProductModal() {
    const product = PRODUCT_MAP.get(modalProductId);
    if (!product) return;

    let deltaCents = 0;
    let sizeLabel = "";
    if (product.sizes && product.sizes.length) {
      const size = product.sizes[modalSizeIndex] || product.sizes[0];
      deltaCents = Math.round((size.delta || 0) * 100);
      sizeLabel = size.label;
    }
    const unitCents = Math.round(product.price * 100) + deltaCents;
    const totalCents = unitCents * modalQty;

    const priceEl = $("#productPrice");
    if (priceEl) priceEl.textContent = sizeLabel ? `${fmt(unitCents)} · ${sizeLabel}` : fmt(unitCents);

    const qtyEl = $("#productQty");
    if (qtyEl) qtyEl.textContent = String(modalQty);

    const dec = $("#productQtyDec");
    const inc = $("#productQtyInc");
    if (dec) dec.disabled = modalQty <= 1;
    if (inc) inc.disabled = modalQty >= 20;

    const addButton = $("#productAddBtn");
    if (addButton) addButton.textContent = `Add to order · ${fmt(totalCents)}`;
  }

  function openProduct(id) {
    const product = PRODUCT_MAP.get(id);
    if (!product) return;

    modalProductId = id;
    modalSizeIndex = 0;
    modalQty = 1;

    const image = $("#productImage");
    if (image) {
      image.src = product.image;
      image.alt = product.alt;
    }

    const category = $("#productCategory");
    if (category) {
      category.textContent = `${CATEGORY_LABELS[product.category]}${product.tags && product.tags[0] ? ` · ${product.tags[0]}` : ""}`;
    }

    const title = $("#productTitle");
    if (title) title.textContent = product.name;

    const description = $("#productDesc");
    if (description) description.textContent = `${product.description} ${product.long || ""}`.trim();

    const sizesEl = $("#productSizes");
    if (sizesEl) {
      if (product.sizes && product.sizes.length > 1) {
        sizesEl.hidden = false;
        sizesEl.innerHTML = `
          <span class="label" id="sizeLabel">Choose a size</span>
          <div class="size-options" role="radiogroup" aria-labelledby="sizeLabel">
            ${product.sizes.map((size, index) => `
              <span class="size-option">
                <input type="radio" name="productSize" id="productSize-${index}" value="${index}" ${index === 0 ? "checked" : ""}>
                <label for="productSize-${index}">${size.label}${size.delta ? ` · +${fmt(Math.round(size.delta * 100))}` : ""}</label>
              </span>`).join("")}
          </div>`;
      } else {
        sizesEl.hidden = true;
        sizesEl.innerHTML = "";
      }
    }

    updateProductModal();
    openOverlay("productModal");
  }

  function initProductModal() {
    const dec = $("#productQtyDec");
    const inc = $("#productQtyInc");
    const sizes = $("#productSizes");
    const addButton = $("#productAddBtn");

    if (dec) dec.addEventListener("click", () => {
      modalQty = Math.max(1, modalQty - 1);
      updateProductModal();
    });

    if (inc) inc.addEventListener("click", () => {
      modalQty = Math.min(20, modalQty + 1);
      updateProductModal();
    });

    if (sizes) sizes.addEventListener("change", (event) => {
      const input = event.target.closest('input[name="productSize"]');
      if (!input) return;
      modalSizeIndex = Number(input.value) || 0;
      updateProductModal();
    });

    if (addButton) addButton.addEventListener("click", () => {
      const product = PRODUCT_MAP.get(modalProductId);
      if (!product) return;
      const sizeLabel = product.sizes && product.sizes.length ? product.sizes[modalSizeIndex].label : "";
      addToCart(product.id, sizeLabel, modalQty, { open: true, silent: true });
    });
  }

  /* ------------------------------------------------------------------------
     Cart drawer
     ------------------------------------------------------------------------ */
  function initCartDrawer() {
    const drawer = $("#cartDrawer");
    if (!drawer) return;

    drawer.addEventListener("click", (event) => {
      if (event.target.closest("#cartBrowseBtn")) {
        closeOverlay();
        scrollToId("menu");
        return;
      }

      if (event.target.closest("#checkoutBtn")) {
        openCheckout();
        return;
      }

      const actionButton = event.target.closest("[data-cart-action]");
      if (!actionButton) return;

      const index = Number(actionButton.dataset.index);
      const action = actionButton.dataset.cartAction;
      if (!cart[index]) return;

      if (action === "inc") {
        cart[index].qty = Math.min(99, cart[index].qty + 1);
      } else if (action === "dec") {
        cart[index].qty -= 1;
        if (cart[index].qty <= 0) cart.splice(index, 1);
      } else if (action === "remove") {
        cart.splice(index, 1);
      }

      saveCart();
      renderCart();
      bumpCartBadge(false);

      if (activeOverlay === drawer) {
        const nextFocus =
          (action !== "remove" && cart[index] && drawer.querySelector(`[data-cart-action="${action}"][data-index="${index}"]`)) ||
          drawer.querySelector("[data-close-overlay]");
        if (nextFocus) nextFocus.focus({ preventScroll: true });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Form field helpers
     ------------------------------------------------------------------------ */
  function setFieldError(form, fieldName, message) {
    const field = form.querySelector(`[data-field="${fieldName}"]`);
    if (!field) return;
    field.classList.add("has-error");
    const errorEl = field.querySelector(".field__error");
    if (errorEl) errorEl.textContent = message;
    const control = field.querySelector("input, select, textarea");
    if (control) control.setAttribute("aria-invalid", "true");
  }

  function clearFieldError(field) {
    field.classList.remove("has-error");
    const control = field.querySelector("input, select, textarea");
    if (control) control.removeAttribute("aria-invalid");
    const errorEl = field.querySelector(".field__error");
    if (errorEl) errorEl.textContent = "";
  }

  function clearFormErrors(form) {
    $$(".field.has-error", form).forEach(clearFieldError);
  }

  /* ------------------------------------------------------------------------
     Checkout
     ------------------------------------------------------------------------ */
  const PICKUP_LABELS = {
    asap: "As soon as possible (15–20 min)",
    "30": "In about 30 minutes",
    "60": "In about 1 hour",
    "120": "In about 2 hours",
  };

  function updateCheckoutTotals() {
    const subtotal = cartSubtotalCents();
    const tip = Math.round(subtotal * tipRate);
    const total = subtotal + tip;

    const tipEl = $("#checkoutTip");
    if (tipEl) tipEl.textContent = fmt(tip);
    const totalEl = $("#checkoutTotal");
    if (totalEl) totalEl.textContent = fmt(total);
    const submitEl = $("#checkoutSubmitTotal");
    if (submitEl) submitEl.textContent = fmt(total);
  }

  function renderCheckout() {
    const content = $("#checkoutContent");
    if (!content) return;

    const subtotal = cartSubtotalCents();
    const itemsHTML = cart.map((item) => {
      const product = PRODUCT_MAP.get(item.id);
      const lineCents = getUnitPriceCents(item) * item.qty;
      return `
        <div class="summary-item">
          <span class="summary-item__name">${item.qty}× ${product.name}${item.size ? `<em>${item.size}</em>` : ""}</span>
          <strong>${fmt(lineCents)}</strong>
        </div>`;
    }).join("");

    content.innerHTML = `
      <div class="checkout-head">
        <p class="eyebrow eyebrow--tight">Pickup order</p>
        <h2 id="checkoutTitle">Almost there.</h2>
        <p>Tell us who's picking up and when. We'll have it waiting at the bar.</p>
      </div>
      <div class="checkout-grid">
        <form class="checkout-form" id="checkoutForm" novalidate>
          <div class="form-grid">
            <div class="field" data-field="name">
              <label for="coName">Name</label>
              <input type="text" id="coName" name="name" autocomplete="name" placeholder="Your name" aria-describedby="coNameErr">
              <p class="field__error" id="coNameErr"></p>
            </div>
            <div class="field" data-field="phone">
              <label for="coPhone">Phone</label>
              <input type="tel" id="coPhone" name="phone" autocomplete="tel" inputmode="tel" placeholder="(503) 555-0123" aria-describedby="coPhoneErr">
              <p class="field__error" id="coPhoneErr"></p>
            </div>
            <div class="field field--full" data-field="pickup">
              <label for="coPickup">Pickup time</label>
              <div class="select-wrap">
                <select id="coPickup" name="pickup">
                  <option value="asap">As soon as possible (15–20 min)</option>
                  <option value="30">In about 30 minutes</option>
                  <option value="60">In about 1 hour</option>
                  <option value="120">In about 2 hours</option>
                </select>
              </div>
            </div>
            <div class="field field--full" data-field="notes">
              <label for="coNotes">Notes <span class="optional">(optional)</span></label>
              <textarea id="coNotes" name="notes" rows="2" placeholder="Allergies, swaps, extra hot — anything we should know?"></textarea>
            </div>
          </div>

          <div class="tip-row">
            <span class="label" id="tipLabel">Add a tip for the bar</span>
            <div class="tip-options" role="group" aria-labelledby="tipLabel">
              <button class="tip-btn is-active" type="button" data-tip="0" aria-pressed="true">None</button>
              <button class="tip-btn" type="button" data-tip="0.10" aria-pressed="false">10%</button>
              <button class="tip-btn" type="button" data-tip="0.15" aria-pressed="false">15%</button>
              <button class="tip-btn" type="button" data-tip="0.20" aria-pressed="false">20%</button>
            </div>
          </div>

          <div class="pay-note">
            <svg aria-hidden="true"><use href="#icon-bag"/></svg>
            <span><strong>Pay at pickup.</strong> Card or cash at the counter. Oregon has no sales tax, so the total you see is the total you pay.</span>
          </div>

          <button class="btn btn--primary btn--lg btn--block checkout-submit" type="submit" id="placeOrderBtn">
            Place pickup order · <span id="checkoutSubmitTotal">${fmt(subtotal)}</span> <svg aria-hidden="true"><use href="#icon-arrow"/></svg>
          </button>
        </form>

        <aside class="checkout-summary" aria-label="Order summary">
          <h3>Your order</h3>
          <div class="summary-items">${itemsHTML}</div>
          <div class="summary-row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
          <div class="summary-row"><span>Tip</span><span id="checkoutTip">${fmt(0)}</span></div>
          <div class="summary-row summary-row--total"><span>Total</span><strong id="checkoutTotal">${fmt(subtotal)}</strong></div>
        </aside>
      </div>`;
  }

  function openCheckout() {
    if (!cart.length) return;
    tipRate = 0;
    renderCheckout();
    const cartButton = $("#cartOpenBtn");
    openOverlay("checkoutModal", { returnFocus: cartButton || overlayReturnFocus });
  }

  function renderCheckoutSuccess(order) {
    const content = $("#checkoutContent");
    if (!content) return;

    const firstName = order.name.split(/\s+/)[0] || order.name;
    const itemsHTML = order.items.map((item) => `
      <div class="summary-item">
        <span class="summary-item__name">${item.qty}× ${escapeHTML(item.name)}</span>
        <strong>${fmt(item.lineCents)}</strong>
      </div>`).join("");

    const tipRow = order.tip > 0
      ? `<div class="summary-row"><span>Tip${order.tipRate ? ` (${Math.round(order.tipRate * 100)}%)` : ""}</span><span>${fmt(order.tip)}</span></div>`
      : "";
    const notesHTML = order.notes
      ? `<p class="success-notes"><span>Notes</span>${escapeHTML(order.notes)}</p>`
      : "";

    content.innerHTML = `
      <div class="checkout-success">
        <div class="success-icon" aria-hidden="true"><svg><use href="#icon-check"/></svg></div>
        <p class="eyebrow eyebrow--tight eyebrow--center">Order in</p>
        <h2 id="checkoutTitle">You're all set, ${escapeHTML(firstName)}!</h2>
        <div class="order-number"><svg aria-hidden="true"><use href="#icon-flame"/></svg> Order ${order.number}</div>
        <p class="checkout-success__lead">Your order will be waiting at <strong>214 Alder Street</strong> — pickup: <strong>${order.pickupLabel}</strong>. Pay at the counter when you arrive.</p>

        <div class="checkout-success__box">
          <div class="success-meta">
            <div><span>Pickup</span><strong>${order.pickupLabel}</strong></div>
            <div><span>Name</span><strong>${escapeHTML(order.name)}</strong></div>
          </div>
          <div class="summary-items">${itemsHTML}</div>
          <div class="summary-row"><span>Subtotal</span><span>${fmt(order.subtotal)}</span></div>
          ${tipRow}
          <div class="summary-row summary-row--total"><span>Total</span><strong>${fmt(order.total)}</strong></div>
          ${notesHTML}
        </div>

        <p class="demo-note">Demo mode: this is a front-end-only site, so no payment was taken and no order was sent to the café. In a live shop, your order would now be at the bar.</p>
        <button class="btn btn--primary btn--lg" type="button" data-close-overlay>Done</button>
      </div>`;

    const overlay = $("#checkoutModal");
    if (overlay) overlay.scrollTop = 0;
    const focusDone = () => {
      const done = content.querySelector("[data-close-overlay]");
      if (done && activeOverlay === overlay) done.focus({ preventScroll: true });
    };
    focusDone();
    window.requestAnimationFrame(focusDone);
  }

  function handlePlaceOrder() {
    const form = $("#checkoutForm");
    if (!form) return;

    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const pickupValue = form.elements.pickup.value;
    const notes = form.elements.notes.value.trim();

    clearFormErrors(form);
    const errors = {};
    if (name.length < 2) errors.name = "Please enter your name.";
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) errors.phone = "Enter a phone number we can reach you at.";

    const errorKeys = Object.keys(errors);
    if (errorKeys.length) {
      errorKeys.forEach((key) => setFieldError(form, key, errors[key]));
      const firstInvalid = form.querySelector(`[data-field="${errorKeys[0]}"] input, [data-field="${errorKeys[0]}"] select`);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const subtotal = cartSubtotalCents();
    const tip = Math.round(subtotal * tipRate);
    const order = {
      number: `EO-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      phone,
      pickupLabel: PICKUP_LABELS[pickupValue] || PICKUP_LABELS.asap,
      notes,
      items: cart.map((item) => ({
        name: itemLabel(item),
        qty: item.qty,
        lineCents: getUnitPriceCents(item) * item.qty,
      })),
      subtotal,
      tip,
      tipRate,
      total: subtotal + tip,
    };

    renderCheckoutSuccess(order);

    cart = [];
    saveCart();
    renderCart();
  }

  function initCheckout() {
    const content = $("#checkoutContent");
    if (!content) return;

    content.addEventListener("click", (event) => {
      const tipButton = event.target.closest(".tip-btn");
      if (!tipButton) return;
      tipRate = Number(tipButton.dataset.tip) || 0;
      $$(".tip-btn", content).forEach((button) => {
        const isActive = button === tipButton;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
      updateCheckoutTotals();
    });

    content.addEventListener("input", (event) => {
      const field = event.target.closest(".field.has-error");
      if (field) clearFieldError(field);
    });

    content.addEventListener("submit", (event) => {
      if (event.target.id !== "checkoutForm") return;
      event.preventDefault();
      handlePlaceOrder();
    });
  }

  /* ------------------------------------------------------------------------
     Testimonials slider
     ------------------------------------------------------------------------ */
  function initTestimonials() {
    const root = $("#testimonials");
    if (!root) return;

    const slides = $$(".t-slide", root);
    const dotsWrap = $("#tDots");
    const prevButton = $("#tPrev");
    const nextButton = $("#tNext");
    const countEl = $("#tCount");
    if (!slides.length || !dotsWrap) return;

    let index = 0;
    let timer = null;

    slides.forEach((slide, slideIndex) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "t-dot";
      dot.setAttribute("aria-label", `Show testimonial ${slideIndex + 1} of ${slides.length}`);
      dot.addEventListener("click", () => {
        go(slideIndex);
        restart();
      });
      dotsWrap.appendChild(dot);
    });
    const dots = $$(".t-dot", dotsWrap);

    function go(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === index;
        slide.classList.toggle("is-active", isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
        slide.toggleAttribute("inert", !isActive);
        slide.inert = !isActive;
      });
      dots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === index;
        dot.classList.toggle("is-active", isActive);
        if (isActive) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      if (countEl) countEl.textContent = `${pad2(index + 1)} / ${pad2(slides.length)}`;
    }

    function next() {
      go(index + 1);
    }

    function prev() {
      go(index - 1);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function start() {
      if (prefersReducedMotion || timer) return;
      timer = window.setInterval(() => go(index + 1), 6500);
    }

    function restart() {
      stop();
      start();
    }

    if (prevButton) prevButton.addEventListener("click", () => {
      prev();
      restart();
    });
    if (nextButton) nextButton.addEventListener("click", () => {
      next();
      restart();
    });

    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", (event) => {
      if (!root.contains(event.relatedTarget)) start();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    // Touch swipe
    const viewport = $(".testimonial__viewport", root);
    if (viewport) {
      let startX = null;
      let startY = null;
      viewport.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse") return;
        startX = event.clientX;
        startY = event.clientY;
      });
      viewport.addEventListener("pointerup", (event) => {
        if (startX === null) return;
        const deltaX = event.clientX - startX;
        const deltaY = event.clientY - startY;
        startX = null;
        startY = null;
        if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
          if (deltaX < 0) next();
          else prev();
          restart();
        }
      });
      viewport.addEventListener("pointercancel", () => {
        startX = null;
        startY = null;
      });
    }

    go(0);
    start();
  }

  /* ------------------------------------------------------------------------
     Reservations
     ------------------------------------------------------------------------ */
  function formatTimeLabel(value) {
    const [hourString, minuteString] = value.split(":");
    const hours = Number(hourString);
    const minutes = Number(minuteString);
    const suffix = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 === 0 ? 12 : hours % 12;
    return `${hour12}:${pad2(minutes)} ${suffix}`;
  }

  function localDateString(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function parseLocalDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  function initReservation() {
    const form = $("#reserveForm");
    const success = $("#reserveSuccess");
    if (!form || !success) return;

    const dateInput = $("#resDate");
    const timeSelect = $("#resTime");
    const today = new Date();
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 90);

    if (dateInput) {
      dateInput.min = localDateString(today);
      dateInput.max = localDateString(maxDate);
    }

    if (timeSelect) {
      for (let hours = 8; hours <= 17; hours += 1) {
        [0, 30].forEach((minutes) => {
          const value = `${pad2(hours)}:${pad2(minutes)}`;
          const option = document.createElement("option");
          option.value = value;
          option.textContent = formatTimeLabel(value);
          timeSelect.appendChild(option);
        });
      }
    }

    const clearOnEdit = (event) => {
      const field = event.target.closest(".field.has-error");
      if (field) clearFieldError(field);
    };
    form.addEventListener("input", clearOnEdit);
    form.addEventListener("change", clearOnEdit);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFormErrors(form);

      const data = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        date: form.elements.date.value,
        time: form.elements.time.value,
        guests: form.elements.guests.value,
        seating: form.elements.seating.value,
        notes: form.elements.notes.value.trim(),
      };

      const errors = {};
      if (data.name.length < 2) errors.name = "Please enter your name.";
      if (!EMAIL_RE.test(data.email)) errors.email = "Enter a valid email address, like maya@example.com.";

      const todayString = localDateString(new Date());
      if (!data.date) errors.date = "Pick a date for your visit.";
      else if (data.date < todayString) errors.date = "Choose today or a future date.";
      else if (data.date > localDateString(maxDate)) errors.date = "We're only taking requests up to 90 days ahead.";

      if (!data.time) errors.time = "Pick a time for your table.";
      if (!data.guests) errors.guests = "How many seats should we save?";

      const errorKeys = Object.keys(errors);
      if (errorKeys.length) {
        errorKeys.forEach((key) => setFieldError(form, key, errors[key]));
        const firstInvalid = form.querySelector(`[data-field="${errorKeys[0]}"] input, [data-field="${errorKeys[0]}"] select`);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const dateLabel = parseLocalDate(data.date).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      });
      const timeLabel = formatTimeLabel(data.time);
      const guestCount = Number(data.guests);
      const firstName = data.name.split(/\s+/)[0] || data.name;
      const seatingLine = data.seating && data.seating !== "No preference"
        ? ` We've noted your preference for a ${data.seating.toLowerCase()}.`
        : "";

      success.innerHTML = `
        <div class="success-icon" aria-hidden="true"><svg><use href="#icon-check"/></svg></div>
        <p class="eyebrow eyebrow--tight eyebrow--center">Request noted</p>
        <h3>Thanks, ${escapeHTML(firstName)}!</h3>
        <p>Your table request is ready.${seatingLine} We're looking forward to having you.</p>
        <div class="reserve-success__summary">
          <span class="summary-pill">${guestCount} ${guestCount === 1 ? "guest" : "guests"}</span>
          <span class="summary-pill">${dateLabel}</span>
          <span class="summary-pill">${timeLabel}</span>
        </div>
        <p class="demo-note">Demo mode: this site has no backend, so your request was not sent to the café or saved anywhere. In a live shop, a confirmation would land in ${escapeHTML(data.email)} shortly.</p>
        <button class="btn btn--primary btn--lg" type="button" id="reserveAgainBtn">Make another request</button>`;

      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });

      const againButton = $("#reserveAgainBtn");
      if (againButton) {
        againButton.addEventListener("click", () => {
          form.reset();
          clearFormErrors(form);
          success.hidden = true;
          success.innerHTML = "";
          form.hidden = false;
          const nameInput = $("#resName");
          if (nameInput) nameInput.focus();
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Newsletter
     ------------------------------------------------------------------------ */
  function initNewsletter() {
    const form = $("#newsletterForm");
    const input = $("#newsletterEmail");
    const message = $("#newsletterMsg");
    if (!form || !input || !message) return;

    input.addEventListener("input", () => {
      message.textContent = "";
      message.classList.remove("is-success");
      input.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = input.value.trim();
      if (!EMAIL_RE.test(email)) {
        message.textContent = "Please enter a valid email address.";
        message.classList.remove("is-success");
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      form.hidden = true;
      message.textContent = "You're on the list! (Demo: nothing was sent — this stays in your browser.)";
      message.classList.add("is-success");
    });
  }

  /* ------------------------------------------------------------------------
     Open-now status
     ------------------------------------------------------------------------ */
  const HOURS = {
    weekday: { open: 7, close: 18 },
    weekend: { open: 8, close: 18 },
  };

  function hourLabel(hour24) {
    const suffix = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    return `${hour12}:00 ${suffix}`;
  }

  function updateOpenStatus() {
    const element = $("#openStatus");
    if (!element) return;

    const now = new Date();
    const day = now.getDay();
    const isWeekend = day === 0 || day === 6;
    const today = isWeekend ? HOURS.weekend : HOURS.weekday;
    const minutes = now.getHours() * 60 + now.getMinutes();

    let isOpen = false;
    let text = "";

    if (minutes >= today.open * 60 && minutes < today.close * 60) {
      isOpen = true;
      text = `Open now · closes at ${hourLabel(today.close)}`;
    } else if (minutes < today.open * 60) {
      text = `Closed now · opens today at ${hourLabel(today.open)}`;
    } else {
      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);
      const tomorrowIsWeekend = tomorrow.getDay() === 0 || tomorrow.getDay() === 6;
      const tomorrowHours = tomorrowIsWeekend ? HOURS.weekend : HOURS.weekday;
      text = `Closed now · opens tomorrow at ${hourLabel(tomorrowHours.open)}`;
    }

    element.textContent = text;
    element.classList.toggle("is-closed", !isOpen);
  }

  function initOpenStatus() {
    updateOpenStatus();
    window.setInterval(updateOpenStatus, 60000);
  }

  /* ------------------------------------------------------------------------
     Scroll UI: header state, back-to-top, reveal animations, scroll spy
     ------------------------------------------------------------------------ */
  function initScrollUI() {
    const header = $("#siteHeader");
    const toTop = $("#toTop");

    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle("is-scrolled", y > 24);
      if (toTop) toTop.classList.toggle("is-visible", y > 700);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }
  }

  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      items.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

    items.forEach((element) => observer.observe(element));
  }

  function initScrollSpy() {
    const links = $$(".site-nav__link");
    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const hash = `#${entry.target.id}`;
        links.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === hash);
        });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------------
     Global click handling & init
     ------------------------------------------------------------------------ */
  function init() {
    renderCart();
    initMenu();
    initProductModal();
    initCartDrawer();
    initCheckout();
    initTestimonials();
    initReservation();
    initNewsletter();
    initOpenStatus();
    initOverlayKeyboard();
    initScrollUI();
    initReveal();
    initScrollSpy();

    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const cartOpenButton = $("#cartOpenBtn");
    if (cartOpenButton) {
      cartOpenButton.addEventListener("click", () => openOverlay("cartDrawer", { returnFocus: cartOpenButton }));
    }

    const navToggle = $("#navToggle");
    if (navToggle) {
      navToggle.addEventListener("click", () => openOverlay("mobileNav", { returnFocus: navToggle }));
    }

    // Delegated clicks: overlay close buttons, "add to order" buttons, and product detail openers.
    document.addEventListener("click", (event) => {
      const closer = event.target.closest("[data-close-overlay]");
      if (closer && activeOverlay && activeOverlay.contains(closer)) {
        closeOverlay();
        return;
      }

      const addButton = event.target.closest("[data-add]");
      if (addButton) {
        addToCart(addButton.dataset.add);
        return;
      }

      const openButton = event.target.closest("[data-open-product]");
      if (openButton) openProduct(openButton.dataset.openProduct);
    });

    // Links inside the mobile nav close the overlay before navigating.
    $$("#mobileNav a[href]").forEach((link) => {
      link.addEventListener("click", () => {
        if (activeOverlay && activeOverlay.id === "mobileNav") closeOverlay();
      });
    });

    // If the viewport grows to desktop while the mobile nav is open, close it.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 980 && activeOverlay && activeOverlay.id === "mobileNav") {
        closeOverlay(false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
