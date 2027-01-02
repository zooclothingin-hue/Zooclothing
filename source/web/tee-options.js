import { esc, field, money, textarea } from "./ui.js";

export const teeSizes = ["XS", "S", "M", "L", "XL", "XXL"];
export function teeOptions(saved, demo = false) {
  return (
    saved || {
      revision: 0,
      prices: demo
        ? [
            [89900, 79900],
            [79900, 69900],
            [84900, 74900],
          ]
        : [],
      shipping: 0,
      enabled: demo,
      embroidery: true,
      colors: [
        ["Chalk", "#eceae5"],
        ["Carbon", "#282831"],
        ["Iris", "#9b83ee"],
        ["Sage", "#a8b88c"],
        ["Cobalt", "#344bd7"],
        ["Cherry", "#ba2942"],
      ],
      fits: ["Oversized", "Regular", "Relaxed"],
      fabrics: ["Cotton", "Cotton blend"],
    }
  );
}

export function checkTee(t, options) {
  if (!options?.enabled || !t.price) throw Error("Custom orders are currently paused.");
  if (
    t.embroidery &&
    (!options.embroidery ||
      Object.entries(t.embroidery).some(
        ([side, enabled]) =>
          !["front", "back", "left", "right"].includes(side) || enabled !== true || !t[side + "Print"],
      ))
  )
    throw Error("Review the embroidery options for this design.");
  if (
    t.revision !== options.revision ||
    t.price !== options.prices?.[t.fitIndex]?.[t.fabricIndex] ||
    t.shipping !== options.shipping ||
    options.colors[t.colorIndex]?.[0] !== t.color ||
    options.colors[t.colorIndex]?.[1] !== t.hex ||
    options.fits[t.fitIndex] !== t.fit ||
    options.fabrics[t.fabricIndex] !== t.fabric
  )
    throw Error("Tee Lab options changed. Review your design again.");
  if (!teeSizes.includes(t.size) || !Number.isInteger(t.qty) || t.qty < 1 || t.qty > 20)
    throw Error("Choose a size and quantity from 1 to 20.");
}
export function teeRecord(id, t) {
  const {
    uid,
    createdAt,
    name,
    email,
    address,
    phone,
    pin,
    qty,
    price,
    color,
    size,
    fit,
    fabric,
    shipping,
  } = t;
  const subtotal = price * qty;
  return {
    id,
    uid,
    createdAt,
    customer: { name, email, address: address + ", " + pin, phone, pin },
    tee: t,
    items: [
      {
        productId: "custom-" + id,
        name: "Custom T-shirt · " + fit + " · " + fabric + (t.embroidery ? " · Embroidery" : ""),
        size,
        qty,
        price,
        color,
      },
    ],
    subtotal,
    shipping,
    total: subtotal + shipping,
    payment: "Pending",
    status: "Placed",
    history: [{ status: "Placed", at: createdAt }],
    ...t.progress,
  };
}

export function teePreview(t, staff = false) {
  if (!t) return "";
  return `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0">${[
    "front",
    "back",
    "left",
    "right",
  ]
    .map((k) => {
      const url = t[k];
      if (typeof url !== "string" || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url)) return "";
      const print = t[k + "Print"];
      const finish = print ? (t.embroidery?.[k] ? "Embroidery" : "Print") : "";
      const link =
        staff &&
        typeof print === "string" &&
        /^data:image\/(webp|png);base64,[A-Za-z0-9+/=]+$/.test(print)
          ? `<a class="text-link" href="${print}" download="${esc(t.id || "tee")}-${k}-${finish.toLowerCase()}.${print.startsWith("data:image/png") ? "png" : "webp"}">Download artwork</a>`
          : "";
      return `<figure style="margin:0"><img style="width:100%;border-radius:5px" alt="Custom T-shirt ${k}" src="${url}"><figcaption>${{ front: "Front", back: "Back", left: "Left sleeve", right: "Right sleeve" }[k]}${finish ? " · " + finish : ""} ${link}</figcaption></figure>`;
    })
    .join("")}</div>`;
}
export function teeCheckout(t, user, demo) {
  return `<main class="section" id="main"><div class="section-heading"><h2>Review your tee</h2><a class="text-link" href="#tee-lab">Edit design</a></div>
 <div class="checkout-grid"><aside class="panel"><h3>Custom T-shirt</h3>${teePreview(t)}
 <p>${[t.color, t.fit, t.fabric, t.size].map(esc).join(" · ")}</p>
 <p>${t.qty} × ${money(t.price)} · Delivery ${money(t.shipping)}</p><strong>Total ${money(t.price * t.qty + t.shipping)}</strong>
 </aside><form id="tee-checkout" class="panel stack"><h3>Delivery information</h3>
 ${demo ? '<p class="notice">Demo order only. Use sample details.</p>' : ""}
 ${field("Full name", "name", user.displayName || "", "text", true, 'maxlength="100" autocomplete="name"')}
 ${field("Email", "email", user.email, "email", true, "readonly")}
 ${field("Phone", "phone", "", "tel", true, 'maxlength="20" autocomplete="tel"')}
 ${textarea("Delivery address", "address").replace("<textarea ", '<textarea required maxlength="400" autocomplete="street-address" ')}
 ${field("Delivery PIN", "pin", "", "text", true, 'inputmode="numeric" pattern="[1-9][0-9]{5}" maxlength="6"')}
 <p>Payment pending until arranged with the shop.</p>
 <label><input type="checkbox" name="consent" required> I approve all print previews and agree to share them and my delivery details with the shop for this order.</label>
 <button type="submit" class="btn">Place order · ${money(t.qty * t.price + t.shipping)}</button></form></div></main>`;
}
