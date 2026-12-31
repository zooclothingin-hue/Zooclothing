import {FIT_KINDS,DEFAULT_FITS} from "./content-model.mjs";
import {fitDestination,fitView,selectedFit,togglePoint} from "./fit-gallery.js";
import {esc,btn,field,safe} from "./ui.js";
import {rearrange} from "./rail-data.js";

let selection={},phone=false,observer,point=null;
const current=draft=>selectedFit(draft.fitGallery,selection,true);
const textInput=(title,name,value,max,optional=false)=>field(title,name,value,"text",!optional,`maxlength="${max}"`);
const button=(label,action,attrs="")=>btn(label,"fit-"+action,"btn outline small",attrs);

function pointFields(p,i){
 return `<div class="fit-pin">
  ${textInput("Label "+(i+1),"pin-"+i,p.label,24,true)}
  <div class="two">${["x","y"].map(k=>`<label>${k==="x"?"Left to right":"Top to bottom"}
    <input type="range" name="pin-${i}-${k}" min="3" max="97" value="${p[k]}"></label>`).join("")}</div>
 </div>`;
}

export function editor(draft,products,stale,imageField,check){
 const {kind,item,list}=current(draft);
 const index=list.indexOf(item),category=FIT_KINDS[kind],group=draft.fitGallery[kind];
 const {matches,product,text}=fitDestination(products,kind,item);
 const targetUnavailable=item.product&&!product;
 const choices=list.map((row,i)=>
  `<button type="button" class="slide-pick" data-action="fit-edit" data-index="${i}" aria-pressed="${row===item}">
    <img class="slide-thumb" src="${esc(safe(row.image))}" alt="">
    <span>${esc(row.cut)}<small>${row.visible?row.cut===group.start?"Opens first":"Shown":"Hidden"}</small></span>
  </button>`).join("");
 return `<div class="slide-work fit-work">
 <div class="panel fit-controls">
  <div class="spread">
   <div class="fit-kind">${Object.entries(FIT_KINDS).map(([k,name])=>button(name,"kind",`data-kind="${k}" aria-pressed="${k===kind}"`)).join("")}</div>
   ${check("Show on homepage","fit-enabled",draft.enabled.fits)}
  </div>
  <div class="slide-list">${choices}</div>
 </div>
 <form id="fit-form" class="panel stack">
  <div class="spread"><h3>${category} · ${item.cut}</h3>
   <div class="slide-order">${button("Earlier","earlier",index?"":"disabled")}${button("Later","later",index===list.length-1?"disabled":"")}</div>
  </div>
  <div class="spread">${check("Show this fit","visible",item.visible)}
  ${button(group.start===item.cut?"Opens first":"Open first","first",group.start===item.cut||!item.visible?"disabled":"")}</div>
  ${imageField("Fit photo","fit-image",item.image)}
  <div class="spread"><small>Use a centred, square photo.</small>${btn("Restore original","fit-restore","text-link")}</div>
  ${textInput("Fit name","fit-label",item.label,16)}
  <div class="field"><label for="fit-text">Description</label><textarea id="fit-text" name="fit-text" maxlength="125" required>${esc(item.description)}</textarea></div>
  <div class="field"><label for="fit-product">Shopping button opens</label>
   <select name="fit-product" id="fit-product">
   <option value="">${matches.length?"All matching products ("+matches.length+")":text+" · no matches"}</option>
   ${matches.map(p=>`<option value="${esc(p.id)}" ${p===product?"selected":""}>${esc(p.name)} · ${esc(p.color)}</option>`).join("")}
   </select>
  </div>
  <p>${targetUnavailable?"The linked product is no longer available. ":""}${matches.length?"Matches published "+category.toLowerCase()+" with the "+item.cut.toLowerCase()+" fit.":"Assign this fit to a published item in Products to link it here. Until then, shoppers can browse the collection."}</p>
  ${matches.length?textInput("Button text (optional)","fit-button",item.button,28,true):""}
  <details class="slide-options"><summary>Photo labels</summary>
   <p>Use the sliders to move each label. Clear its text to hide it.</p>
   ${item.points.map(pointFields).join("")}
  </details>
  <details class="slide-options"><summary>Section heading</summary>
   ${textInput("Heading for both tabs","fit-title",draft.fitGallery.heading,30)}
  </details>
 </form>
 <div class="fit-preview panel">
  <div class="spread"><h3>Preview</h3><div class="fit-kind">${button("Desktop","desktop",`aria-pressed="${!phone}"`)}${button("Phone","phone",`aria-pressed="${phone}"`)}</div></div>
  <p id="fit-note" role="status"></p>
  <div id="fit-frame"><div class="fit-gallery"></div></div>
  <p id="fit-link-note"></p>
 </div>
 <div class="panel look-save">
  <span>${stale?"Website changed. Reset the draft in Website editor.":"Only Shop by fit will be published."}</span>
  <a href="index.html#shop-by-fit" class="text-link" target="_blank" rel="noopener">View in shop</a>
  ${btn("Discard edits","fit-reset","btn outline")}
  ${btn("Publish fits","fit-publish","btn",stale?"disabled":"")}
 </div>
 </div>`;
}

export function refreshFitPreview(draft,products){
 const frame=document.getElementById("fit-frame");
 if(!frame)return;
 const {item,kind}=current(draft),host=frame.firstElementChild;
 const thumb=document.querySelector(".fit-controls .slide-pick[aria-pressed=true] img");
 if(thumb&&thumb.getAttribute("src")!==item.image)thumb.src=safe(item.image);
 const dest=fitDestination(products,kind,item);
 host.innerHTML=fitView(draft.fitGallery,products,selection,true);
 if(point!==null){
  for(const el of host.querySelectorAll("[data-point]"))el.setAttribute("aria-pressed",String(Number(el.dataset.point)===point));
 }
 document.getElementById("fit-note").textContent=!draft.enabled.fits?"This section is hidden on the homepage.":!item.visible?"This fit is hidden. It appears here for editing only.":"";
 document.getElementById("fit-link-note").textContent=dest.product?"Opens "+dest.product.name:"Opens "+(dest.fit?dest.fit.toLowerCase()+" ":"all ")+(dest.category==="All"?"products":dest.category.toLowerCase())+".";
 const resize=()=>{
  const room=window.innerWidth>960?Math.max(270,window.innerHeight-337):Infinity;
  const w=phone?390:1280;
  host.style.width=w+"px";
  const scale=Math.min(1,(frame.parentElement.clientWidth-32)/w,room/Math.max(1,host.offsetHeight));
  frame.style.width=Math.ceil(w*scale)+"px";
  host.style.transform="scale("+scale+")";
  frame.style.height=Math.ceil(host.offsetHeight*scale)+"px";
 };
 // Keep the preview in sync when the sidebar or viewport changes.
 observer?.disconnect();
 observer=new ResizeObserver(resize);
 observer.observe(frame.parentElement);
 observer.observe(host);
 observer.observe(document.documentElement);
 resize();
}
export function stopFitPreview(){
 observer?.disconnect();
 observer=null;
}
export function readFitForm(draft,changed){
 const form=document.getElementById("fit-form");
 if(!form)return;
 const f=new FormData(form),{item,kind,list}=current(draft);
 item.description=f.get("fit-text");item.label=f.get("fit-label");
 item.visible=f.has("visible");item.product=f.get("fit-product");
 if(f.has("fit-button"))item.button=f.get("fit-button");
 item.image=f.get("fit-image");
 draft.fitGallery.heading=f.get("fit-title");
 item.points.forEach((p,i)=>{
  p.label=f.get("pin-"+i);
  for(const key of ["x","y"])p[key]=Number(f.get("pin-"+i+"-"+key));
 });
 point=changed?.name?.startsWith("pin-")?Number(changed.name.split("-")[1]):null;
 if(changed?.name==="visible"){
  const group=draft.fitGallery[kind];
  selection={kind,cut:item.cut};
  if(!list.some(row=>row.visible&&row.cut===group.start))group.start=list.find(row=>row.visible)?.cut||item.cut;
 }
}

export function editFit(draft,b,action){
 const {kind,item,list}=current(draft),group=draft.fitGallery[kind];
 const i=list.indexOf(item);
 point=null;
 switch(action){
  case "fg-kind":case "fit-kind":selection={kind:b.dataset.kind,cut:draft.fitGallery[b.dataset.kind].start};break;
  case "fg-cut":selection={kind,cut:b.dataset.cut};break;
  case "fg-point":togglePoint(b);return false;
  case "fit-edit":selection={kind,cut:list[Number(b.dataset.index)].cut};break;
  case "fit-earlier":case "fit-later":
   group.items=rearrange(list,i,i+(action==="fit-earlier"?-1:1));break;
  case "fit-first":group.start=item.cut;break;
  case "fit-restore":{
   const original=DEFAULT_FITS[kind].items.find(x=>x.cut===item.cut);
   item.image=original.image;
   item.points=item.points.map((p,i)=>({...p,x:original.points[i].x,y:original.points[i].y}));
   break;
  }
  case "fit-phone":case "fit-desktop":phone=action==="fit-phone";break;
 }
 return true;
}
