import { esc, field } from "./ui.js";
const groups = { colors: "Colour", fits: "Fit", fabrics: "Fabric" };
function row(k, v, index = -1) {
  const [name, hex] = k === "colors" ? v : [v];
  return `<div class="tee-row" data-key="${index}">
 ${k === "colors" ? `<input type="color" aria-label="Colour swatch" value="${esc(hex)}">` : ""}
 <input class="input" type="text" aria-label="${groups[k]} name" required maxlength="50" value="${esc(name)}" placeholder="${groups[k]} name">
 <button type="button" class="text-link" data-tee-remove aria-label="Remove ${groups[k]}">Remove</button></div>`;
}
export function teeEditor(o) {
  return `<form id="tee-options" class="panel stack" data-revision="${o.revision}">
 <label><input type="checkbox" name="enabled" ${o.enabled ? "checked" : ""}> Accept custom T-shirt orders</label>
 <label><input type="checkbox" name="embroidery" ${o.embroidery ? "checked" : ""}> Offer embroidery at the same fit and fabric price</label>
 <p>Each embroidered side includes a reference image and artwork for digitizing. Prepare the machine stitch file before production.</p>
 <p>These tees are made to order. Set a price per tee and one delivery fee per order. Sizes XS–XXL. Pausing orders keeps the designer available.</p>
 ${field("Delivery fee (₹)", "shipping", o.shipping / 100, "number", true, 'min="0" max="10000" step=".01"')}
 ${Object.entries(groups)
   .map(
     ([
       k,
       label,
     ]) => `<section data-group="${k}"><div class="spread"><h3>${label}s</h3><button type="button" class="btn outline small" data-tee-add>+ Add ${label.toLowerCase()}</button></div>
 ${o[k].map((v, i) => row(k, v, i)).join("")}</section>`,
   )
   .join("")}
 <h3>Price by fit and fabric (₹)</h3><p>Leave a price empty to disable that combination.</p><div class="table-wrap" id="tee-prices">${priceTable(o.fits, o.fabrics, (i, j) => o.prices?.[i]?.[j] / 100 || "")}</div>
 <button class="btn" type="submit">Publish Tee Lab</button></form>`;
}
function priceTable(fits, fabrics, value) {
  return `<table><thead><tr><th>Fit</th>${fabrics.map((f) => `<th>${esc(f)}</th>`).join("")}</tr></thead><tbody>${fits.map((f, i) => `<tr><th>${esc(f)}</th>${fabrics.map((m, j) => `<td><input class="input" type="number" min="1" max="100000" step=".01" style="min-width:105px" aria-label="${esc(f)} / ${esc(m)} price" value="${value(i, j)}"></td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
export function syncPrices(form) {
  const table = form.querySelector("#tee-prices");
  const rows = (k) => Array.from(form.querySelectorAll(`[data-group="${k}"] .tee-row`));
  const fits = rows("fits"),
    fabrics = rows("fabrics"),
    name = (r) => r.querySelector("[type=text]").value;
  const old = Array.from(table.querySelectorAll("tbody tr"), (tr) =>
    Array.from(tr.querySelectorAll("input"), (input) => input.value),
  );
  table.innerHTML = priceTable(
    fits.map(name),
    fabrics.map(name),
    (i, j) => old[fits[i].dataset.key]?.[fabrics[j].dataset.key] || "",
  );
  for (const group of [fits, fabrics]) group.forEach((r, i) => (r.dataset.key = i));
}
export function editTeeRow(button) {
  const group = button.closest("[data-group]"),
    k = group.dataset.group;
  if (button.hasAttribute("data-tee-remove")) button.closest(".tee-row").remove();
  else {
    group.insertAdjacentHTML("beforeend", row(k, k === "colors" ? ["", "#202020"] : ""));
    group.lastElementChild.querySelector("[type=text]").focus();
  }
  syncPrices(group.closest("form"));
}
export function readTeeEditor(form) {
  const f = new FormData(form);
  const result = {
    revision: Number(form.dataset.revision) + 1,
    enabled: f.has("enabled"),
    embroidery: f.has("embroidery"),
    prices: Array.from(form.querySelectorAll("#tee-prices tbody tr"), (tr) =>
      Array.from(tr.querySelectorAll("input"), (el) => Math.round(Number(el.value) * 100)),
    ),
    shipping: Math.round(Number(f.get("shipping")) * 100),
  };
  if (result.enabled && !result.prices.flat().some((p) => p >= 100))
    throw Error("Enter a price before accepting orders.");
  for (const [k, label] of Object.entries(groups)) {
    const rows = Array.from(form.querySelectorAll(`[data-group="${k}"] .tee-row`));
    const names = rows.map((r) => r.querySelector("[type=text]").value.trim());
    if (
      !rows.length ||
      rows.length > 24 ||
      names.some((n) => !n) ||
      new Set(names.map((n) => n.toLowerCase())).size !== names.length
    )
      throw Error(label + " options need 1–24 unique names.");
    result[k] =
      k === "colors" ? rows.map((r, i) => [names[i], r.querySelector("[type=color]").value]) : names;
  }
  return result;
}
