import {FIT_KINDS} from "./content-model.mjs";
import {esc,safe,btn} from "./ui.js";

export function mergeFits(base,changes){
 return {...base,fitGallery:structuredClone(changes.fitGallery),enabled:{...base.enabled,fits:changes.enabled.fits}};
}

// Use the catalogue fit even when the display name has been edited.
export function fitDestination(products,kind,item){
 const category=FIT_KINDS[kind];
 const published=products.filter(p=>p.status==="published"&&p.category===category);
 const matches=published.filter(p=>(p.fit||"Regular")===item.cut);
 const product=matches.find(p=>p.id===item.product);
 if(!matches.length)return {matches,category:published.length?category:"All",fit:"",
  text:published.length?"Shop all "+category.toLowerCase():"Shop all products"};
 return {matches,category,fit:item.cut,product,
  text:item.button||(product?"View product":"Shop "+item.label.toLowerCase())};
}

export function selectedFit(gallery,selection={},preview=false){
 const items=kind=>gallery[kind].items.filter(item=>preview||item.visible);
 const kinds=Object.keys(FIT_KINDS).filter(k=>items(k).length);
 if(!kinds.length)return null;
 const kind=kinds.includes(selection.kind)?selection.kind:kinds[0];
 const list=items(kind);
 const item=list.find(i=>i.cut===selection.cut)||list.find(i=>i.cut===gallery[kind].start)||list[0];
 return {kind,item,kinds,list};
}

// Mirror a pattern half at the centre seam. Width, sleeve, waist and length
// vary independently so the silhouette stays legible at phone size.
const patterns={
 Oversized:[30,43,28,91,49], Regular:[25,35,25,87,42],
 Slim:[23,32,19,86,39], Relaxed:[28,39,26,88,46], Boxy:[31,39,30,76,49]
};
export function silhouette(kind,cut){
 const [w,s,waist,h,span]=patterns[cut];
 const shirt=kind==="shirts",edge=shirt?w+9:span;
 const shoulder=shirt?25:22;
 const sleeve=shirt?
  'L'+(edge+2)+' 50 L'+(edge+1)+' 85 L'+(edge-9)+' 85 L'+(w-2)+' 57 L'+(w-2)+' 40':
  'L'+edge+' '+s+' l-13 6 L'+(w-1)+' '+(s-4);
 const d='M0 7 L11 6 Q'+w+' 13 '+(w+4)+' '+shoulder+' '+sleeve+' Q'+(waist-2)+' 61 '+(w-1)+' '+(h-2)+' Q15 '+h+' 0 '+h;
 const details=shirt?
  '<path d="M11 6L15 20L7 17L1 23M12 7L0 18 M1 19V'+h+' M'+(edge+1)+' 79h-10M'+(w-2)+' 38q-1-12 5-19"/><path d="M6 31H18V43L12 45L6 43Z M6 34H18"/>' :
  '<path d="M11 6Q10 14 0 14M14 8Q11 17 0 17 M'+(w+3)+' 20Q'+(w-1)+' 25 '+(w-1)+' '+(s-4)+' M'+(edge-1)+' '+(s-3)+'l-13 6 M'+(w-1)+' '+(h-5)+'Q15 '+(h-3)+' 0 '+(h-3)+'"/>';
 const half='<path d="'+d+'"/><g class="fg-seams">'+details+'</g>';
 return '<svg class="fg-sketch" viewBox="0 0 110 96" aria-hidden="true"><g transform="translate(55 0)">'+half+'<g transform="scale(-1 1)">'+half+'</g>'+
 (shirt?Array.from({length:6},(_,i)=>'<circle cx="0" cy="'+(24+i*9)+'" r="1.05"/>').join(""):"")+'</g></svg>';
}

function marker(point,i,open){
 if(!point.label.trim())return "";
 const {x,y,label}=point;
 const side=(x>=30&&x<50)||x>74?"left":"right";
 return btn('<span>'+esc(label)+'</span>',"fg-point","fg-point "+side+(x<21?" near-left":x>79?" near-right":"")+(y<20?" near-top":""),
  'aria-label="'+esc(label)+'" aria-pressed="'+(i===open)+'" data-point="'+i+'" style="left:'+Number(x)+'%;top:'+Number(y)+'%"');
}

export function fitView(gallery,products,selection={},preview=false){
 const selected=selectedFit(gallery,selection,preview);
 if(!selected)return "";
 const {kind,kinds,list,item}=selected;
 const destination=fitDestination(products,kind,item);
 const index=list.indexOf(item);
 const open=item.points.findIndex(p=>p.label.trim());
 const textSize=Math.min(6.75,60.75/Math.max(1,item.label.length));
 return `<div class="fg-layout">
  <div class="fg-head">
   <h2>${esc(gallery.heading)}</h2>
   <div class="fg-tabs" role="group" aria-label="Clothing type">${kinds.map(k=>btn(FIT_KINDS[k],"fg-kind","fg-tab",`aria-pressed="${k===kind}" data-kind="${k}"`)).join("")}</div>
  </div>
  <div class="fg-stage">
   <img loading="${preview?"eager":"lazy"}" alt="${esc(item.label)} · ${FIT_KINDS[kind]}" src="${esc(safe(item.image))}" width="900" height="900">
   ${item.points.map((point,i)=>marker(point,i,open)).join("")}
  </div>
  <div class="fg-info" aria-live="polite" aria-atomic="true">
   <h3 style="--fg-size:${textSize}cqw">${esc(item.label)}<sup aria-hidden="true">0${index+1}</sup></h3>
   <p>${esc(item.description)}</p>
   ${btn(esc(destination.text)+'<svg viewBox="0 0 28 16" aria-hidden="true"><path d="M1 8h25m-7-6 7 6-7 6"/></svg>',"fg-shop","fg-shop")}
  </div>
  <div class="fg-choices" role="group" aria-label="Choose a fit">${list.map(row=>btn(silhouette(kind,row.cut)+'<span>'+esc(row.label)+'</span>',"fg-cut","fg-choice",
   `aria-pressed="${row===item}" data-cut="${row.cut}"`)).join("")}</div>
 </div>`;
}
export function fitSection(gallery,products,selection){
 const view=fitView(gallery,products,selection);
 return view?`<section class="fit-gallery" id="shop-by-fit" aria-label="${esc(gallery.heading)}">${view}</section>`:"";
}

export function togglePoint(b){
 const stage=b.closest(".fg-stage");
 const show=b.getAttribute("aria-pressed")!=="true";
 for(const el of stage.querySelectorAll(".fg-point"))el.setAttribute("aria-pressed",String(el===b&&show));
}

// Keep the previous photo until the replacement can be painted.
export function switchFit(host,gallery,products,selection,action){
 const old=host.querySelector(".fg-stage img");
 host.innerHTML=fitView(gallery,products,selection);
 host.querySelector('[data-action="'+action+'"][aria-pressed="true"]')?.focus({preventScroll:true});
 const next=host.querySelector(".fg-stage img");
 if(old?.naturalWidth&&next&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  old.alt="";old.setAttribute("aria-hidden","true");
  next.after(old);
  next.loading="eager";
  next.decode().then(()=>{
   if(!old.isConnected)return;
   old.animate([{opacity:1},{opacity:0}],{duration:400,easing:"ease-out"}).finished.then(()=>old.remove(),()=>old.remove());
  }).catch(()=>old.remove());
 }
}
