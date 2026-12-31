import {money,esc,btn,field,select,date} from "./ui.js";
import {active,sizes,upcoming} from "./commerce.mjs";
import {CATEGORIES} from "./content-model.mjs";

export function breakdown(o){
 if(o.subtotal==null)return "";
 const row=(title,v)=>`<div class="spread"><span>${esc(title)}</span><span>${money(v)}</span></div>`;
 return `<div class="breakdown">${row("Items",o.subtotal)}${o.discount?row("Sale savings",-o.discount):""}${o.comboDiscount?row("Combo · "+o.comboPercent+"% off",-o.comboDiscount):""}${o.coupon?row("Coupon · "+o.coupon,-o.couponDiscount):""}${row("Delivery",o.shipping)}</div>`;
}
export function shippingPanel(c={}){
 return `<form id="shipping" class="panel tool-panel"><h3>Shipping & stock alerts</h3><p>Free delivery is based on the subtotal after discounts. Set the limit to zero to use the same charge on every order.</p>
 <div class="form-cols">
 ${field("Delivery fee (₹)","fee",(c.fee||0)/100,"number",true,'min="0" step=".01"')}
 ${field("Free delivery from (₹)","freeAt",(c.freeAt||0)/100,"number",true,'min="0" step=".01"')}
 ${field("Alert at or below (units)","low",c.low??4,"number",true,'min="0" max="10000"')}</div>
 <button class="btn">Save settings</button></form>`;
}
const local=t=>new Date(t+19800000).toISOString().slice(0,16);
export function deals(c={},edit=null,kind="coupon"){
 const entries=Object.values(c.deals||{}),d=c.deals?.[edit];
 const coupon=kind==="coupon";
 return `<section class="panel tool-panel">
 <div class="toolbar">${["coupon","offer"].map(k=>btn(k==="coupon"?"Coupon codes":"Automatic offers","kind","btn small "+(kind===k?"":"outline"),'data-id="'+k+'"')).join("")}</div>
 <h3>${d?"Edit":"New"} ${kind}</h3>
 <p>${coupon?"Customers can see these codes in the bag. One coupon applies after automatic offers.":"The largest active discount applies to each eligible product."} Times are in India Standard Time.</p>
 <form id="deal"><div class="form-cols">
 ${field(coupon?"Coupon code":"Sale name","name",d?.name||"","text",true,coupon?'maxlength="30" placeholder="WELCOME10"':'maxlength="60"')}
 ${field("Discount (%)","percent",d?.percent||10,"number",true,'min="1" max="100"')}
 ${coupon?field("Minimum spend (₹)","minimum",(d?.minimum||0)/100,"number",true,'min="0" step=".01"'):select("Applies to","target",["All",...CATEGORIES],d?.target||"All")}
 ${field("Starts","start",local(d?.start??Date.now()),"datetime-local",true)}
 ${field("Expires","end",local(d?.end??Date.now()+604800000),"datetime-local",true)}</div>
 <div class="toolbar"><button class="btn">Save ${kind}</button>${d?btn("Cancel edit","kind","btn outline",'data-id="'+kind+'"'):""}</div></form></section>
 <section class="panel tool-panel"><h3>All promotions</h3>${entries.map(x=>`<div class="business-row"><div><strong>${esc(x.name)} · ${x.percent}% off</strong><p>${x.kind==="coupon"?"Coupon · minimum "+money(x.minimum):"Sale · "+esc(x.target)} · ${!x.enabled?"Paused":active(x)?"Active":x.start>Date.now()?"Scheduled":"Expired"}</p><small>${local(x.start).replace("T"," ")} – ${local(x.end).replace("T"," ")} IST</small></div>
 <div class="toolbar">${[["edit-deal","Edit"],["pause",x.enabled?"Pause":"Resume"],["remove","Delete"]].map(([a,t])=>btn(t,a,"btn outline small",'data-id="'+esc(x.id)+'"')).join("")}</div></div>`).join("")||"<p>No promotions yet.</p>"}</section>`;
}

export function returns(orders,products={}){
 const rows=orders.flatMap(o=>Object.values(o.returns||{}).map(r=>({o,r}))).sort((a,b)=>Number(b.r.status==="Pending")-Number(a.r.status==="Pending")||b.r.at-a.r.at);
 return rows.map(({o,r})=>{
  const item=o.items[r.index];
  return `<section class="panel tool-panel"><div class="spread"><h3>${r.type} · ${esc(o.id)}</h3><strong>${r.status}</strong></div>
  <p>${date(r.at)} · ${esc(o.customer.name)} · ${esc(o.customer.email)}</p>
  <strong>${esc(item.name)} · ${esc(item.color)} · ${esc(item.size)} × ${item.qty} ${r.size?" → "+esc(r.size):""}</strong>
  <p>${esc(r.reason)}</p>${exchangeStock(o,r,products)}
  ${r.status==="Pending"?`<form class="decision" data-id="${esc(o.id)}" data-index="${r.index}"><label>Message to customer (optional)<input class="input" maxlength="240" name="note"></label><div class="toolbar"><button class="btn" value="Approved">Approve</button><button class="btn outline" value="Rejected">Reject</button></div></form>`:esc(r.note||"")}
  ${btn("View order","manage-order","text-link",'data-id="'+esc(o.id)+'"')}</section>`;
 }).join("")||'<div class="panel">No requests yet. Customers can request a return or exchange after delivery.</div>';
}
export function requestForm(o,products){
 if(o.status!=="Delivered")return "";
 return o.items.map((item,i)=>{
  const r=o.returns?.["line"+i],label=esc(item.name)+" · "+esc(item.size)+" × "+item.qty;
  if(r)return `<div class="order-info"><strong>${r.type} · ${r.status}</strong><p>${label} ${r.size?"→ "+esc(r.size):""}</p><p>${esc(r.note||r.reason)}</p>${r.reserved?`<p>Replacement reserved${r.receivedAt?" · Original received":" · Awaiting original item"}</p>`:""}</div>`;
  const product=products[item.productId];
  const options=(product?.sizes||[]).filter(s=>s!==item.size&&!upcoming(product)&&product.stock[s]>=item.qty);
  return `<details class="order-info"><summary>${options.length?"Exchange size or return":"Return item"} · ${label}</summary><form class="request" data-id="${esc(o.id)}" data-index="${i}"><label>Choose a replacement size or return the item<select class="input" name="size" required><option value="" disabled selected>Choose a request</option>${options.map(s=>`<option value="${esc(s)}">Exchange for ${esc(s)}</option>`).join("")}<option value="return">Return</option></select></label>${options.length?"":"<p>No other sizes are in stock for this quantity.</p>"}
  <label>Reason<textarea class="input" name="reason" required maxlength="400"></textarea></label><button class="btn">Send request</button></form></details>`;
 }).join("");
}
export function notices(orders,products,limit){
 const events=[];
 for(const o of orders){
  const push=(title,at)=>events.push({title,at,id:o.id,description:o.id+" · "+o.customer.name,action:"manage-order"});
  push("New order",o.createdAt);
  if(o.status==="Cancelled")push("Order cancelled",Object.values(o.history||{}).at(-1)?.at||o.createdAt);
  for(const r of Object.values(o.returns||{}))events.push({title:r.type+" requested · "+r.status,at:r.at,description:o.id+" · "+o.customer.name,action:"admin-tab",id:"Returns"});
 }
 const stock=products.filter(p=>p.status==="published").flatMap(p=>p.sizes.filter(s=>p.stock[s]<=limit).map(size=>({title:p.stock[size]===0?"Sold out":p.stock[size]+" left",description:p.name+" · "+p.color+" · "+size,id:p.id,action:"edit-product"})));
 return {events:events.sort((a,b)=>b.at-a.at),stock};
}
export function noticePanel({events,stock},read){
 const list=arr=>arr.map(x=>`<div class="business-row"><div><strong>${x.at>read?"● ":""}${esc(x.title)}</strong><p>${esc(x.description)}${x.at?" · "+date(x.at):""}</p></div>${btn(x.at?"View":"Edit stock",x.action,"btn outline small",`data-id="${esc(x.id)}" data-tab="${esc(x.id)}"`)}</div>`).join("")||"<p>Nothing needs attention.</p>";
 return `<div class="alerts-grid"><section class="panel tool-panel"><h3>Order activity</h3>${list(events)}</section><section class="panel tool-panel"><h3>Low stock · ${stock.length}</h3>${list(stock)}</section></div>`;
}

export function analytics(orders,period,products={}){
 const day=86400000,offset=19800000;
 const today=new Date(Date.now()+offset);
 const bins=Array.from({length:period==="Daily"?7:period==="Weekly"?8:12},(_,i)=>{
  const start=Date.UTC(today.getUTCFullYear(),today.getUTCMonth()-(period==="Monthly"?i:0),period==="Monthly"?1:today.getUTCDate()-(period==="Daily"?i:(today.getUTCDay()+6)%7+i*7));
  return {start:start-offset,label:new Date(start).toLocaleDateString("en-IN",{timeZone:"UTC",month:"short",...(period==="Monthly"?{year:"2-digit"}:{day:"numeric"})}),total:0};
 });
 const ranking=new Map(),popular={Products:new Map(),Colours:new Map(),Sizes:new Map()};
 function add(list,key,label,qty){
  const row=list.get(key)||{label,qty:0};
  row.qty+=qty;
  list.set(key,row);
 }
 const topLists=()=>Object.entries(popular).map(([title,list])=>{
  const rows=Array.from(list.values()).sort((a,b)=>b.qty-a.qty).slice(0,5);
  return '<div><h4>'+title+'</h4>'+rows.map(({label,qty})=>'<div class="business-row"><span>'+esc(label)+'</span><strong>'+qty+'</strong></div>').join("")+'</div>';
 }).join("");
 for(const o of orders){
  if(o.status==="Cancelled"||o.payment==="Refunded")continue;
  const bin=bins.find(b=>o.createdAt>=b.start);
  if(!bin)continue;
  if(o.payment==="Paid")bin.total+=o.total;
  for(const i of o.items){
   const style=products[i.productId]?.styleId||i.productId;
   add(popular.Products,style,products[style]?.name||i.name,i.qty);
   const colour=i.color||"Original colour";
   add(popular.Colours,colour.trim().toLowerCase(),colour,i.qty);
   add(popular.Sizes,i.size,i.size,i.qty);
   const key=JSON.stringify([i.productId,i.size,i.color]);
   const entry=ranking.get(key)||{...i,qty:0};
   entry.qty+=i.qty;ranking.set(key,entry);
  }
 }
 const peak=Math.max(...bins.map(b=>b.total),1);
 return `<section class="panel tool-panel"><div class="spread"><h3>Revenue</h3><div class="toolbar">${["Daily","Weekly","Monthly"].map(t=>btn(t,"report-period","btn small "+(t===period?"":"outline"),'data-id="'+t+'"')).join("")}</div></div>
 <p>Paid orders by order date in India. Weeks start on Monday.</p>
 <div class="sales-scroll"><div class="sales-chart">${bins.reverse().map(b=>`<div><strong>${money(b.total)}</strong><div class="sales-bar" style="height:${Math.max(1,140*b.total/peak)}px"></div><span>${b.label}</span></div>`).join("")}</div></div>
 <h3>Best sellers</h3><p>Units ordered in this period, excluding cancellations and refunded orders.</p>
 ${ranking.size?'<div class="top-lists">'+topLists()+'</div><h4>Top combinations</h4>':""}
 ${Array.from(ranking.values()).sort((a,b)=>b.qty-a.qty).slice(0,10).map((i,n)=>`<div class="business-row"><span>${n+1}. ${esc(i.name)} · ${esc(i.color||"Original colour")} · ${esc(i.size)}</span><strong>${i.qty} sold</strong></div>`).join("")||"No sales in this period."}</section>`;
}

export function importPanel(rows){
 return `<div class="panel tool-panel"><h3>Import products</h3><p>Choose a CSV or Excel (.xlsx) file. Use one row per product code and quantities in the size columns. Leave unused sizes blank. Imports are saved as drafts so you can add photos before publishing.</p>
 <a href="products-template.csv" download class="text-link">Download sample CSV</a>
 <form id="bulk"><input class="input" name="sheet" type="file" accept=".xlsx,.csv" required><button class="btn">Check file</button></form>
 ${rows?`<h3>${rows.length} ready for import</h3>${rows.slice(0,6).map(p=>`<p>${esc(p.id)} · ${esc(p.name)} · ${esc(p.color)} · ${money(p.price)}</p>`).join("")}${btn("Import "+rows.length+" drafts","bulk-save","btn")}`:""}
 ${btn("Close","toggle-import","btn outline")}</div>`;
}

export function comboSettings(c={}){
 const rule=c.combo||{};
 return `<section class="panel tool-panel"><h3>Build your own combo</h3>
 <p>Choose how many different styles unlock a discount on the whole bag. Colours and sizes of one style count once. Combo savings apply after sales and before coupons.</p>
 <form id="combo-settings"><div class="form-cols">
 ${field("Different styles needed","combo-minimum",rule.minimum??2,"number",true,'min="2" max="10"')}
 ${field("Combo discount (%)","combo-percent",rule.percent??10,"number",true,'min="1" max="99"')}
 <label><input type="checkbox" name="enabled" ${rule.enabled?"checked":""}> Enable combo discount</label></div>
 <button class="btn">Save combo</button></form></section>`;
}
export function releaseField(p){
 return `<div class="release-editor"><h3>Limited edition drop</h3>
 ${field("Release date and time (India)","release",p.releaseAt?local(p.releaseAt):"","datetime-local")}
 <p>Set visibility to published to show a countdown. Ordering starts at release. Leave blank for a regular product.</p></div>`;
}
function exchangeStock(o,r,products){
 if(r.type!=="Exchange")return "";
 const item=o.items[r.index],p=products[item.productId];
 if(r.status==="Pending")return `<p>${esc(r.size)} · ${p?.stock?.[r.size]||0} available. Approving reserves ${item.qty} for this customer.</p>`;
 if(!r.reserved)return "";
 if(r.receivedAt)return `<p>Original received · ${r.restocked?"Returned to stock":"Kept out of stock"}</p>`;
 const data=`data-id="${esc(o.id)}" data-index="${r.index}"`;
 return `<p>${item.qty} × ${esc(r.size)} reserved. When the original item arrives, check its condition.</p><div class="toolbar">
 ${btn("Received · restock "+esc(item.size),"receive-stock","btn small",data)}
 ${btn("Received · do not restock","receive-damaged","btn small outline",data)}</div>`;
}
