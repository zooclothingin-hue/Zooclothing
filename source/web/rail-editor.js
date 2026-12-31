import {esc,btn,money,field} from "./ui.js";
import {railViews} from "./rail-data.js";

export function railEditor(products,selection,index,saved,dirty,enabled,assets){
 const {items}=selection;
 const product=id=>products.find(p=>p.id===id&&p.status==="published"&&p.image);
 const missing=items.some(it=>!product(it.id));
 const stale=dirty&&selection.revision!==(saved?.revision||0);
 const choices=products.filter(p=>p.status==="published"&&p.image&&!items.some(it=>it.id===p.id));
 const picker=(key,text)=>`<label>${text}<select class="input" data-rail-picker="${key}" ${!choices.length?"disabled":""}>
  <option value="">${choices.length?"Choose a product":"No other products"}</option>
  ${choices.map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.color)} · ${money(p.price)}</option>`).join("")}
 </select></label>`;
 const item=items[index],p=item&&product(item.id);
 const views=p&&railViews(p,item);
 const angle=(key,title,url)=>`<section class="rail-angle">
  <strong>${title}</strong>
  <div class="rail-shot">${url?`<img alt="${title}" src="${esc(url)}">`:`<span>${key==="side"?"Front photo turns sideways":"No back photo"}</span>`}</div>
  <label class="btn outline small local-file">${url?"Replace photo":"Upload photo"}<input type="file" aria-label="Choose ${title.toLowerCase()}" accept="image/png,image/webp,image/jpeg" data-rail-upload="${key}"></label>
  ${assets.length?`<select class="input" data-rail-asset="${key}" aria-label="Saved photos for ${title}"><option value="">Saved photos</option>${assets.map(a=>`<option value="${esc(a.id)}">${esc(a.alt)}</option>`).join("")}</select>`:""}
  <div class="rail-clear">
  ${key!=="front"&&url?btn("Remove photo","rail-clear","text-link",`data-key="${key}"`):""}
  ${item[key]!==undefined?btn(key==="front"?"Restore default":"Reset","rail-restore","text-link",`data-key="${key}"`):""}</div>
 </section>`;
 const piece=(it,i)=>{
  const prod=product(it.id);
  return `<button type="button" class="rail-piece" aria-pressed="${i===index}" data-action="rail-select" data-index="${i}">
   <span>${String(i+1).padStart(2,"0")}</span>
   ${prod?`<img src="${esc(railViews(prod,it).image)}" alt="">`:""}
   <b>${prod?esc(it.edit?.name??prod.name):"Unavailable"}</b>
  </button>`;
 };
 return `<div class="rail-editor">
  ${!enabled?'<p class="notice">This section is hidden. Show featured products in Website editor → Page layout.</p>':""}
  <section class="panel rail-lineup">
    <div class="spread"><strong>On the rail · ${items.length}</strong>${items.length<24?picker("add","Add to rail"):""}</div>
    <div class="rail-strip">${items.map(piece).join("")||"<p>Add a published product to start. Publishing an empty rail hides this section.</p>"}</div>
  </section>
  ${missing?'<p class="notice">Replace or remove unavailable products before publishing.</p>':""}
  ${item?`<section class="panel rail-current">
    <div class="spread"><h3>Piece ${index+1} of ${items.length}</h3>
     <div class="rail-buttons">${btn("← Earlier","rail-left","btn small outline",index?"":"disabled")}${btn("Later →","rail-right","btn small outline",index===items.length-1?"disabled":"")}${btn("Remove from rail","rail-remove","text-link")}</div>
    </div>
    <div class="rail-fields">${p?field("Product name","rail-name",item.edit?.name??p.name,"text",true,'maxlength="120"')+field("Price (₹)","rail-price",item.edit?.amount??p.price/100,"number",true,'min="1" step="0.01"'):""}${picker("replace","Replace product")}</div>
    ${p?`<p>Names and prices update across the shop when you publish. These photos are just for the rail.</p>
    <div class="rail-photo-head"><div><h3>Rail photos</h3>
    <p>Use matching portrait cutouts on a transparent background. JPG, PNG or WebP up to 8 MB.</p></div>
    <label>Hanger<select class="input" id="rail-hanger">${[["wood","Wood"],["matte","Black"],["none","Already in photo"]].map(([v,l])=>`<option value="${v}" ${views.hanger===v?"selected":""}>${l}</option>`).join("")}</select></label></div>
    <div class="rail-angles">${angle("front","Front view",views.image)}${angle("side","Side view",views.sideImage)}${angle("back","Back view",views.backImage)}</div>
    <p>The side shows while a piece hangs. Shoppers can turn it over when you add a back photo.</p>`:""}
   </section>`:""}
   <div class="panel look-save">
    <span role="status">${stale?"Collection changed. Discard edits to refresh.":dirty?"Unpublished changes":saved?.mode==="manual"?"Custom selection":"Automatic · Featured products"}</span>
    ${!dirty&&items.length&&enabled?'<a href="index.html#new-collection" target="_blank" rel="noopener" class="text-link">View in shop</a>':""}
    ${dirty?btn("Discard edits","rail-discard","btn outline"):saved?.mode==="manual"?btn("Use featured products","rail-auto","btn outline"):""}
    ${btn("Publish collection","rail-save","btn",dirty&&!missing&&!stale?"":"disabled")}
   </div></div>`;
}
