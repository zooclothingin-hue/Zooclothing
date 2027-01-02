"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// source/functions/owner.mjs
var owner_exports = {};
__export(owner_exports, {
  isOwner: () => isOwner,
  ownerEmail: () => ownerEmail
});
function isOwner(claims) {
  return claims?.admin === true && claims.email === ownerEmail && claims.email_verified === true && claims.firebase?.sign_in_provider === "password";
}
var ownerEmail;
var init_owner = __esm({
  "source/functions/owner.mjs"() {
    "use strict";
    ownerEmail = "zooclothingin@gmail.com";
  }
});

// source/functions/measurements.mjs
var measurements_exports = {};
__export(measurements_exports, {
  cleanGuide: () => cleanGuide,
  fieldsByCategory: () => fieldsByCategory,
  fieldsFor: () => fieldsFor,
  measurements: () => measurements,
  waistSizes: () => waistSizes
});
function cleanGuide(guide, sizes3, category) {
  if (guide == null) return null;
  if (!["cm", "in"].includes(guide.unit) || !Array.isArray(guide.sizes) || guide.sizes.length > sizes3.length)
    throw Error("Check the measurement unit and sizes.");
  const rows = /* @__PURE__ */ new Map();
  for (const row of guide.sizes) {
    if (!sizes3.includes(row?.size) || rows.has(row.size)) throw Error("Use each product size once.");
    const clean = { size: row.size };
    for (const key of fieldsFor(category)) {
      const raw = row[key] ?? "";
      const invalid = () => Error("Check " + row.size + " " + key + ". Enter a measurement like 38 or a range like 38-40.");
      if (typeof raw !== "string" || raw.length > 20) throw invalid();
      const value = raw.trim().replace(/\s*[-–—]\s*/g, "-");
      if (!value) continue;
      const parts = value.split("-");
      if (parts.length > 2 || parts.some((x) => !/^\d{1,3}(?:\.\d{1,2})?$/.test(x) || Number(x) <= 0) || Number(parts[0]) > Number(parts[1])) throw invalid();
      clean[key] = value;
    }
    rows.set(row.size, clean);
  }
  const filled = sizes3.map((size) => rows.get(size)).filter((r) => r && Object.keys(r).length > 1);
  return filled.length ? { unit: guide.unit, sizes: filled } : null;
}
var fieldsByCategory, measurements, waistSizes, fieldsFor;
var init_measurements = __esm({
  "source/functions/measurements.mjs"() {
    "use strict";
    fieldsByCategory = {
      "T-shirts": ["chest", "shoulder", "sleeve", "length"],
      Shirts: ["collar", "chest", "shoulder", "sleeve", "length"],
      Hoodies: ["chest", "shoulder", "sleeve", "length"],
      Bottoms: ["waist", "hips", "thigh", "inseam", "length"],
      Accessories: ["circumference", "width", "length"]
    };
    measurements = ["collar", "chest", "shoulder", "sleeve", "waist", "hips", "thigh", "inseam", "circumference", "width", "length"];
    waistSizes = ["26", "28", "30", "32", "34", "36", "38", "40", "42", "44"];
    fieldsFor = (category) => fieldsByCategory[category] || measurements;
  }
});

// source/functions/shopping.mjs
var shopping_exports = {};
__export(shopping_exports, {
  angles: () => angles,
  delivery: () => delivery,
  fits: () => fits,
  matches: () => matches,
  reviewData: () => reviewData,
  zonesData: () => zonesData
});
function delivery(pin, zones) {
  if (!/^[1-9]\d{5}$/.test(pin)) throw Error("Enter a valid 6-digit PIN.");
  const zone = Object.values(zones || {}).filter((z) => String(pin).startsWith(z.prefix)).sort((a, b) => b.prefix.length - a.prefix.length)[0];
  if (!zone) throw Error("Delivery unavailable for this PIN.");
  return zone;
}
function matches(p, f) {
  const sizes3 = f.size ? [f.size] : p.sizes;
  return (!f.color || p.color === f.color) && (!f.fit || p.fit === f.fit) && (!f.min || p.price >= Number(f.min) * 100) && (!f.max || p.price <= Number(f.max) * 100) && sizes3.every((s) => p.sizes.includes(s)) && (!f.available || (f.available === "In stock" ? sizes3.some((s) => p.stock[s] > 0) : sizes3.every((s) => !p.stock[s])));
}
function reviewData(d) {
  if (!Number.isInteger(d.rating) || d.rating < 1 || d.rating > 5 || typeof d.name !== "string" || !d.name.trim() || d.name.length > 48 || typeof d.comment !== "string" || !d.comment.trim() || d.comment.length > 600) throw Error("Enter a name, rating and review.");
  return { name: d.name.trim(), comment: d.comment.trim(), rating: d.rating, createdAt: Date.now() };
}
function zonesData(z) {
  if (!Array.isArray(z) || z.length > 100 || new Set(z.map((x) => x.prefix)).size !== z.length || z.some((x) => !/^[1-9]\d{0,5}$/.test(x.prefix) || !Number.isInteger(x.min) || !Number.isInteger(x.max) || x.min < 1 || x.max < x.min || x.max > 90)) throw Error("Use unique PIN prefixes and a delivery range of 1\u201390 days.");
  return z;
}
var fits, angles;
var init_shopping = __esm({
  "source/functions/shopping.mjs"() {
    "use strict";
    fits = ["Regular", "Oversized", "Relaxed", "Slim", "Boxy", "Wide leg", "One size"];
    angles = ["Back", "Side", "Fabric"];
  }
});

// source/functions/customer-tools.mjs
var customer_tools_exports = {};
__export(customer_tools_exports, {
  changeBook: () => changeBook,
  outfit: () => outfit,
  productExtras: () => productExtras,
  searchProducts: () => searchProducts,
  trackingLink: () => trackingLink
});
function productExtras(p) {
  const gsm = Number(p.gsm || 0);
  if (!Number.isSafeInteger(gsm) || gsm < 0 || gsm > 3e3) throw Error("Enter the fabric weight in GSM, up to 3000.");
  const completeWith = [...new Set(p.completeWith || [])];
  if (completeWith.length > 3 || completeWith.some((id) => typeof id !== "string" || !/^[a-zA-Z0-9_-]{2,80}$/.test(id) || id === p.id))
    throw Error("Select up to three other products.");
  return { fabric: trimmed(p.fabric, 160), gsm, care: trimmed(p.care, 800), completeWith };
}
function searchProducts(products, query) {
  const q = normal(query);
  if (!q) return products;
  const words = q.split(" ");
  function rank(p) {
    const title = normal(p.name), text2 = normal([p.name, p.category, p.color, p.fit, p.fabric, p.id].join(" "));
    if (!words.every((word) => text2.includes(word))) return 0;
    return title === q ? 5 : title.startsWith(q) ? 4 : title.includes(q) ? 3 : normal(p.category).startsWith(q) ? 2 : 1;
  }
  return products.map((p) => [p, rank(p)]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([p]) => p);
}
function outfit(p, products, now = Date.now()) {
  const style = (x) => x.styleId || x.id;
  const options = products.filter((x) => x.status === "published" && style(x) !== style(p) && !(x.releaseAt > now) && x.sizes.some((s) => x.stock?.[s] > 0));
  const custom = (p.completeWith || []).map((id) => options.find((x) => x.id === id)).filter(Boolean);
  if (custom.length) return custom;
  const order = p.category === "Bottoms" || p.category === "Accessories" ? ["T-shirts", "Shirts", "Bottoms", "Accessories", "Hoodies"] : ["Bottoms", p.category === "T-shirts" ? "Shirts" : "T-shirts", "Accessories", "Hoodies"];
  return order.filter((cat) => cat !== p.category).map((cat) => options.find((x) => x.category === cat)).filter(Boolean).slice(0, 3);
}
function trackingLink(value) {
  if (!value) return "";
  let url;
  try {
    url = new URL(String(value).trim());
  } catch {
  }
  if (!url || url.protocol !== "https:" || url.username || url.password || url.href.length > 1200 || !url.hostname.includes("."))
    throw Error("Paste the courier\u2019s full tracking link starting with https://");
  return url.href;
}
function changeBook(book, action, id, fields) {
  const entries = { ...book };
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id)) throw Error("Invalid address.");
  if (action !== "add" && !Object.hasOwn(entries, id)) throw Error("Address no longer saved.");
  if (action === "remove") delete entries[id];
  else if (action === "add" || action === "edit") {
    if (action === "add" && (entries[id] || Object.keys(entries).length >= 12)) throw Error("You can keep up to 12 addresses.");
    const row = {};
    for (const [k, max] of Object.entries({ label: 40, name: 100, phone: 20, address: 400, pin: 6 })) {
      row[k] = trimmed(fields?.[k], max);
      if (!row[k] || fields[k].trim() !== row[k]) throw Error("Complete all delivery address fields.");
    }
    if (!/^[0-9+ ()-]{7,20}$/.test(row.phone) || row.phone.replace(/\D/g, "").length < 7) throw Error("Check your phone number.");
    if (!/^[1-9]\d{5}$/.test(row.pin)) throw Error("Enter a six-digit PIN code.");
    entries[id] = { ...row, preferred: !!entries[id]?.preferred };
  } else if (action !== "default") throw Error("Unknown address action.");
  const preferred = action === "default" || action !== "remove" && fields?.preferred === true ? id : Object.keys(entries).find((k) => entries[k].preferred) || Object.keys(entries)[0];
  return Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, { ...v, preferred: k === preferred }]));
}
var trimmed, normal;
var init_customer_tools = __esm({
  "source/functions/customer-tools.mjs"() {
    "use strict";
    trimmed = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
    normal = (s) => String(s).toLowerCase().replace(/t[\s-]*shirts?/g, "tshirt").replace(/[^a-z0-9]+/g, " ").trim();
  }
});

// source/functions/content-model.mjs
var content_model_exports = {};
__export(content_model_exports, {
  CATEGORIES: () => CATEGORIES,
  DEFAULT_CONTENT: () => DEFAULT_CONTENT,
  DEFAULT_FITS: () => DEFAULT_FITS,
  FIT_CUTS: () => FIT_CUTS,
  FIT_KINDS: () => FIT_KINDS,
  IMAGES: () => IMAGES,
  SECTIONS: () => SECTIONS,
  TEXT_LIMITS: () => TEXT_LIMITS,
  normalizeContent: () => normalizeContent,
  validImage: () => validImage,
  validateContent: () => validateContent
});
function validateFits(gallery, allowData) {
  function clean(value, max, optional = false) {
    if (typeof value !== "string" || value.length > max || !optional && !value.trim())
      throw Error("Check the names and descriptions in Shop by fit. Fill in the required fields and keep them within their limits.");
    return value.trim();
  }
  const out = { heading: clean(gallery?.heading, 30) };
  for (const kind of Object.keys(FIT_KINDS)) {
    const group = gallery[kind];
    if (!FIT_CUTS.includes(group?.start) || !Array.isArray(group.items) || group.items.length !== FIT_CUTS.length || new Set(group.items.map((t) => t.cut)).size !== FIT_CUTS.length)
      throw Error("Each clothing type needs five different fits.");
    out[kind] = { start: group.start, items: group.items.map((item) => {
      if (!FIT_CUTS.includes(item.cut) || !validImage(item.image, allowData)) throw Error("Choose a valid photo for each fit.");
      if (typeof item.product !== "string" || !/^([a-zA-Z0-9_-]{2,64})?$/.test(item.product)) throw Error("Choose a valid product for this fit.");
      if (!Array.isArray(item.points) || item.points.length !== 2) throw Error("Check the photo labels.");
      const points = item.points.map(({ label, x, y }) => {
        if (![x, y].every((n) => Number.isFinite(n) && n >= 3 && n <= 97)) throw Error("Keep both labels inside the photo.");
        return { label: clean(label, 24, true), x, y };
      });
      return {
        cut: item.cut,
        label: clean(item.label, 16),
        description: clean(item.description, 125),
        button: clean(item.button, 28, true),
        visible: item.visible !== false,
        image: item.image,
        product: item.product,
        points
      };
    }) };
  }
  return out;
}
function normalizeContent(input = {}) {
  const c = { ...clone(DEFAULT_CONTENT), ...input || {} };
  if (input?.categoryAutoplay === void 0 && c.categoryTitle === "Find your fit.") {
    c.categoryTitle = DEFAULT_CONTENT.categoryTitle;
    if (c.categoryText === "Explore the collection by category.") c.categoryText = "";
  }
  c.enabled = { ...DEFAULT_CONTENT.enabled, ...input?.enabled || {} };
  c.fitGallery = clone(input?.fitGallery ?? DEFAULT_FITS);
  const order = Array.isArray(input?.sections) ? input.sections.filter((s) => SECTIONS.includes(s)) : [];
  c.sections = [.../* @__PURE__ */ new Set([...!order.includes("ticker") ? ["ticker"] : [], ...order, ...SECTIONS])];
  for (const k of ["navItems", "categoryCards", "ticker"]) if (!Array.isArray(c[k])) c[k] = clone(DEFAULT_CONTENT[k]);
  return c;
}
function validateContent(input, { allowData = false } = {}) {
  const c = normalizeContent(input), out = { revision: c.revision };
  for (const [k, n] of Object.entries(TEXT_LIMITS)) {
    if (typeof c[k] !== "string" || c[k].length > n) throw Error("Invalid or too long: " + k);
    out[k] = c[k].trim();
  }
  for (const k of ["brandName", "seoTitle", "heroTitle", "heroButton", "categoryTitle", "featuredTitle", "promoTitle", "shopTitle"]) if (!out[k]) throw Error("Required field: " + k);
  for (const k of IMAGES) {
    if (!validImage(c[k], allowData)) throw Error("Choose a valid uploaded image for " + k);
    out[k] = c[k];
  }
  if (!/^#[0-9a-f]{6}$/i.test(c.accent)) throw Error("Choose a valid accent color.");
  out.accent = c.accent;
  for (const k of ["heroTarget", "promoTarget"]) {
    if (!["All", ...CATEGORIES].includes(c[k])) throw Error("Invalid collection target");
    out[k] = c[k];
  }
  out.announcementVisible = c.announcementVisible !== false;
  out.footerAdminLink = c.footerAdminLink !== false;
  if (out.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.contactEmail)) throw Error("Enter a valid contact email.");
  if (out.contactPhone && !/^[+0-9 ()-]{5,50}$/.test(out.contactPhone)) throw Error("Enter a valid contact phone.");
  if (out.instagram && !/^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9_.]+\/?$/.test(out.instagram)) throw Error("Enter a valid Instagram profile URL.");
  if (!Number.isInteger(c.featuredLimit) || c.featuredLimit < 1 || c.featuredLimit > 24) throw Error("Featured count must be between 1 and 24.");
  out.featuredLimit = c.featuredLimit;
  if (!Array.isArray(c.ticker) || c.ticker.length > 5 || c.ticker.some((x) => typeof x !== "string" || x.length > 70)) throw Error("Ticker accepts up to five short messages.");
  out.ticker = c.ticker.map((x) => x.trim()).filter(Boolean);
  const nav = ["All", ...CATEGORIES];
  if (c.navItems.length !== nav.length || new Set(c.navItems.map((x) => x.category)).size !== nav.length) throw Error("Invalid navigation.");
  out.navItems = c.navItems.map((x) => {
    if (!nav.includes(x.category) || typeof x.label !== "string" || !x.label.trim() || x.label.length > 40) throw Error("Invalid navigation label.");
    return { category: x.category, label: x.label.trim(), visible: x.visible !== false };
  });
  if (c.categoryCards.length !== CATEGORIES.length || new Set(c.categoryCards.map((x) => x.category)).size !== CATEGORIES.length) throw Error("Invalid category cards.");
  out.categoryAutoplay = c.categoryAutoplay !== false;
  out.categoryCards = c.categoryCards.map((x) => {
    if (typeof (x.caption ?? "") !== "string" || (x.caption || "").length > 80 || typeof (x.button ?? "") !== "string" || (x.button || "").length > 24) throw Error("Use up to 80 characters for the slide description and 24 for the button.");
    if (!CATEGORIES.includes(x.category) || typeof x.label !== "string" || !x.label.trim() || x.label.length > 40 || !validImage(x.image, allowData)) throw Error("Invalid category card.");
    return { category: x.category, label: x.label.trim(), caption: (x.caption || "").trim(), button: (x.button || "").trim(), image: x.image, tile: x.image === "assets/catalog.webp" && Number.isInteger(x.tile) && x.tile >= 0 && x.tile <= 5 ? x.tile : null, visible: x.visible !== false };
  });
  out.fitGallery = validateFits(c.fitGallery, allowData);
  out.sections = c.sections.slice();
  out.enabled = Object.fromEntries(SECTIONS.map((k) => [k, c.enabled[k] !== false]));
  return out;
}
var CATEGORIES, SECTIONS, FIT_KINDS, FIT_CUTS, guideCopy, DEFAULT_FITS, DEFAULT_CONTENT, TEXT_LIMITS, IMAGES, validImage, clone;
var init_content_model = __esm({
  "source/functions/content-model.mjs"() {
    "use strict";
    CATEGORIES = ["T-shirts", "Hoodies", "Bottoms", "Accessories", "Shirts"];
    SECTIONS = ["ticker", "categories", "featured", "promo", "fits"];
    FIT_KINDS = { "tees": "T-shirts", "shirts": "Shirts" };
    FIT_CUTS = ["Oversized", "Regular", "Slim", "Relaxed", "Boxy"];
    guideCopy = {
      tees: [
        ["Wide sleeves, dropped shoulders and a loose drape through the body.", "Dropped shoulder", "Longer hem", 70, 39, 40, 86],
        ["A straight cut with a natural shoulder and room to move.", "Classic shoulder", "Hip length", 67, 34, 44, 81],
        ["Short sleeves and a tapered waist follow the shape of your body.", "Close sleeve", "Tapered waist", 72, 43, 39, 73],
        ["A little extra room through the chest with an easy, loose sleeve.", "Soft shoulder", "Roomy body", 69, 36, 38, 78],
        ["A wide, square shape with a shorter hem that sits at the waistband.", "Wide sleeve", "Short hem", 73, 50, 42, 73]
      ],
      shirts: [
        ["Extra room across the shoulders and a longer hem for layering.", "Dropped shoulder", "Longer hem", 70, 37, 42, 89],
        ["A clean shoulder line and a straight cut through the waist.", "Natural shoulder", "Straight cut", 67, 35, 35, 74],
        ["A closer fit through the chest with a shaped waist and narrow sleeves.", "Fitted shoulder", "Shaped waist", 66, 34, 35, 72],
        ["Room through the chest and sleeves for easy layering.", "Soft shoulder", "Easy drape", 69, 38, 39, 87],
        ["A broad shoulder and a shorter, square hem that sits at the waist.", "Wide shoulder", "Short hem", 71, 37, 41, 72]
      ]
    };
    DEFAULT_FITS = { heading: "Shop by fit" };
    for (const kind of Object.keys(FIT_KINDS)) {
      DEFAULT_FITS[kind] = {
        start: kind === "tees" ? "Oversized" : "Relaxed",
        items: FIT_CUTS.map((cut, i) => {
          const [description, top, bottom, x, y, u, v] = guideCopy[kind][i];
          return {
            cut,
            label: cut,
            description,
            button: "",
            visible: true,
            product: "",
            image: "assets/fit-" + kind + "-" + cut.toLowerCase() + ".webp",
            points: [{ label: top, x, y }, { label: bottom, x: u, y: v }]
          };
        })
      };
    }
    DEFAULT_CONTENT = {
      fitGallery: DEFAULT_FITS,
      revision: 1,
      brandName: "ZOO Clothing",
      logo: "assets/logo.webp",
      tagline: "Wear your vibe.",
      seoTitle: "ZOO Clothing \u2014 Wear Your Vibe",
      seoDescription: "Explore ZOO Clothing's streetwear collection. Wear your vibe. Shop apparel, manage orders and discover your own style.",
      announcement: "ZOO CLOTHING \xB7 WEAR YOUR VIBE",
      announcementVisible: true,
      heroEyebrow: "ZOO Clothing / Collection",
      heroTitle: "WEAR YOUR|VIBE.",
      heroSub: "Streetwear made for the way you move. Discover fresh silhouettes, everyday essentials and a style that's entirely yours.",
      heroButton: "Shop collection",
      heroTarget: "All",
      heroImage: "assets/hero.webp",
      ticker: ["Everyday essentials", "Streetwear", "Own your style"],
      navItems: [{ category: "All", label: "Shop all", visible: true }, ...CATEGORIES.map((c) => ({ category: c, label: c, visible: c !== "Shirts" }))],
      categoryTitle: "Shop by category",
      categoryText: "",
      categoryAutoplay: true,
      categoryButton: "Shop all",
      categoryCards: CATEGORIES.map((c, i) => ({ category: c, label: c, image: "assets/catalog.webp", tile: [0, 2, 3, 5, 4][i], visible: c !== "Shirts" })),
      featuredTitle: "The latest drop.",
      featuredEyebrow: "New collection",
      featuredButton: "View all",
      featuredLimit: 8,
      promoEyebrow: "ZOO Clothing",
      promoTitle: "STREET.\nYOUR WAY.",
      promoText: "Make the everyday your own. Explore easy layers, relaxed fits and versatile essentials.",
      promoButton: "Explore essentials",
      promoTarget: "T-shirts",
      promoImage: "assets/hero.webp",
      shopTitle: "The collection",
      shopText: "Find the pieces that feel like you.",
      wishlistTitle: "Your wishlist",
      wishlistText: "Keep the pieces you love close.",
      footerShop: "Shop",
      footerAccount: "Account",
      footerInfo: "Information",
      footerAdminLink: true,
      aboutText: "ZOO Clothing \u2014 Wear Your Vibe.",
      contactEmail: "",
      contactPhone: "",
      instagram: "",
      shippingPolicy: "Shipping details will be confirmed before launch.",
      returnPolicy: "Return and exchange terms will be confirmed before launch.",
      privacyPolicy: "Customer delivery information is used to fulfil placed orders.",
      checkoutText: "Offline payment / cash on delivery request. No money is collected online.",
      checkoutNote: "Shipping and taxes are not configured; amounts are catalogue totals.",
      accent: "#c8d0a3",
      sections: SECTIONS,
      enabled: { ticker: true, categories: true, featured: true, promo: true, fits: true }
    };
    TEXT_LIMITS = { brandName: 60, tagline: 120, seoTitle: 100, seoDescription: 300, announcement: 160, heroEyebrow: 80, heroTitle: 100, heroSub: 500, heroButton: 60, categoryTitle: 100, categoryText: 300, categoryButton: 60, featuredTitle: 100, featuredEyebrow: 80, featuredButton: 60, promoEyebrow: 80, promoTitle: 100, promoText: 500, promoButton: 60, shopTitle: 100, shopText: 300, wishlistTitle: 100, wishlistText: 300, footerShop: 50, footerAccount: 50, footerInfo: 50, aboutText: 1200, contactEmail: 150, contactPhone: 50, instagram: 250, shippingPolicy: 2e3, returnPolicy: 2e3, privacyPolicy: 2e3, checkoutText: 500, checkoutNote: 500 };
    IMAGES = ["logo", "heroImage", "promoImage"];
    validImage = (x, allowData = false) => typeof x === "string" && (/^https:\/\/res\.cloudinary\.com\/[^\s"'()<>]+$/.test(x) || /^assets\/[a-z0-9_.-]+$/i.test(x) || allowData && /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(x) && x.length < 75e4);
    clone = (x) => JSON.parse(JSON.stringify(x));
  }
});

// source/functions/commerce.mjs
var commerce_exports = {};
__export(commerce_exports, {
  active: () => active,
  applyBusiness: () => applyBusiness,
  comboCount: () => comboCount,
  importRows: () => importRows,
  quote: () => quote,
  sale: () => sale,
  sizes: () => sizes,
  upcoming: () => upcoming
});
function sale(p, settings = {}, now = Date.now()) {
  const pct = Math.max(0, ...Object.values(settings.deals || {}).filter((d) => d.kind === "offer" && active(d, now) && (d.target === "All" || d.target === p.category)).map((d) => d.percent));
  return p.price - Math.round(p.price * pct / 100);
}
function comboCount(products, cart) {
  return new Set(cart.map((c) => products[c.id]).filter(Boolean).map((p) => p.styleId || p.id)).size;
}
function quote(products, cart, settings = {}, code = "", now = Date.now()) {
  let subtotal = 0, discount = 0;
  for (const c of cart) {
    const p = products[c.id];
    check(p && p.status === "published" && num(c.qty, 100) && c.qty > 0, "Please review your bag.");
    check(!upcoming(p, now), p.name + " has not launched yet. Remove it or wait for the drop.");
    subtotal += c.qty * p.price;
    discount += c.qty * (p.price - sale(p, settings, now));
  }
  const combo = settings.combo;
  const qualifies = combo?.enabled && comboCount(products, cart) >= combo.minimum;
  const comboDiscount = qualifies ? Math.round((subtotal - discount) * combo.percent / 100) : 0;
  const after = subtotal - discount - comboDiscount;
  let couponDiscount = 0;
  const coupon = String(code || "").trim().toUpperCase();
  if (coupon) {
    const deal = Object.values(settings.deals || {}).find((d) => d.kind === "coupon" && d.name === coupon && active(d, now));
    check(deal, "This coupon is invalid, paused or expired.");
    check(after >= deal.minimum, "This coupon needs \u20B9" + deal.minimum / 100 + " after offers.");
    couponDiscount = Math.round(after * deal.percent / 100);
  }
  const net = after - couponDiscount;
  const shipping = cart.length && !(settings.freeAt > 0 && net >= settings.freeAt) ? settings.fee || 0 : 0;
  return { subtotal, discount, ...comboDiscount ? { comboDiscount, comboPercent: combo.percent } : {}, coupon, couponDiscount, shipping, total: net + shipping };
}
function applyBusiness(s, action, d, uid, admin2, now = Date.now(), allowData = false) {
  check(uid, "Sign in first.");
  if (["request", "decide", "receive"].includes(action)) {
    const o = s.orders?.[d.id];
    check(validId(d.id) && o?.status === "Delivered" && (admin2 || o.uid === uid), "Only delivered orders can be reviewed.");
    const item = o.items[d.index];
    check(num(d.index, 100) && item, "Choose an item.");
    o.returns ??= {};
    const key = "line" + d.index;
    const product = s.products?.[item.productId];
    const available = (size) => product?.status === "published" && !upcoming(product, now) && product.sizes.includes(size) && size !== item.size && product.stock[size] >= item.qty;
    if (action === "receive") {
      const r = o.returns[key];
      check(admin2 && r?.type === "Exchange" && r.reserved && r.status === "Approved" && !r.receivedAt, "This exchange cannot be updated.");
      check(typeof d.restock === "boolean", "Choose how to handle the returned stock.");
      if (d.restock) {
        check(product?.sizes.includes(item.size), "Restore the original size in Products before restocking.");
        product.stock[item.size] += item.qty;
        product.updatedAt = Math.max(now, (product.updatedAt || 0) + 1);
      }
      r.receivedAt = now;
      r.restocked = d.restock;
    } else if (action === "request") {
      check(!admin2 && !o.returns[key], "A request already exists.");
      check(["Return", "Exchange"].includes(d.type) && typeof d.reason === "string" && d.reason.trim() && d.reason.length <= 400, "Choose a request type and describe your reason.");
      const size = d.type === "Exchange" ? d.size : "";
      if (d.type === "Exchange") check(available(size), "Choose a different size with enough stock.");
      o.returns[key] = { type: d.type, index: d.index, reason: d.reason.trim(), size, status: "Pending", at: now };
    } else {
      const r = o.returns[key];
      check(admin2 && r?.status === "Pending" && ["Approved", "Rejected"].includes(d.decision), "This request cannot be changed.");
      if (r.type === "Exchange" && d.decision === "Approved") {
        check(available(r.size), "Not enough replacement stock. Update stock or reject the request.");
        product.stock[r.size] -= item.qty;
        product.updatedAt = Math.max(now, (product.updatedAt || 0) + 1);
        r.reserved = true;
      }
      r.status = d.decision;
      r.decidedAt = now;
      r.note = String(d.note || "").slice(0, 240);
    }
    return o;
  }
  check(admin2, "Administrator access required.");
  const config = s.commerce ??= {};
  switch (action) {
    case "rail": {
      const revision = config.rail?.revision || 0;
      check(d.revision === revision, "The collection changed. Discard edits to load the latest rail.");
      check(["manual", "auto"].includes(d.mode) && Array.isArray(d.items) && d.items.length <= 24, "Choose up to 24 pieces.");
      check(d.mode === "manual" || d.items.length === 0, "Automatic selection uses featured products.");
      const updates = [], seen = /* @__PURE__ */ new Set();
      const items = d.items.map((item) => {
        const id = item?.id, p = validId(id) && s.products?.[id];
        check(p?.status === "published" && p.image, "Replace or remove unavailable items before publishing.");
        check(!seen.has(id), "Choose each product only once.");
        seen.add(id);
        const row = { id };
        for (const key of ["front", "side", "back"]) {
          if (item[key] === void 0) continue;
          check(key !== "front" && item[key] === "" || validImage(item[key], allowData), "Choose a valid photo.");
          row[key] = item[key];
        }
        if (item.hanger) {
          check(["wood", "matte", "none"].includes(item.hanger), "Choose a hanger style.");
          row.hanger = item.hanger;
        }
        if (item.edit) {
          const { name, price, expectedUpdatedAt } = item.edit;
          check((p.updatedAt ?? null) === expectedUpdatedAt, "A product changed. Discard edits and try again.");
          check(typeof name === "string" && name.trim() && name.length <= 120, "Enter a product name of up to 120 characters.");
          check(num(price) && price >= 100, "Enter a price from \u20B91 to \u20B910,00,000.");
          updates.push({ ...p, name: name.trim(), price, updatedAt: Math.max(now, (p.updatedAt || 0) + 1) });
        }
        return row;
      });
      for (const product of updates) {
        s.products[product.id] = product;
        if (s.catalog) s.catalog[product.id] = product;
      }
      config.rail = { mode: d.mode, items, revision: revision + 1 };
      break;
    }
    case "lookbook": {
      const revision = config.lookbook?.revision || 0;
      check(d.revision === revision, "The lookbook changed. Discard your edits to load the latest selection.");
      const { mode, ids } = d;
      check(["auto", "manual"].includes(mode) && Array.isArray(ids) && ids.length <= 4 && new Set(ids).size === ids.length, "Choose up to four different products.");
      check(mode === "manual" || ids.length === 0, "Automatic selection uses featured products.");
      for (const id of ids) {
        const p = validId(id) && s.products?.[id];
        check(p?.status === "published" && p.image, "Choose published products with photos. A selected item may have changed.");
      }
      config.lookbook = { mode, ids, revision: revision + 1 };
      break;
    }
    case "combo":
      check(typeof d.enabled === "boolean" && num(d.minimum, 10) && d.minimum >= 2 && num(d.percent, 99) && d.percent > 0, "Use 2\u201310 different products and 1\u201399% off.");
      config.combo = { enabled: d.enabled, minimum: d.minimum, percent: d.percent };
      break;
    case "shipping":
      check(num(d.fee) && num(d.freeAt) && num(d.low, 1e4), "Check shipping amounts and low-stock limit.");
      Object.assign(config, { fee: d.fee, freeAt: d.freeAt, low: d.low });
      break;
    case "deal": {
      const { id, kind, start, end, percent, minimum, target } = d;
      check(validId(id) && ["coupon", "offer"].includes(kind) && num(percent, 100) && percent > 0 && num(minimum), "Check discount and minimum spend.");
      check(Number.isSafeInteger(start) && Number.isSafeInteger(end) && end > start && end < 864e13, "End must be after start.");
      let name = String(d.name || "").trim();
      check(name && name.length <= 60, "Enter a name.");
      config.deals ??= {};
      if (kind === "coupon") {
        name = name.toUpperCase();
        check(/^[A-Z0-9_-]{2,30}$/.test(name), "Use letters, numbers or dashes for a code.");
        check(!Object.values(config.deals).some((x) => x.id !== id && x.kind === kind && x.name === name), "This code already exists.");
      } else check(["All", ...CATEGORIES].includes(target), "Choose a category.");
      config.deals[id] = { id, kind, name, start, end, percent, minimum, target: kind === "offer" ? target : "All", enabled: d.enabled !== false };
      break;
    }
    case "pause":
    case "remove": {
      const deal = config.deals?.[d.id];
      check(validId(d.id) && deal, "Promotion unavailable.");
      if (action === "pause") deal.enabled = !deal.enabled;
      else delete config.deals[d.id];
      break;
    }
    case "import": {
      s.products ??= {};
      const products = importRows(d.rows, s.products, now);
      for (const p of products) s.products[p.id] = p;
      break;
    }
    default:
      throw Error("Unknown operation.");
  }
}
function importRows(rows, products = {}, now = Date.now()) {
  check(Array.isArray(rows) && rows.length > 0 && rows.length <= 250, "Import 1\u2013250 product rows at a time.");
  const seen = /* @__PURE__ */ new Set();
  return rows.map((r, i) => {
    const line = "Row " + (i + 2) + " \xB7 ";
    const text2 = (k) => String(r[k] ?? "").trim();
    const id = text2("code"), name = text2("name"), color = text2("colour") || text2("color"), category = CATEGORIES.find((c) => c.toLowerCase() === text2("category").toLowerCase());
    const fit = fits.find((f) => f.toLowerCase() === (text2("fit") || "Regular").toLowerCase());
    const price = Math.round(Number(text2("price")) * 100);
    check(validId(id) && !seen.has(id) && !products[id], line + "Choose a unique product code.");
    seen.add(id);
    check(name && name.length <= 120 && color && color.length <= 80 && category && fit, line + "Check the name, colour, category and fit.");
    check(num(price) && price >= 100 && /^\d+(\.\d{1,2})?$/.test(text2("price")), line + "Enter a price in rupees.");
    const stock = {};
    for (const size of sizes) {
      const value = text2(size.toLowerCase());
      if (!value) continue;
      check(/^\d+$/.test(value) && num(Number(value), 1e5), line + "Check stock for " + size + ".");
      stock[size] = Number(value);
    }
    check(Object.keys(stock).length, line + "Enter stock for at least one size.");
    return { id, name, styleId: id, color, fit, price, stock, sizes: Object.keys(stock), category, description: text2("description").slice(0, 2e3), status: "draft", featured: false, image: "", tag: "", updatedAt: now };
  });
}
var sizes, check, num, validId, active, upcoming;
var init_commerce = __esm({
  "source/functions/commerce.mjs"() {
    "use strict";
    init_content_model();
    init_shopping();
    init_measurements();
    sizes = ["XS", "S", "M", "L", "XL", "XXL", "One size", ...waistSizes];
    check = (condition, msg) => {
      if (!condition) throw Error(msg);
    };
    num = (n, max = 1e8) => Number.isSafeInteger(n) && n >= 0 && n <= max;
    validId = (id) => typeof id === "string" && /^[a-zA-Z0-9_-]{2,64}$/.test(id) && !Object.hasOwn(Object.prototype, id);
    active = (rule, now = Date.now()) => rule.enabled && rule.start <= now && now < rule.end;
    upcoming = (p, now = Date.now()) => !!p?.releaseAt && p.releaseAt > now;
  }
});

// source/functions/inventory.mjs
var inventory_exports = {};
__export(inventory_exports, {
  reserveStock: () => reserveStock
});
function reserveStock(products, cart, now = Date.now()) {
  if (!Array.isArray(cart) || cart.length < 1 || cart.length > 30)
    throw Error("Choose between 1 and 30 items before ordering.");
  const requested = /* @__PURE__ */ new Map();
  const items = cart.map((row) => {
    if (!row || typeof row.id !== "string" || !/^[a-zA-Z0-9_-]{2,80}$/.test(row.id) || !Object.hasOwn(products || {}, row.id) || typeof row.size !== "string" || !Number.isSafeInteger(row.qty) || row.qty < 1 || row.qty > 100)
      throw Error("Please review your bag.");
    const p = products[row.id];
    const stock = p?.stock?.[row.size];
    if (!p || p.status !== "published" || !Array.isArray(p.sizes) || !p.sizes.includes(row.size) || !Number.isSafeInteger(stock) || stock < 0 || !Number.isSafeInteger(p.price) || p.price < 100)
      throw Error("Stock changed. Please review your bag.");
    if (p.releaseAt > now) throw Error(p.name + " has not launched yet.");
    const key = JSON.stringify([row.id, row.size]);
    const quantity = (requested.get(key)?.qty || 0) + row.qty;
    if (quantity > stock) throw Error("Stock changed. Please review your bag.");
    requested.set(key, { p, size: row.size, qty: quantity });
    return {
      productId: p.id,
      name: p.name,
      color: p.color,
      size: row.size,
      qty: row.qty,
      price: p.price,
      image: p.image,
      tile: p.tile ?? null
    };
  });
  for (const { p, size, qty } of requested.values()) {
    p.stock[size] -= qty;
    p.updatedAt = Math.max(now, (p.updatedAt || 0) + 1);
  }
  return items;
}
var init_inventory = __esm({
  "source/functions/inventory.mjs"() {
    "use strict";
  }
});

// source/functions/index.js
var { onCall, HttpsError } = require("firebase-functions/v2/https");
require("firebase-functions/v2").setGlobalOptions({enforceAppCheck:true});
var { defineSecret } = require("firebase-functions/params");
var admin = require("firebase-admin");
var { v2: cloudinary } = require("cloudinary");
var { randomUUID } = require("node:crypto");
admin.initializeApp();
var db = admin.database();
var store = db.ref("store");
var region = "asia-south1";
var CLOUDINARY_NAME = defineSecret("CLOUDINARY_NAME");
var CLOUDINARY_KEY = defineSecret("CLOUDINARY_KEY");
var CLOUDINARY_SECRET = defineSecret("CLOUDINARY_SECRET");
var EMAILJS_SERVICE_ID = defineSecret("EMAILJS_SERVICE_ID");
var EMAILJS_TEMPLATE_ID = defineSecret("EMAILJS_TEMPLATE_ID");
var EMAILJS_PUBLIC_KEY = defineSecret("EMAILJS_PUBLIC_KEY");
var EMAILJS_PRIVATE_KEY = defineSecret("EMAILJS_PRIVATE_KEY");
var fail = (code, msg) => {
  throw new HttpsError(code, msg);
};
var { isOwner: isOwner2 } = (init_owner(), __toCommonJS(owner_exports));
var adminOnly = (r) => {
  if (!isOwner2(r.auth?.token)) fail("permission-denied", "Administrator access required.");
};
var authenticated = (r) => {
  if (!r.auth) fail("unauthenticated", "Sign in first.");
};
var text = (v, max = 500) => typeof v === "string" ? v.trim().slice(0, max) : "";
var validId2 = (x) => typeof x === "string" && /^[a-zA-Z0-9_-]{2,80}$/.test(x);
var validImage2 = (x) => typeof x === "string" && (/^https:\/\/res\.cloudinary\.com\//.test(x) || /^assets\/[a-z0-9_.-]+$/i.test(x));
var statuses = ["Placed", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"];
var payments = ["Pending", "Paid", "Refunded"];
var sizes2 = ["XS", "S", "M", "L", "XL", "XXL", "One size", "26", "28", "30", "32", "34", "36", "38", "40", "42", "44"];
var categories = ["T-shirts", "Hoodies", "Bottoms", "Accessories", "Shirts"];
function addAudit(s, r, action, entity) {
  s.audit ??= {};
  s.audit[randomUUID()] = { at: Date.now(), actor: r.auth.token.email || r.auth.uid, action, entity };
}
function catalog(s, p) {
  s.catalog ??= {};
  if (p.status === "published") s.catalog[p.id] = p;
  else delete s.catalog[p.id];
}
function customerOrder(s, o) {
  s.customerOrders ??= {};
  s.customerOrders[o.uid] ??= {};
  s.customerOrders[o.uid][o.id] = o;
}
async function change(fn) {
  let problem;
  const result = await store.transaction((current) => {
    problem = null;
    try {
      return fn(structuredClone(current || {}));
    } catch (e) {
      problem = e;
      return current;
    }
  });
  if (problem) throw problem;
  if (!result.committed) fail("aborted", "Update conflicted. Please retry.");
  return result.snapshot.val();
}
exports.saveProduct = onCall({ region }, async (r) => {
  adminOnly(r);
  const p = r.data?.product;
  if (!p || !validId2(p.id) || !text(p.name, 120) || !categories.includes(p.category) || !Number.isSafeInteger(p.price) || p.price < 100 || p.price > 1e8 || !["draft", "published", "archived"].includes(p.status) || !Array.isArray(p.sizes) || !p.sizes.length || p.sizes.some((x) => !sizes2.includes(x)) || new Set(p.sizes).size !== p.sizes.length || !validImage2(p.image)) fail("invalid-argument", "Invalid product fields.");
  const stock = {};
  for (const size of p.sizes) {
    const n = p.stock?.[size];
    if (!Number.isSafeInteger(n) || n < 0 || n > 1e5) fail("invalid-argument", "Invalid stock.");
    stock[size] = n;
  }
  const { cleanGuide: cleanGuide2 } = await Promise.resolve().then(() => (init_measurements(), measurements_exports));
  let sizeGuide;
  try {
    sizeGuide = cleanGuide2(p.sizeGuide, p.sizes, p.category);
  } catch (e) {
    fail("invalid-argument", e.message);
  }
  const { fits: fits2, angles: angles2 } = await Promise.resolve().then(() => (init_shopping(), shopping_exports));
  const photos = {};
  for (const k of angles2) if (validImage2(p.photos?.[k])) photos[k] = p.photos[k];
  if (p.releaseAt != null && (!Number.isSafeInteger(p.releaseAt) || p.releaseAt < 0 || p.releaseAt > 25340228e7)) fail("invalid-argument", "Check the release date.");
  const { productExtras: productExtras2 } = await Promise.resolve().then(() => (init_customer_tools(), customer_tools_exports));
  let extras;
  try {
    extras = productExtras2(p);
  } catch (e) {
    fail("invalid-argument", e.message);
  }
  const clean = { ...extras, releaseAt: p.releaseAt || null, photos, styleId: validId2(p.styleId) ? p.styleId : p.id, fit: fits2.includes(p.fit) ? p.fit : "Regular", sizeGuide, id: p.id, name: text(p.name, 120), category: p.category, price: p.price, color: text(p.color, 80), description: text(p.description, 2e3), image: p.image, tag: text(p.tag, 40), featured: p.featured === true, status: p.status, stock, sizes: p.sizes, tile: Number.isInteger(p.tile) && p.tile >= 0 && p.tile <= 5 ? p.tile : null, updatedAt: Date.now() };
  await change((s) => {
    s.products ??= {};
    const old = s.products[p.id];
    if (old && old.updatedAt !== p.expectedUpdatedAt) fail("aborted", "Product or inventory changed; reopen the editor.");
    if (!old && p.expectedUpdatedAt !== null) fail("aborted", "Product no longer exists.");
    clean.updatedAt = Math.max(Date.now(), (old?.updatedAt || 0) + 1);
    s.products[p.id] = clean;
    catalog(s, clean);
    addAudit(s, r, "Product saved", p.id);
    return s;
  });
  return clean;
});
exports.placeOrder = onCall({ region }, async (r) => {
  authenticated(r);
  if (r.auth.token.admin) fail("permission-denied", "Use a customer account to order.");
  const { delivery: delivery2 } = await Promise.resolve().then(() => (init_shopping(), shopping_exports));
  const { customer, cart, requestId } = r.data || {};
  if (r.auth.token.firebase?.sign_in_provider === "anonymous") fail("unauthenticated", "Sign in first.");
  const { quote: quote2 } = await Promise.resolve().then(() => (init_commerce(), commerce_exports));
  const { reserveStock: reserveStock2 } = await Promise.resolve().then(() => (init_inventory(), inventory_exports));
  const email = r.auth.token.email;
  if (!validId2(requestId) || !customer || !Array.isArray(cart) || cart.length < 1 || cart.length > 30 || !text(customer.name, 100) || !text(customer.phone, 25) || !text(customer.address, 500) || !email || !/^\S+@\S+\.\S+$/.test(email)) fail("invalid-argument", "Invalid order information.");
  const uid = r.auth.uid, id = "ZOO-" + Date.now().toString(36).toUpperCase() + "-" + randomUUID().slice(0, 8).toUpperCase();
  let resultId = id;
  const s = await change((s2) => {
    s2.orders ??= {};
    s2.requests ??= {};
    s2.requests[uid] ??= {};
    if (s2.requests[uid][requestId]) {
      resultId = s2.requests[uid][requestId];
      return s2;
    }
    const cutoff = Date.now() - 60000;
    if (Object.values(s2.customerOrders?.[uid] || {}).filter((o) => o.createdAt > cutoff).length >= 5)
      fail("resource-exhausted", "Please wait a minute before placing another order.");
    try {
      delivery2(customer.pin, s2.zones);
    } catch (e) {
      fail("failed-precondition", e.message);
    }
    let items;
    try {
      items = reserveStock2(s2.products, cart);
    } catch (e) {
      fail("failed-precondition", e.message);
    }
    for (const item of cart) catalog(s2, s2.products[item.id]);
    let totals;
    try {
      totals = quote2(s2.products, cart, s2.commerce, customer.coupon);
    } catch (e) {
      fail("failed-precondition", e.message);
    }
    if (totals.total !== customer.expectedTotal) fail("failed-precondition", "Prices have changed. Review your bag.");
    const order = { id, uid, customer: { name: text(customer.name, 100), email, pin: customer.pin, phone: text(customer.phone, 25), address: text(customer.address, 500) }, items, ...totals, status: "Placed", payment: "Pending", createdAt: Date.now(), history: [{ status: "Placed", at: Date.now() }], emailStatus: "Not sent", requestId };
    s2.orders[id] = order;
    s2.requests[uid][requestId] = id;
    customerOrder(s2, order);
    addAudit(s2, r, "Order placed", id);
    return s2;
  });
  return s.orders[resultId];
});
exports.updateOrder = onCall({ region }, async (r) => {
  adminOnly(r);
  const { id, patch } = r.data || {};
  const { trackingLink: trackingLink2 } = await Promise.resolve().then(() => (init_customer_tools(), customer_tools_exports));
  let trackingUrl;
  try {
    trackingUrl = trackingLink2(patch?.trackingUrl);
  } catch (e) {
    fail("invalid-argument", e.message);
  }
  if (!validId2(id) || !patch || !statuses.includes(patch.status) || !payments.includes(patch.payment)) fail("invalid-argument", "Invalid order update.");
  const s = await change((s2) => {
    const o = s2.orders?.[id];
    if (!o) fail("not-found", "Order not found.");
    if (patch.expectedStatus && patch.expectedStatus !== o.status) fail("aborted", "Order changed. Please reopen it.");
    if (patch.expectedUpdatedAt !== void 0 && patch.expectedUpdatedAt !== (o.updatedAt || o.createdAt || 0)) fail("aborted", "Order details changed. Please reopen it.");
    if (patch.status !== o.status) {
      if (["Cancelled", "Delivered"].includes(o.status)) fail("failed-precondition", "Completed orders cannot be reopened.");
      if (patch.status === "Cancelled") {
        for (const item of o.items) {
          const p = s2.products?.[item.productId];
          if (p) {
            p.stock[item.size] = (p.stock[item.size] || 0) + item.qty;
            p.updatedAt = Math.max(Date.now(), (p.updatedAt || 0) + 1);
            catalog(s2, p);
          }
        }
      }
      o.history ??= [];
      o.history.push({ status: patch.status, at: Date.now(), actor: r.auth.uid });
    }
    o.status = patch.status;
    o.payment = patch.payment;
    o.paymentRef = text(patch.paymentRef, 120);
    o.carrier = text(patch.carrier, 100);
    o.trackingNumber = text(patch.trackingNumber, 120);
    o.trackingUrl = trackingUrl;
    o.updatedAt = Math.max(Date.now(), (o.updatedAt || o.createdAt || 0) + 1);
    customerOrder(s2, o);
    addAudit(s2, r, "Order updated", id);
    return s2;
  });
  return s.orders[id];
});
exports.publishContent = onCall({ region }, async (r) => {
  adminOnly(r);
  const { content, expected } = r.data || {};
  if (!content || !Number.isSafeInteger(expected)) fail("invalid-argument", "Invalid website revision.");
  let clean, defaultContent;
  try {
    const { validateContent: validateContent2, DEFAULT_CONTENT: DEFAULT_CONTENT2 } = await Promise.resolve().then(() => (init_content_model(), content_model_exports));
    defaultContent = DEFAULT_CONTENT2;
    clean = { ...validateContent2(content), revision: expected + 1 };
  } catch (e) {
    fail("invalid-argument", e.message);
  }
  const s = await change((s2) => {
    if ((s2.published?.revision || 1) !== expected) fail("aborted", "Another editor published a revision. Review before retrying.");
    s2.revisions ??= {};
    const old = s2.published || defaultContent;
    s2.revisions[expected] ??= { ...old, revision: expected };
    s2.published = clean;
    s2.revisions[clean.revision] = clean;
    addAudit(s2, r, "Website published", "Revision " + clean.revision);
    return s2;
  });
  return s.published;
});
exports.signUpload = onCall({ region, secrets: [CLOUDINARY_NAME, CLOUDINARY_KEY, CLOUDINARY_SECRET] }, async (r) => {
  adminOnly(r);
  const timestamp = Math.floor(Date.now() / 1e3), folder = "zoo-clothing/public";
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, CLOUDINARY_SECRET.value());
  return { timestamp, folder, signature, api_key: CLOUDINARY_KEY.value(), cloudName: CLOUDINARY_NAME.value() };
});
exports.registerMedia = onCall({ region, secrets: [CLOUDINARY_NAME, CLOUDINARY_KEY, CLOUDINARY_SECRET] }, async (r) => {
  adminOnly(r);
  const { publicId, alt } = r.data || {};
  if (typeof publicId !== "string" || !publicId.startsWith("zoo-clothing/public/") || !text(alt, 150)) fail("invalid-argument", "Invalid asset.");
  cloudinary.config({ cloud_name: CLOUDINARY_NAME.value(), api_key: CLOUDINARY_KEY.value(), api_secret: CLOUDINARY_SECRET.value(), secure: true });
  const asset = await cloudinary.api.resource(publicId, { resource_type: "image" });
  if (!asset.secure_url || asset.bytes > 8 * 1024 * 1024 || !["jpg", "jpeg", "png", "webp", "gif"].includes(asset.format)) fail("invalid-argument", "Unsupported asset.");
  const record = { id: randomUUID(), publicId, url: asset.secure_url, alt: text(alt, 150), size: asset.bytes, createdAt: Date.now() };
  await change((s) => {
    s.media ??= {};
    s.media[record.id] = record;
    addAudit(s, r, "Image uploaded", record.id);
    return s;
  });
  return record;
});
exports.sendInvoice = onCall({ region, secrets: [EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY] }, async (r) => {
  adminOnly(r);
  const id = r.data?.id;
  if (!validId2(id)) fail("invalid-argument", "Invalid order.");
  let order;
  await change((s) => {
    order = s.orders?.[id];
    if (!order) fail("not-found", "Order not found.");
    if (order.emailStatus === "Sending" && Date.now() - (order.emailUpdatedAt || 0) < 3e5) fail("failed-precondition", "Email is already being processed.");
    order.emailStatus = "Sending";
    order.emailUpdatedAt = Date.now();
    customerOrder(s, order);
    return s;
  });
  let ok = false;
  try {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service_id: EMAILJS_SERVICE_ID.value(), template_id: EMAILJS_TEMPLATE_ID.value(), user_id: EMAILJS_PUBLIC_KEY.value(), accessToken: EMAILJS_PRIVATE_KEY.value(), template_params: { to_email: order.customer.email, to_name: order.customer.name, order_id: order.id, date: new Date(order.createdAt).toISOString().slice(0, 10), discount: ((order.discount || 0) + (order.comboDiscount || 0) + (order.couponDiscount || 0)) / 100, shipping: (order.shipping || 0) / 100, coupon: order.coupon || "", order_items: order.items.map((i) => i.name + " | " + i.size + " | " + i.qty + " \xD7 INR " + (i.price / 100).toFixed(2)).join("\n"), total: "INR " + (order.total / 100).toFixed(2), payment_status: order.payment } }) });
    ok = response.ok;
  } catch {
  }
  await change((s) => {
    const o = s.orders[id];
    o.emailStatus = ok ? "Sent" : "Failed";
    o.emailUpdatedAt = Date.now();
    customerOrder(s, o);
    addAudit(s, r, ok ? "Invoice emailed" : "Invoice email failed", id);
    return s;
  });
  if (!ok) fail("unavailable", "EmailJS could not deliver the bill. Check credentials or retry.");
  return { sent: true };
});
exports.removeMedia = onCall({ region }, async (r) => {
  adminOnly(r);
  const id = r.data?.id;
  if (!validId2(id)) fail("invalid-argument", "Invalid photo.");
  await change((s) => {
    s.media ??= {};
    if (["hero", "logo", "catalog"].includes(id)) s.media[id] = { id, removed: true };
    else if (Object.hasOwn(s.media, id)) delete s.media[id];
    else return s;
    addAudit(s, r, "Photo removed", id);
    return s;
  });
  return { id };
});
exports.setZones = onCall({ region }, async (r) => {
  adminOnly(r);
  const { zonesData: zonesData2 } = await Promise.resolve().then(() => (init_shopping(), shopping_exports));
  await store.child("zones").set(zonesData2(r.data.zones));
  return true;
});
exports.submitReview = onCall({ region, secrets: [CLOUDINARY_NAME, CLOUDINARY_KEY, CLOUDINARY_SECRET] }, async (r) => {
  authenticated(r);
  const { reviewData: reviewData2 } = await Promise.resolve().then(() => (init_shopping(), shopping_exports));
  const { productId, image } = r.data || {};
  if (!validId2(productId)) fail("invalid-argument", "Invalid product.");
  const orders = (await store.child("customerOrders").child(r.auth.uid).get()).val() || {};
  const order = Object.values(orders).find((o) => o.status === "Delivered" && o.items.some((i) => i.productId === productId));
  if (!order) fail("permission-denied", "Review this colour after delivery.");
  const review = reviewData2(r.data);
  if (image) {
    if (typeof image !== "string" || image.length > 26e4 || !/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(image)) fail("invalid-argument", "Invalid photo.");
    cloudinary.config({ cloud_name: CLOUDINARY_NAME.value(), api_key: CLOUDINARY_KEY.value(), api_secret: CLOUDINARY_SECRET.value(), secure: true });
    const uploaded = await cloudinary.uploader.upload(image, { folder: "zoo-clothing/reviews", resource_type: "image", allowed_formats: ["jpg", "jpeg"] });
    review.image = uploaded.secure_url;
  }
  const reviewId = randomUUID();
  await change((s) => {
    const current = s.customerOrders?.[r.auth.uid]?.[order.id];
    if (current?.status !== "Delivered" || !current.items?.some((i) => i.productId === productId)) fail("permission-denied", "Review this colour after delivery.");
    s.reviewClaims ??= {};
    s.reviewClaims[order.id] ??= {};
    if (s.reviewClaims[order.id][productId] || s.reviews?.[productId]?.[order.id]) fail("already-exists", "Already reviewed.");
    s.reviewClaims[order.id][productId] = reviewId;
    s.reviews ??= {};
    s.reviews[productId] ??= {};
    s.reviews[productId][reviewId] = review;
    return s;
  });
  return true;
});
exports.business = onCall({ region }, async (r) => {
  authenticated(r);
  if (r.auth.token.firebase?.sign_in_provider === "anonymous") fail("unauthenticated", "Sign in first.");
  const { action, payload } = r.data || {};
  if (action !== "request") adminOnly(r);
  const { applyBusiness: applyBusiness2 } = await Promise.resolve().then(() => (init_commerce(), commerce_exports));
  await change((s) => {
    let order;
    try {
      order = applyBusiness2(s, action, payload, r.auth.uid, isOwner2(r.auth.token));
    } catch (e) {
      fail("failed-precondition", e.message);
    }
    if (order) {
      customerOrder(s, order);
      const product = s.products?.[order.items[payload.index].productId];
      if (product && action !== "request") catalog(s, product);
    }
    addAudit(s, r, "Store \xB7 " + action, payload.id || "Settings");
    return s;
  });
  return true;
});
exports.editAddress = onCall({ region }, async (r) => {
  authenticated(r);
  if (r.auth.token.admin || r.auth.token.firebase?.sign_in_provider === "anonymous") fail("permission-denied", "Use a customer account.");
  const { changeBook: changeBook2 } = await Promise.resolve().then(() => (init_customer_tools(), customer_tools_exports));
  const { action, id, fields } = r.data || {};
  const ref = db.ref("addresses").child(r.auth.uid);
  let problem;
  const result = await ref.transaction((book) => {
    problem = null;
    try {
      return changeBook2(book, action, id, fields);
    } catch (e) {
      problem = e.message;
      return book;
    }
  });
  if (problem) fail("invalid-argument", problem);
  return result.snapshot.val() || {};
});
