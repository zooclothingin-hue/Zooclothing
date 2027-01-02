import {esc} from "./ui.js";
import {cardImages} from "./storefront.js";

// A short-lived display list for the first page of the shop. Never hydrate
// shared application state, shopping lists or order calculations from storage.
const ttl=15*60*1000;
const limit=16;
const key=project=>"zoo-catalog-preview-v1:"+project;

function card(p){
 if(!p||typeof p.id!=="string"||!/^[\w-]{2,80}$/.test(p.id)||
    typeof p.name!=="string"||!p.name.trim()||typeof p.image!=="string"||
    p.image.length>1024||!(/^(assets\/[\w.-]+|https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/[\w./,%~-]+)$/.test(p.image)))return null;
 const tile=Number.isInteger(p.tile)&&p.tile>=0&&p.tile<6?p.tile:null;
 return {id:p.id,name:p.name.slice(0,140),image:p.image,tile};
}

export function rememberCatalog(project,items,sample,now=Date.now()){
 if(!project)return;
 try{
  const cards=Object.values(items).filter(p=>p?.status==="published")
   .sort((a,b)=>Number(!!b.featured)-Number(!!a.featured))
   .slice(0,limit).map(card).filter(Boolean);
  if(!cards.length){localStorage.removeItem(key(project));return}
  localStorage.setItem(key(project),JSON.stringify({time:now,sample,cards}));
 }catch{/* Storage may be disabled or full. Live data still works. */}
}

export function catalogPreview(project,now=Date.now()){
 if(!project)return "";
 try{
  const data=JSON.parse(localStorage.getItem(key(project)));
  if(!data)return "";
  if(!Number.isFinite(data.time)||data.time>now||now-data.time>=ttl){
   localStorage.removeItem(key(project));return "";
  }
  const cards=data.cards.slice(0,limit).map(card).filter(Boolean);
  if(!cards.length)return "";
  return `<main id="main" class="browse"><section class="section" aria-busy="true" data-catalog-preview>
   <div class="browse-heading"><div><h1>Shop</h1><p role="status">${data.sample?"Sample collection · Checking for new products…":"Refreshing prices and availability…"}</p></div></div>
   <div class="grid">${cards.map(p=>`<article class="product-card">
    <div class="product-media"><a class="product-open" href="#product/${p.id}">${cardImages(p)}</a></div>
    <div class="product-info"><a href="#product/${p.id}">${esc(p.name)}</a></div></article>`).join("")}</div>
  </section></main>`;
 }catch{return ""}
}
