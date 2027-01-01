import {esc,btn,icon,money} from "./ui.js";
import {sale,upcoming} from "./commerce.mjs";
import {searchProducts} from "./customer-tools.mjs";

const list=value=>Array.isArray(value)?value:value?[value]:[];
const labels={size:"Size",color:"Colour",fit:"Fit",available:"Availability",min:"From",max:"Up to"};
export const countLabel=n=>n+(n===1?" product":" products");
const selections=f=>Object.keys(labels).flatMap(key=>list(f[key]).map(value=>({key,value})));
export function matchingProducts(items,f,query,sort,commerce){
 const sizes=list(f.size),colors=list(f.color),fits=list(f.fit);
 const now=Date.now(),prices=new Map(items.map(p=>[p,sale(p,commerce,now)]));
 const matches=items.filter(p=>{
  if(colors.length&&!colors.includes(p.color)||fits.length&&!fits.includes(p.fit||"Regular"))return false;
  const eligible=sizes.length?sizes.filter(s=>p.sizes.includes(s)):p.sizes;
  if(!eligible.length)return false;
  if(f.available){
   if(upcoming(p,now))return false;
   const stocked=eligible.some(s=>p.stock?.[s]>0);
   if(f.available==="In stock"?!stocked:stocked)return false;
  }
  const price=prices.get(p);
  return (!f.min||price>=Math.round(Number(f.min)*100))&&(!f.max||price<=Math.round(Number(f.max)*100));
 });
 const results=searchProducts(matches,query);
 if(sort==="low"||sort==="high")results.sort((a,b)=>(prices.get(a)-prices.get(b))*(sort==="low"?1:-1));
 else if(!query.trim())results.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured));
 return results;
}
export function activeFilters(f){
 const selected=selections(f);
 return selected.map(({key,value})=>{
  const text=labels[key]+" "+(key==="min"||key==="max"?money(Number(value)*100):value);
  return btn(esc(text)+icon("close"),"remove-filter","refine-token",`data-key="${key}" data-value="${esc(value)}" aria-label="Remove ${esc(text)}"`);
 }).join("")+(selected.length?btn("Clear all","reset-facets","refine-clear"):"");
}
export const filterButton=f=>{
 const count=selections(f).length;
 return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/></svg>Filters${count?` <b>${count}</b>`:""}`;
};
export function toolbar(categories,category,nav,query,sort,f){
 const tabs=categories.map(v=>btn(esc(nav.find(n=>n.category===v)?.label||v),"browse-category","browse-tab",`data-cat="${esc(v)}" aria-pressed="${v===category}"`)).join("");
 return `<div class="browse-tabs" role="group" aria-label="Product categories">${tabs}</div>
 <div class="filters browse-tools">
  ${btn(filterButton(f),"open-filters","browse-trigger",'aria-haspopup="dialog"')}
  ${btn('<span aria-hidden="true"></span>In stock',"stock-only","stock-only",`aria-pressed="${f.available==="In stock"}"`)}
  <div class="smart-search">${icon("search")}<input class="search" id="search" type="search" placeholder="Search collection" aria-label="Search products" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="suggestions" aria-autocomplete="list" value="${esc(query)}"><div role="listbox" id="suggestions" aria-label="Suggested products" hidden></div></div>
  <label class="browse-sort"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 20V4l-4 4m4-4 4 4m6-4v16l-4-4m4 4 4-4"/></svg>
  <select id="sort" aria-label="Sort products"><option value="new">Featured</option><option value="low" ${sort==="low"?"selected":""} aria-label="Price low to high">Price ↑</option><option value="high" ${sort==="high"?"selected":""} aria-label="Price high to low">Price ↓</option></select></label>
 </div><div class="refine-active">${activeFilters(f)}</div>`;
}

const tones={black:"222322",white:"fff",bone:"efe8d8",cream:"fff2d4",olive:"727648",khaki:"c4af8b",brown:"885d47",tan:"bd9463",beige:"d5c6a4",grey:"999",gray:"999",charcoal:"464646",red:"b93837",blue:"4779bc",navy:"22304b",green:"418055",yellow:"f2ce42",orange:"f18a40",purple:"8659ae",pink:"e9a4bb",indigo:"364566",maroon:"742637",teal:"287b7a"};
function swatch(value){
 const match=value.toLowerCase().split(/[^a-z]+/).find(word=>Object.hasOwn(tones,word));
 return match?`<i aria-hidden="true" style="background:#${tones[match]}"></i>`:"";
}
function group(key,values,f){
 const choices=[...new Set([...values,...list(f[key])].filter(Boolean))];
 if(!choices.length)return "";
 const options=choices.map(v=>`<label><input type="checkbox" name="${key}" value="${esc(v)}" ${list(f[key]).includes(v)?"checked":""}><span>${key==="color"?swatch(v):""}${esc(v)}</span></label>`).join("");
 return `<fieldset><legend>${labels[key]}</legend><div class="refine-options refine-${key}">${options}</div></fieldset>`;
}
export function openFilters(items,f,order,count,apply){
 const dialog=document.createElement("dialog");
 dialog.className="refine-sheet";
 dialog.setAttribute("aria-labelledby","refine-title");
 const sizes=[...new Set(items.flatMap(p=>p.sizes))].sort((a,b)=>order.indexOf(a)-order.indexOf(b));
 const price=(key,label,placeholder)=>`<label>${label}<span>₹<input name="${key}" type="number" min="0" step="0.01" inputmode="decimal" placeholder="${placeholder}" value="${esc(f[key])}" aria-describedby="range-error"></span></label>`;
 dialog.innerHTML=`<form id="refine-form" novalidate>
  <div class="refine-head"><h2 id="refine-title">Filters</h2><button type="button" aria-label="Close filters" autofocus>${icon("close")}</button></div>
  <div class="refine-body">
   ${group("size",sizes,f)}
   ${group("color",items.map(p=>p.color),f)}
   ${group("fit",items.map(p=>p.fit||"Regular"),f)}
   <fieldset><legend>Price range</legend><div class="refine-price">${price("min","Minimum","0")}${price("max","Maximum","Any")}</div><p id="range-error" role="alert"></p></fieldset>
   ${group("available",["In stock","Sold out"],f)}
  </div>
  <div class="refine-actions"><button type="button" class="refine-clear">Clear all</button><button class="btn" type="submit" aria-live="polite"></button></div>
 </form>`;
 document.body.append(dialog);
 const form=dialog.querySelector("form"),submit=form.querySelector('[type="submit"]'),error=form.querySelector("#range-error");
 function update(){
  const data=new FormData(form),draft={};
  for(const key of ["size","color","fit"])if(data.has(key))draft[key]=data.getAll(key);
  for(const key of ["min","max","available"])if(data.get(key))draft[key]=data.get(key);
  const invalid=!form.elements.min.validity.valid||!form.elements.max.validity.valid;
  error.textContent=invalid?"Enter a positive price or zero, with up to two decimals.":draft.min&&draft.max&&Number(draft.min)>Number(draft.max)?"Minimum price must not exceed maximum price.":"";
  submit.disabled=!!error.textContent;
  submit.textContent=submit.disabled?"Check price range":"Show "+countLabel(count(draft));
  return draft;
 }
 form.oninput=e=>{
  if(e.target.name==="available"&&e.target.checked)for(const option of form.elements.available)if(option!==e.target)option.checked=false;
  update();
 };
 form.querySelector(".refine-clear").onclick=()=>{
  for(const input of form.querySelectorAll("input"))if(input.type==="checkbox")input.checked=false;else input.value="";
  update();
 };
 form.querySelector(".refine-head button").onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>dialog.remove();
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation();
  const draft=update();
  if(!submit.disabled){dialog.close();apply(draft)}
 };
 update();
 dialog.showModal();
}
