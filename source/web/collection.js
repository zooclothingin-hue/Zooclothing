import {btn,esc,money} from "./ui.js";
import {upcoming,comboCount} from "./commerce.mjs";

export function fitStrip(active="",extras=[]){
 const fits=[...new Set(["Oversized","Regular","Slim","Relaxed","Boxy",...extras])];
 return `<div class="fit-strip"><h2>Shop by fit</h2><div>${["",...fits].map(key=>
  btn(key?["Regular","Relaxed","Slim","Boxy"].includes(key)?key+" fit":esc(key):"All fits","shop-fit","fit-choice",`data-fit="${esc(key)}" aria-pressed="${active===key}"`)
 ).join("")}</div></div>`;
}
export function clock(when,now=Date.now()){
 const seconds=Math.ceil(Math.max(0,when-now)/1000);
 if(!seconds)return "Available now";
 const days=Math.floor(seconds/86400);
 return (days?days+"d ":"")+[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
}
export function dropBadge(p,detail=false){
 if(!p.releaseAt)return "";
 const date=new Date(p.releaseAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})+" IST";
 return `<div class="drop-clock${detail?" release-time":""}">
 <span>${detail?esc(date):"Limited edition"}</span><time datetime="${new Date(p.releaseAt).toISOString()}" data-release="${p.releaseAt}">${clock(p.releaseAt)}</time></div>`;
}
export function comboBanner(rule){
 if(!rule?.enabled)return "";
 return `<div class="combo-banner"><div><h2>Build your own combo</h2><p>Mix ${rule.minimum} or more different styles for ${rule.percent}% off your bag.</p></div>${btn("Build my combo","combo","btn accent")}</div>`;
}
export function comboStatus(rule,products,cart,amounts){
 if(!rule?.enabled)return "";
 const left=rule.minimum-comboCount(products,cart);
 return `<div class="combo-status" role="status">${amounts.comboDiscount?
  "Combo unlocked · You save "+money(amounts.comboDiscount):
  left>0?`Add ${left} more ${left===1?"style":"styles"} for ${rule.percent}% off`:"Combo unlocked"}</div>`;
}
export function comboPicker(p,cart){
 if(upcoming(p))return "";
 const left=s=>p.stock[s]-(cart.find(item=>item.id===p.id&&item.size===s)?.qty||0);
 const choices=p.sizes.filter(s=>left(s)>0);
 const inBag=cart.filter(c=>c.id===p.id);
 return `<form class="combo-picker" data-id="${esc(p.id)}">
 ${choices.length?`<select class="input" required name="size" aria-label="Choose size for ${esc(p.name)}"><option value="">Size</option>${choices.map(s=>`<option>${esc(s)}</option>`).join("")}</select>
 <button class="btn small">Add</button>`:"<small>No additional stock</small>"}
 ${inBag.map(c=>btn("Remove "+esc(c.size)+" × "+c.qty,"combo-remove","text-link",`data-id="${esc(p.id)}" data-size="${esc(c.size)}"`)).join("")}</form>`;
}
