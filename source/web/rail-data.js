import {safe,money} from "./ui.js";
import {sale} from "./commerce.mjs";

export function readRail(products, settings, limit=8){
 const items=settings?.mode==="manual" ? settings.items||[] :
  products.filter(p=>p.status==="published"&&p.featured&&p.image).slice(0,limit).map(p=>({id:p.id}));
 return {items:items.map(item=>({...item})),revision:settings?.revision||0};
}

// Keep the model photos in the catalogue. Only the original samples have matching cutouts.
export function railViews(p,item){
 const sample=/^zoo-00[1-7]$/.test(p.id)&&
  (p.image==="assets/catalog.webp"&&p.tile===Number(p.id.at(-1))-1||
   p.id==="zoo-001"&&p.image==="assets/black-front.webp"||
   p.id==="zoo-007"&&p.image==="assets/olive-front.webp");
 const file="assets/rail-"+p.id.at(-1);
 const front=item.front||(sample?file+".webp":p.image);
 const side=item.side??(item.front?null:sample?file+"-side.webp":p.photos?.Side);
 const back=item.back??(item.front?null:sample?(p.id==="zoo-006"?null:file+"-back.webp"):p.photos?.Back);
 return {image:safe(front),sideImage:side?safe(side):undefined,backImage:back?safe(back):undefined,
  hanger:item.hanger||"wood"};
}

export function railGarments(products,commerce,limit){
 const byId=new Map(products.map(p=>[p.id,p]));
 return readRail(products,commerce?.rail,limit).items.flatMap(item=>{
  const p=byId.get(item.id);
  if(!p?.image||p.status!=="published")return [];
  return [{id:p.id,name:p.name,tag:money(sale(p,commerce)),description:p.description,
   details:[...new Set([p.color,p.fit,p.category].filter(Boolean))],...railViews(p,item)}];
 });
}

export function rearrange(items,from,to){
 const next=items.slice();
 if(from>=0&&to>=0&&from<items.length&&to<items.length)next.splice(to,0,...next.splice(from,1));
 return next;
}
