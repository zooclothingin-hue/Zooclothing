import {esc,btn,field,photo,textarea} from "./ui.js";
import {measurements} from "./measurements.mjs";

export const productPath=p=>"product/"+encodeURIComponent(p.id);
export const productLink=p=>location.origin+location.pathname+"#"+productPath(p);

export function carePanel(p){
 const details=[["Composition",p.fabric],["Fabric weight",p.gsm&&p.gsm+" GSM"],["Care",p.care]].filter(([,v])=>v);
 if(!details.length)return "";
 return `<details class="care-panel"><summary>Fabric &amp; care</summary><dl>${details.map(([label,v])=>`<dt>${label}</dt><dd>${esc(v)}</dd>`).join("")}</dl></details>`;
}
export function shareProduct(p){
 const text=encodeURIComponent(p.name+" · "+p.color+" — ZOO Clothing\n"+productLink(p));
 return `<div class="share-actions">${btn("Copy link","copy-link","text-link",`data-id="${esc(p.id)}"`)}
 <a class="text-link" href="https://wa.me/?text=${text}" target="_blank" rel="noopener noreferrer">Share on WhatsApp ↗</a></div>`;
}
export function compareButton(p,selected){
 return btn(`<span aria-hidden="true">${selected?"✓":"+"}</span> ${selected?"Added to compare":"Compare"}`,"compare-toggle","compare-switch",`data-id="${esc(p.id)}" aria-pressed="${selected}" aria-label="Compare ${esc(p.name)}"`);
}
export function compareBar(items){
 if(!items.length)return "";
 return `<div class="compare-bar"><div aria-hidden="true">${items.map(x=>photo(x)).join("")}</div><span>${items.length===1?"Select one more":items.length+" of 3"}</span>${btn("Compare","compare","btn accent small")}${btn("×","compare-clear","compare-clear",'aria-label="Clear comparison"')}</div>`;
}
export function comparison(items,guideFor,priceLabel,sizes){
 const guides=items.map(guideFor);
 const rows=items.map((p,i)=>guides[i]?.sizes.find(r=>r.size===sizes[p.id])||guides[i]?.sizes[0]);
 const row=(label,cell)=>`<tr><th scope="row">${label}</th>${items.map((p,i)=>`<td>${cell(p,i)||"—"}</td>`).join("")}</tr>`;
 return `<main id="main" class="section compare-page"><div class="section-heading"><div><p class="eyebrow">ZOO / Shop</p><h1>Compare products</h1>
 <p>${items.length?"Choose sizes to compare measurements where available.":"Select Compare on up to three products in the collection."}${items.length===3?'<span class="compare-tip"> Swipe across for all three products.</span>':""}</p></div>
 ${btn(items.length===3?"Back to shop":"Add products","clear-filters","btn outline")}</div>
 ${!items.length?"":`<div class="compare-scroll" role="region" aria-label="Product comparison" tabindex="0"><table><thead>
 <tr><th scope="col">${btn("Clear all","compare-clear","text-link")}</th>${items.map(p=>`<th scope="col"><a aria-label="${esc(p.name)}" href="#${productPath(p)}">${photo(p)}${esc(p.name)}</a>
 ${btn("Remove","compare-toggle","text-link",`data-id="${esc(p.id)}" aria-label="Remove ${esc(p.name)}"`)}</th>`).join("")}</tr></thead><tbody>
 ${row("Price",priceLabel)}
 ${row("Colour",p=>esc(p.color))}
 ${row("Fit",p=>esc(p.fit||"Regular"))}
 ${row("Fabric",p=>esc(p.fabric||""))}
 ${row("Weight",p=>p.gsm?esc(p.gsm)+" GSM":"")}
 ${row("Size",(p,i)=>guides[i]?`<select class="input" data-compare-size="${esc(p.id)}" aria-label="Size for ${esc(p.name)}">${guides[i].sizes.map(r=>`<option ${r.size===rows[i]?.size?"selected":""}>${esc(r.size)}</option>`).join("")}</select>`:esc(p.sizes.join(", ")))}
 ${measurements.filter(k=>rows.some(r=>r?.[k])).map(k=>row(k,(p,i)=>rows[i]?.[k]?esc(rows[i][k])+" "+esc(guides[i].unit):"")).join("")}
 ${row("Care",p=>esc(p.care||""))}</tbody></table></div>`}</main>`;
}

export function suggestions(list,priceLabel){
 if(!list.length)return '<p class="no-hits">No matches. Try a different name, colour or fit.</p>';
 return list.slice(0,5).map((p,i)=>`<div id="suggest-${i}" role="option" aria-label="${esc(p.name)} · ${esc(p.color)} · ${esc(priceLabel(p).replace(/<[^>]*>/g,""))}" aria-selected="false" data-action="product" data-id="${esc(p.id)}">${photo(p)}<span>${esc(p.name)}<small>${esc(p.color)} · ${esc(p.category)}</small></span><b>${priceLabel(p)}</b></div>`).join("");
}
export function resetForm(demo,email){
 return `<main id="main" class="section"><form id="reset-form" class="form-card"><h1>Forgot password?</h1>
 <p>${demo?"Demo accounts have no password. Sign in with your sample email. No reset email will be sent.":"Enter your account email to request a password reset link."}</p>
 ${demo?"":field("Email","email",email,"email",true,'autocomplete="email"')+'<button type="submit" class="btn">Send reset link</button>'}
 <p role="status"></p>${btn("Back to sign in","signin","text-link")}</form></main>`;
}
function options(book){
 return Object.entries(book).sort(([,a],[,b])=>Number(b.preferred)-Number(a.preferred));
}
export function savedAddresses(book){
 const list=options(book);
 return list.length?`<div class="field"><label for="delivery-choice">Saved addresses</label><select id="delivery-choice" name="choice">${list.map(([id,a])=>`<option value="${esc(id)}">${esc(a.label)} · ${esc(a.address)}${a.preferred?" (Default)":""}</option>`).join("")}<option value="">Use a new address</option></select></div>`:"";
}
export function addressPage(book,editing,demo){
 const list=options(book),a=book[editing]||{};
 return `<main id="main" class="section book-page">
 ${btn("← My account","account","text-link")}
 <div class="section-heading"><div><h1>Address book</h1><p>${demo?"Use sample details only. Demo addresses are saved in this browser.":"Your default address is filled in at checkout."}</p></div>
 ${!editing?btn("Add address","address-edit","btn"):""}</div>
 ${editing?`<form class="form-card" id="address-form"><h2>${editing==="new"?"Add address":"Edit address"}</h2>
 ${field("Label","label",a.label,"text",true,'placeholder="Home or work" maxlength="40"')}
 ${field("Full name","name",a.name,"text",true,'autocomplete="name" maxlength="100"')}
 ${field("Phone","phone",a.phone,"tel",true,'autocomplete="tel" pattern="[0-9+ \\(\\)\\-]{7,20}" maxlength="20"')}
 ${textarea("Delivery address","address",a.address).replace("<textarea ",'<textarea required maxlength="400" autocomplete="street-address" ')}
 ${field("PIN code","pin",a.pin,"text",true,'inputmode="numeric" autocomplete="postal-code" maxlength="6" pattern="[1-9][0-9]{5}"')}
 <label><input type="checkbox" name="preferred" ${a.preferred||!list.length?"checked disabled":""}> Use as default</label>
 <div class="book-actions"><button type="submit" class="btn">Save address</button>${btn("Cancel","address-cancel","text-link")}</div></form>`:
 list.length?`<div class="book-grid">${list.map(([id,v])=>{
  const attrs=`data-id="${esc(id)}"`;
  return `<article class="panel"><div class="spread"><h3>${esc(v.label)}</h3>${v.preferred?'<strong>Default</strong>':""}</div><p>${esc(v.name)}<br>${esc(v.address)} · ${esc(v.pin)}<br>${esc(v.phone)}</p>
 <div class="book-actions">${btn("Edit","address-edit","text-link",attrs)}${btn("Remove","address-remove","text-link",attrs)}${v.preferred?"":btn("Set as default","address-default","text-link",attrs)}</div></article>`;
 }).join("")}</div>`:'<p class="panel">Add your first address for faster checkout.</p>'}</main>`;
}
