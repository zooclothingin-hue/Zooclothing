import {teePreview} from "./tee-options.js";
import {trackingLink} from "./customer-tools.mjs";
import {breakdown,requestForm} from "./business-ui.js";
import {btn,date,esc,money,status} from "./ui.js";

const steps=["Placed","Confirmed","Packed","Shipped","Delivered"];
const labels={Confirmed:"Confirm order",Packed:"Mark packed",Shipped:"Mark shipped",Delivered:"Mark delivered",Cancelled:"Cancel order"};
const stamp=at=>date(at)+" · "+new Date(at).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"});

export function tracking(o){
 let link="";
 try{link=trackingLink(o.trackingUrl)}catch{}
 const history=Object.values(o.history||{}).filter(Boolean);
 const stages=o.status==="Cancelled"?[...new Set(["Placed",...history.map(h=>h.status),"Cancelled"])]:steps;
 const current=stages.indexOf(o.status);
 return `<div class="order-progress">
 <h4>Delivery progress</h4>
 <ol>${stages.map((stage,i)=>{
  const at=history.filter(h=>h.status===stage).at(-1)?.at||(stage==="Placed"?o.createdAt:null);
  return `<li class="${i<=current?"reached":""}" ${stage===o.status?'aria-current="step"':""}><span>${esc(stage)}</span>${at?`<small>${esc(stamp(at))}</small>`:""}</li>`;
 }).join("")}</ol>
 ${o.status==="Cancelled"?"":o.carrier||o.trackingNumber||link?`<p>${esc(o.carrier||"Delivery company")}${o.trackingNumber?` · Tracking number <strong>${esc(o.trackingNumber)}</strong>`:""}</p>`:current<3?"<p>Tracking details will appear here when the shop adds them.</p>":""}
 ${link&&o.status!=="Cancelled"?`<div class="courier-link"><a class="btn small" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Track with courier ↗</a><small>${esc(new URL(link).hostname)}</small></div>`:""}
 </div>`;
}

export function shopperOrder(o,view="",products={}){
 const id=esc(o.id);
 const action=(name,key)=>btn(name,key,"btn small"+(view===key?"":" outline"),`data-id="${id}" aria-expanded="${view===key}" aria-controls="details-${id}"`);
 const title=o.status==="Cancelled"?"Order cancelled":o.status==="Placed"?"Order received":"Order confirmed";
 return `<article class="order-card shopper-order">
 <div class="spread"><div><h3>${id}</h3><p>${date(o.createdAt)}</p></div>${status(o.status)}</div>
 <div class="order-lines">${o.items.map(i=>`<div class="spread"><span>${esc(i.name)} · ${i.color?esc(i.color)+" · ":""}${esc(i.size)} × ${i.qty}</span><strong>${money(i.price*i.qty)}</strong></div>`).join("")}</div>
 ${breakdown(o)}<div class="spread"><strong>Total ${money(o.total)}</strong><span>Payment ${status(o.payment)}</span></div>
 <div class="order-buttons">${action("View confirmation","confirmation")}${action("Track order","tracking")}${btn("View bill","invoice","btn outline small",`data-id="${id}"`)}</div>
 <div id="details-${id}" class="order-info" ${view?"":"hidden"}>${view==="tracking"?tracking(o):view==="confirmation"?`
 ${teePreview(o.tee)}<h4>${title}</h4><p>${esc(stamp(o.createdAt))} · ${id}</p>
 ${o.status==="Placed"?"<p>Waiting for the shop to confirm your order.</p>":""}
 <p><strong>Delivery address</strong><br>${esc(o.customer.name)}<br>${esc(o.customer.address)}</p>`:""}</div>
 ${o.tee?"":requestForm(o,products)}</article>`;
}

export function staffActions(o){
 const closed=["Cancelled","Delivered"].includes(o.status);
 const next=steps[steps.indexOf(o.status)+1];
 const action=s=>`<button type="submit" name="stage" value="${s}" class="btn small ${s===next?"":"outline"} ${s==="Cancelled"?"cancel-order":""}">${labels[s]}</button>`;
 const other=steps.slice(1).filter(s=>s!==o.status&&s!==next);
 return `<div class="staff-actions"><h3>${closed?"Order status":"Update order"}</h3>
 <p>Current status · <strong>${esc(o.status)}</strong></p>
 ${closed?"":`<div class="order-buttons">${action(next)}${action("Cancelled")}</div>
 <details><summary>Other status options</summary><div class="order-buttons">${other.map(action).join("")}</div></details>`}
 </div>`;
}
