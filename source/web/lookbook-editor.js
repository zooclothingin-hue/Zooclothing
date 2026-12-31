import {lookbookProducts} from "./lookbook-data.js";
import {btn,esc,photo} from "./ui.js";

export function readLineup(products,settings){
 const mode=settings?.mode==="manual"?"manual":"auto";
 return {mode,revision:settings?.revision||0,ids:mode==="manual"?[...(settings.ids||[])]:lookbookProducts(products).map(p=>p.id)};
}

export function changeLineup(current,action,index,id){
 const ids=[...current.ids];
 if(action==="choose"){
  if(!id||index<0||index>ids.length||index>=4||ids.includes(id))return current;
  ids[index]=id;
 }else if(action==="remove"){
  ids.splice(index,1);
 }else if(action==="earlier"||action==="later"){
  const target=index+(action==="earlier"?-1:1);
  if(target<0||target>=ids.length)return current;
  [ids[index],ids[target]]=[ids[target],ids[index]];
 }
 return {...current,mode:"manual",ids};
}

export function lookbookEditor(products,selection,saved,dirty,promotionVisible){
 const visible=products.filter(p=>p.status==="published"&&p.image);
 const {mode,ids}=selection;
 const stale=dirty&&selection.revision!==(saved?.revision||0);
 const custom=mode==="manual";
 const missing=ids.some(id=>!visible.some(p=>p.id===id));
 const remaining=visible.filter(p=>!ids.includes(p.id));
 const picker=i=>`<label>${i===ids.length?"Add product":"Replace product"}
  <select class="input" aria-label="${i===ids.length?"Add product":"Replace look 0"+(i+1)}" data-look-picker="${i}" ${remaining.length?"":"disabled"}>
  <option value="">${remaining.length?"Choose a product":"No more products"}</option>
  ${remaining.map(item=>`<option value="${esc(item.id)}">${esc(item.name)} · ${esc(item.color)} · ${esc(item.id)}</option>`).join("")}
  </select></label>`;
 const card=(id,i)=>{
  const p=visible.find(item=>item.id===id);
  const key=`data-index="${i}"`;
  return `<article class="panel look-item">
   <div class="look-image">${p?photo(p):'<span>Unavailable</span>'}<strong>Look 0${i+1}</strong></div>
   <div class="look-description"><h3>${p?esc(p.name):"Product unavailable"}</h3>
    <p>${p?esc(p.color)+" · ":""}${esc(id)}</p></div>
   ${picker(i)}
   <div class="look-move">
    ${btn("Earlier","look-earlier","btn small outline",key+(i===0?" disabled":""))}
    ${btn("Later","look-later","btn small outline",key+(i===ids.length-1?" disabled":""))}
   </div>
   <div class="look-actions">${products.some(x=>x.id===id)?btn("Edit product","edit-product","text-link",`data-id="${esc(id)}"`):""}
    ${btn("Remove","look-remove","text-link",key)}</div>
  </article>`;
 };
 return `<section class="look-editor">
 <div class="panel look-controls">
 <div><strong>${custom?"Custom selection":"Automatic selection"} · ${ids.length} of 4</strong>
 <p>${custom?"The photos follow the order shown below.":"Featured products appear first. Change any look to customise the selection."}</p></div>
 ${btn(custom?"Use automatic selection":"Keep these products",custom?"look-auto":"look-manual","btn outline")}
 </div>
 ${!promotionVisible?'<p class="notice">The homepage promotion is hidden. Enable it in Website editor under Page layout to display the lookbook.</p>':""}
 ${!visible.length?'<p class="notice">Publish a product with a photo to start your lookbook.</p>':""}
 ${missing?'<p class="notice">Replace or remove unavailable products. They are hidden from shoppers.</p>':""}
 ${custom&&!ids.length?'<p class="notice">An empty selection hides the lookbook on the homepage.</p>':""}
 <div class="look-grid">
 ${ids.map(card).join("")}
 ${ids.length<4&&remaining.length?`<div class="panel look-item look-add"><div class="look-image"><strong>Look 0${ids.length+1}</strong><span aria-hidden="true">+</span></div>${picker(ids.length)}</div>`:""}
 </div>
 <p class="look-note">Remove takes a product out of the lookbook only. Edits saved through Edit product apply everywhere in your shop.</p>
 <div class="panel look-save">
 <span role="status">${stale?"Another change was saved. Discard edits to reload.":dirty?"Unsaved changes":"No unsaved changes"}</span>
 ${!dirty&&promotionVisible&&lookbookProducts(products,saved).length?'<a class="text-link" href="index.html#lookbook" target="_blank" rel="noopener">View in shop</a>':""}
 ${dirty?btn("Discard edits","look-reset","btn outline"):""}
 ${btn("Save lookbook","look-save","btn",!dirty||stale||missing?"disabled":"")}
 </div></section>`;
}
