import {teeOptions,teePreview} from "./tee-options.js";
if(new URLSearchParams(location.search).get("vitals")==="1")import("./vitals.js");
import {teeEditor,readTeeEditor,editTeeRow,syncPrices} from "./tee-editor.js";
import {focusableElements,labelScrollRegions} from "./accessibility.mjs";
import {ownerFields,performLogin} from "./login.js";
import {productExtras,trackingLink} from "./customer-tools.mjs";
import {mergeFits} from "./fit-gallery.js";
import {editor as fitEditor,refreshFitPreview,stopFitPreview,readFitForm,editFit} from "./fit-editor.js";
import {drawCarousel,carouselProps,mergeCarousel} from "./category-carousel.js";
import {readRail,rearrange} from "./rail-data.js";
import {railEditor} from "./rail-editor.js";
import {readLineup,changeLineup,lookbookEditor} from "./lookbook-editor.js";
import {releaseField,comboSettings,analytics,deals,returns,notices,noticePanel,shippingPanel,importPanel,breakdown} from "./business-ui.js";
import {importRows} from "./commerce.mjs";
let reportPeriod="Daily",dealKind="coupon",editingDeal=null,showImport=false,batch=null,repeatOnly=false;
const stockLimit=()=>state.commerce?.low??4;
const activity=()=>notices(allOrders(),allProducts(),stockLimit());
const readKey=()=>"zoo-last-read-"+user?.uid;
function badge(){
 const {events,stock}=activity();
 const count=events.filter(e=>e.at>get(readKey(),0)).length+stock.length;
 return count?`<b class="activity-badge">${count}</b>`:"";
}
import {fits,angles} from "./shopping.mjs";
import {staffActions,tracking} from "./order-controls.js";
import {measurements,cleanGuide,fieldsFor,waistSizes} from "./measurements.mjs";
import * as D from "./data.js";
import {normalizeContent,validateContent,TEXT_LIMITS,validImage,SECTIONS} from "./content-model.mjs";
import {$,esc,safe,money,date,icon,btn,iconBtn,get,put,photo,status,field,textarea,select} from "./ui.js";

const websiteTabs=["Website CMS","Category carousel","New collection","Tee Lab","Lookbook","Shop by fit","Media library"];
const tabGroups=[["WORKSPACE",["Overview","Notifications"]],["CATALOGUE",["Products","Inventory"]],["WEBSITE",["Website CMS"]],["BUSINESS",["Orders","Returns","Customers","Invoices","Reports","Promotions"]]];
const isWebsiteTab=()=>websiteTabs.includes(adminTab);
const navActive=t=>t===adminTab||(t==="Website CMS"&&isWebsiteTab());
function websiteNavigation(){return '<section class="website-tools" aria-label="Website editor"><div class="website-tools-intro"><strong>Website editor</strong><span>Design your pages, arrange collections and manage photos.</span></div><nav class="website-tool-links" aria-label="Website editing tools">'+websiteTabs.map(t=>'<a href="#'+tabSlug(t)+'" data-action="admin-tab" data-tab="'+t+'" '+(adminTab===t?'aria-current="page"':'')+'>'+icon(tabIcons[t])+'<span>'+(t==="Website CMS"?'Pages & design':titleFor(t))+'</span></a>').join('')+'</nav></section>'}

const titleFor=t=>({"Website CMS":"Website editor","Media library":"Photos","Inventory":"Stock","Invoices":"Bills","Brand & navigation":"Logo & menu","Hero & ticker":"Main banner","Editorial":"Promotion","Pages & checkout":"Shop & checkout","Footer & policies":"Links & policies","Layout & design":"Page layout"})[t]||t;
const tabIcons={"Tee Lab":"hanger","Shop by fit":"hanger","Category carousel":"image","New collection":"hanger",Lookbook:"book",Promotions:"tag",Notifications:"bag",Returns:"box","Overview":"dashboard","Products":"box","Inventory":"box","Orders":"bag","Customers":"user","Website CMS":"edit","Media library":"image","Invoices":"receipt","Reports":"chart","Settings":"settings"};
const tabSlug=t=>t.toLowerCase().replaceAll(" ","-");
let adminTab=Object.keys(tabIcons).find(t=>tabSlug(t)===location.hash.slice(1))||"Overview";
let state={published:D.DEFAULT_CONTENT,products:{},orders:{},media:{},audit:[],revisions:{}},user=null,role=null,ready=false,error="",busyState=false,adminMenu=false,adminSearch="",orderFilter="All",productFilter="All",inventoryFilter="All",overlay=null,productEditor=null,orderEditor=null,toastTimer,draft=null,draftBase=null,cmsTab="Brand & navigation",device="desktop";
const products=()=>Object.values(state.products||{}).filter(p=>p.status==="published");
const allOrders=()=>Object.values(state.orders||{}).sort((a,b)=>b.createdAt-a.createdAt);
const findProduct=id=>state.products?.[id];
const allProducts=()=>Object.values(state.products||{});
const logo=()=>`<a href="index.html" class="logo" title="View shop"><img src="${esc(safe(state.published.logo))}" alt="${esc(state.published.brandName)}"></a>`;
function toast(msg){$("#toast").innerHTML='<div class="toast">'+esc(msg)+'</div>';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").innerHTML="",4200)}
async function busy(fn){if(busyState)return;busyState=true;try{await fn()}catch(e){toast(e.name==="QuotaExceededError"?"Demo storage is full. Try a smaller photo.":e.message||"Something went wrong.")}finally{busyState=false}}
let overlayOrigin=null;
function showOverlay(type,extra={}){overlayOrigin=document.activeElement;overlay={type,...extra};renderOverlay();setTimeout(()=>$("#overlay .close")?.focus(),20)}
function closeOverlay(){
 const stale=$("#overlay [data-stale]");
 overlay=null;$("#overlay").innerHTML="";document.body.style.overflow="";$("#app").inert=false;
 if(stale)render();
 (overlayOrigin?.isConnected?overlayOrigin:document.querySelector(".admin-top h1"))?.focus({preventScroll:true});
 overlayOrigin=null;
}
function adminLead(title,sub,actions=""){return `<div class="admin-lead"><div><h2>${title}</h2><p>${sub}</p></div><div class="toolbar" style="margin:0">${actions}</div></div>`}
function signInView(){return `<main id="main" class="admin-login"><div class="login-brand">${logo()}<div><p class="eyebrow">ZOO / Studio</p><h1>Run your<br>store.</h1><p>Products, orders, customer information and storefront publishing in one workspace.</p></div><a class="login-link" href="index.html">Visit shop</a></div><div class="login-panel"><form id="auth-form"><p class="eyebrow">Owner access</p><h2>Admin sign in</h2>
 <p class="muted">${D.isDemo()?"Local preview · sample data only":"Sign in to manage ZOO Clothing."}</p>
 ${D.ownerError()?'<p class="notice error" role="alert">'+esc(D.ownerError())+'</p>':""}
 ${ownerFields()}<a class="text-link" href="index.html" style="display:inline-block;margin-top:24px">Back to customer site</a></form></div></main>`}
function admin(){if(role!=="admin")return signInView();return `<main class="admin" id="main"><aside id="workspace-navigation" class="sidebar ${adminMenu?"open":""}">${iconBtn("close","Close menu","admin-menu")}${logo()}<div class="workspace-title">ZOO / ADMINISTRATION</div>${tabGroups.map(([group,tabs])=>`<div class="nav-group"><small>${group}</small>${tabs.map(t=>`<a class="side-link ${navActive(t)?"active":""}" href="#${tabSlug(t)}" data-action="admin-tab" data-tab="${t}" ${navActive(t)?'aria-current="page"':""}>${icon(tabIcons[t])}<span>${titleFor(t)}</span>${t==="Notifications"?badge():""}</a>`).join("")}</div>`).join("")}<div class="sidebar-bottom"><a href="#settings" data-action="admin-tab" data-tab="Settings" class="side-link ${adminTab==="Settings"?"active":""}" ${adminTab==="Settings"?'aria-current="page"':""}>${icon("settings")}<span>Store settings</span></a><a href="index.html" class="side-link" target="_blank" rel="noopener">${icon("edit")} View shop</a>${btn(icon("logout")+" Sign out","signout","side-link")}</div></aside><div class="admin-main"><div class="admin-top"><div class="spread">${iconBtn("menu","Toggle workspace navigation","admin-menu",`aria-controls="workspace-navigation" aria-expanded="${adminMenu}"`)}<h1 tabindex="-1">${esc(isWebsiteTab()?"Website editor":titleFor(adminTab))}</h1></div><div class="spread"><span class="mode-badge">${D.isDemo()?"Demo store":"Live store"}</span><span class="avatar">${esc((user?.displayName||user?.email||"A")[0].toUpperCase())}</span><span class="owner-name">${esc(user?.displayName||"Owner")}</span></div></div><div class="admin-content">${D.isDemo()?'<div class="notice demo-notice"><strong>Demo</strong><span> Changes appear in the shop on this browser only. No bills or orders are sent.</span></div>':""}${state.connectionError?'<div class="notice error">'+esc(state.connectionError)+'</div>':""}${isWebsiteTab()?websiteNavigation():""}${adminPage()}</div></div></main>`}
function orderTable(list){return '<div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Payment</th><th></th></tr></thead><tbody>'+(list.length?list.map(o=>'<tr><td><strong>'+esc(o.id)+'</strong></td><td>'+esc(o.customer.name)+'</td><td>'+date(o.createdAt)+'</td><td>'+money(o.total)+'</td><td>'+status(o.status)+'</td><td>'+status(o.payment)+'</td><td>'+btn(o.status==="Placed"?"Review order":"Track order","manage-order","btn outline small",'data-id="'+esc(o.id)+'"')+'</td></tr>').join(""):'<tr><td colspan="7">No orders found.</td></tr>')+'</tbody></table></div>'}
function overview(){const arr=allOrders(),active=arr.filter(o=>!["Cancelled","Delivered"].includes(o.status)),revenue=arr.filter(o=>o.payment==="Paid"&&o.status!=="Cancelled").reduce((n,o)=>n+o.total,0),low=Object.values(state.products).filter(p=>Object.values(p.stock||{}).some(n=>n<=stockLimit()));return adminLead("Store overview","Check orders, sales and stock at a glance.",btn("Add product","new-product","btn"))+'<div class="metrics">'+[["Total orders",arr.length,"All recorded orders"],["Active orders",active.length,"In progress"],["Payments received",money(revenue),"Recorded payments"],["Published products",products().length,low.length+" low-stock products"]].map(([l,v,s])=>'<div class="metric"><div class="label">'+l+'</div><strong>'+v+'</strong><small>'+s+'</small></div>').join("")+'</div><div class="admin-row"><div class="panel"><div class="spread"><h3>Recent orders</h3>'+btn("View all","admin-tab","text-link",'data-tab="Orders"')+'</div>'+orderTable(arr.slice(0,5))+'</div><div class="panel"><h3>Orders by status</h3>'+D.STATUS.map(s=>{let n=arr.filter(o=>o.status===s).length;return '<div class="bar-row"><div class="spread"><span>'+s+'</span><strong>'+n+'</strong></div><div class="bar-track"><div class="bar" style="width:'+(arr.length?n/arr.length*100:0)+'%"></div></div></div>'}).join("")+'</div></div><div class="panel" style="margin-top:18px"><h3>Low stock alert</h3>'+(low.length?low.map(p=>'<div class="spread" style="margin:12px 0"><span>'+esc(p.name)+'</span>'+btn("Review stock","edit-product","text-link",'data-id="'+esc(p.id)+'"')+'</div>').join(""):'<p>No sizes are running low.</p>')+'</div>'}
function productAdmin(){let list=Object.values(state.products).filter(p=>(productFilter==="All"||p.status===productFilter)&&[p.id,p.name,p.category,p.color].join(" ").toLowerCase().includes(adminSearch.toLowerCase()));return adminLead("Product catalogue","Each colour has its own photos and stock. Use + Colour to link another option.",btn("Bulk upload","toggle-import","btn outline")+btn("Add product","new-product","btn"))+(showImport?importPanel(batch?.preview):"")+'<div class="toolbar"><input class="search" style="max-width:320px" id="admin-search" placeholder="Search products" value="'+esc(adminSearch)+'"><select class="input" id="product-filter" style="width:auto">'+["All","published","draft","archived"].map(x=>'<option '+(x===productFilter?"selected":"")+'>'+x+'</option>').join("")+'</select></div><div class="table-wrap"><table><thead><tr><th>Product / Product code</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>'+list.map(p=>'<tr><td><div class="product-cell">'+photo(p)+'<div><strong>'+esc(p.name)+'</strong><p style="color:var(--muted);font-size:.77rem">'+esc(p.color)+' · '+esc(p.id)+'</p></div></div></td><td>'+esc(p.category)+'</td><td>'+money(p.price)+'</td><td>'+Object.values(p.stock||{}).reduce((n,x)=>n+x,0)+'</td><td>'+status(p.status)+(p.releaseAt?'<div class="release-label">'+(p.releaseAt>Date.now()?"Scheduled · ":"Released · ")+esc(new Date(p.releaseAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}))+' IST</div>':"")+'</td><td>'+btn("Edit" ,"edit-product","table-action",'data-id="'+esc(p.id)+'"')+' '+btn("+ Colour","new-colour","table-action",'data-id="'+esc(p.id)+'"')+' '+btn("Duplicate","duplicate","table-action",'data-id="'+esc(p.id)+'"')+'</td></tr>').join("")+'</tbody></table></div>'}
function ordersAdmin(){const list=allOrders().filter(o=>(orderFilter==="All"||o.status===orderFilter)&&[o.id,o.customer.name,o.customer.email].join(" ").toLowerCase().includes(adminSearch.toLowerCase()));return adminLead("Manage orders","Track every order from placement to delivery.")+'<div class="toolbar"><input class="search" style="max-width:300px" id="admin-search" placeholder="Search order or customer" value="'+esc(adminSearch)+'"><select id="order-filter" class="input" style="width:auto"><option>All</option>'+D.STATUS.map(s=>'<option '+(s===orderFilter?"selected":"")+'>'+s+'</option>').join("")+'</select></div>'+orderTable(list)}
function customers(){const obj={};allOrders().forEach(o=>{const k=o.uid;obj[k]??={...o.customer,uid:k,orders:0,total:0};if(o.status!=="Cancelled"&&o.payment!=="Refunded"){obj[k].orders++;obj[k].total+=o.total}});const list=Object.values(obj).filter(x=>!repeatOnly||x.orders>1).filter(x=>[x.name,x.email,x.phone].join(" ").toLowerCase().includes(adminSearch.toLowerCase()));return adminLead("Customers","View contact details and purchase history. Counts exclude cancelled and refunded orders.",btn(repeatOnly?"All customers":"Repeat customers","repeat-only","btn outline"))+`<div class="toolbar"><input class="search" id="admin-search" placeholder="Search customers" value="${esc(adminSearch)}"></div><div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Order value</th><th></th></tr></thead><tbody>${list.map(x=>`<tr><td><strong>${esc(x.name)}</strong> ${x.orders>1?status("Repeat"):""}</td><td>${esc(x.email)}</td><td>${esc(x.phone)}</td><td>${x.orders}</td><td>${money(x.total)}</td><td>${btn("View","customer-detail","table-action",`data-id="${esc(x.uid)}"`)}</td></tr>`).join("")||'<tr><td colspan="6">No customer records yet.</td></tr>'}</tbody></table></div>`}
function customerDetail(uid){const orders=allOrders().filter(o=>o.uid===uid);const c=orders[0]?.customer;if(!c)return "<p>No customer found.</p>";return `<h2>${esc(c.name)}</h2><div class="panel"><h3>Contact and delivery</h3><p>${esc(c.email)}<br>${esc(c.phone)}<br>${esc(c.address)}</p></div><h3 style="margin:20px 0 10px">Order history</h3>${orderTable(orders)}`}

function media(){const arr=assets().reverse();return adminLead("Saved photos","Add a photo here to reuse it on products and website pages.")+'<form id="media-form" class="panel" style="margin-bottom:20px"><div class="two">'+field("Choose a photo (up to 8 MB)","file","","file",true,'accept="image/png,image/jpeg,image/webp"')+field("Photo name","alt","","text",true)+'</div><button class="btn" type="submit">Save photo</button></form>' + (arr.length ? `<div class="admin-tiles">${arr.map(a=>`<article class="panel saved-photo">
  ${photo(a,"media-preview")}
  <strong>${esc(a.alt)}</strong>
  ${btn("Remove photo","remove-photo","remove-photo",`data-id="${esc(a.id)}" aria-label="Remove photo — ${esc(a.alt)}"`)}
 </article>`).join("")}</div>` : '<p class="panel">No saved photos. Choose a photo above to add one.</p>')}
function invoices(){return adminLead("Customer bills","Review, print or email an order bill.")+'<div class="table-wrap"><table><thead><tr><th>Invoice</th><th>Customer</th><th>Total</th><th>Payment</th><th>Email status</th><th>Actions</th></tr></thead><tbody>'+allOrders().map(o=>'<tr><td>'+esc(o.id)+'</td><td>'+esc(o.customer.name)+'</td><td>'+money(o.total)+'</td><td>'+status(o.payment)+'</td><td>'+esc(o.emailStatus||"Not sent")+'</td><td>'+btn("View bill","invoice","table-action",'data-id="'+esc(o.id)+'"')+' · '+btn("Email bill","email-invoice","table-action",'data-id="'+esc(o.id)+'"')+'</td></tr>').join("")+'</tbody></table></div>'}
function reports(){let arr=allOrders().filter(o=>o.status!=="Cancelled"&&o.payment!=="Refunded"),paid=arr.filter(o=>o.payment==="Paid"),gross=arr.reduce((s,o)=>s+o.total,0),collected=paid.reduce((s,o)=>s+o.total,0);return adminLead("Sales reports","Overview of order values and offline payment records.",btn("Download orders","export-csv","btn"))+'<div class="metrics">'+[["Order value",money(gross)],["Collected",money(collected)],["Outstanding",money(gross-collected)],["Orders",arr.length]].map(([n,v])=>'<div class="metric"><div class="label">'+n+'</div><strong>'+v+'</strong></div>').join("")+'</div>'+analytics(allOrders(),reportPeriod,state.products)+'<div class="panel"><h3>Recent activity</h3>'+(state.audit||[]).map(a=>'<div class="spread" style="border-bottom:1px solid var(--line);padding:12px 0"><div><strong>'+esc(a.action)+'</strong><p style="font-size:.85rem;color:var(--muted)">'+esc(a.entity)+' · '+esc(a.actor)+'</p></div><span>'+date(a.at)+'</span></div>').join("")+'</div>'}
function zoneRow({prefix="",min=3,max=5}={}){
 return `<div class="zone">${[["PIN / prefix","prefix",prefix],["From (days)","min",min],["To (days)","max",max]].map(([label,k,v])=>`<label>${label}<input class="input" required name="${k}" inputmode="numeric" value="${esc(v)}" ${k==="prefix"?'pattern="[1-9][0-9]{0,5}" maxlength="6"':'type="number" min="1" max="90"'}></label>`).join("")}${btn("Remove","zone-remove","text-link")}</div>`
}
function zoneForm(){
 return `<form id="zones" class="panel stack"><h3>Delivery areas</h3>
 <p>Enter a full PIN or the first digits. For example, 600 covers PINs starting with 600. The most specific match wins. Other PINs are unavailable.</p>
 ${D.isDemo()?'<p class="notice">Sample delivery times only.</p>':""}
 <div id="zone-list">${Object.values(state.zones||{}).map(zoneRow).join("")}</div>
 <div class="toolbar">${btn("Add area","zone-add","btn outline")}<button type="submit" class="btn">Save delivery areas</button></div></form>`
}
function morePhotos(p){
 return `<details class="guide-inputs"><summary>More photos · Back, side & fabric</summary>
 ${angles.map(key=>imageField(key,key,p.photos?.[key]||"")+btn("Clear photo","clear-photo","text-link",`data-key="${key}"`)).join("")}</details>`
}
function settings(){return adminLead("Store settings","Manage delivery areas and store services.")+(D.isDemo()?"":'<section class="panel stack"><h3>Account security</h3>'+(D.hasAuthenticator()?'<p>Two-step sign-in is enabled with an authenticator app.</p>':'<p>Use a six-digit code from an authenticator app when signing in.</p>'+btn("Set up authenticator","enroll-authenticator","btn"))+'</section>')+shippingPanel(state.commerce)+zoneForm()+`<div class="panel stack"><div class="spread"><strong>Accounts and orders</strong>${status(D.isDemo()?"Sample data":"Connected")}</div><div class="spread"><strong>Photos</strong>${status(D.isDemo()?"Saved in this browser":"Check with a test upload")}</div><div class="spread"><strong>Bills by email</strong>${status(D.isDemo()?"Off":"Check with a test order")}</div><hr><p>Indian rupees (₹) · India Standard Time</p>${D.isDemo()?'<p>Resetting removes changes to sample products, orders, photos and pages on this browser.</p>'+btn("Reset sample data","reset-demo","btn outline"):""}</div>`}
function sizesFor(category,existing=[]){
 return D.SIZE_LIST.filter(size=>category==="Bottoms"||!waistSizes.includes(size)||existing.includes(size))
}
function syncCategory(form){
 const category=form.elements.category.value;
 const fields=fieldsFor(category);
 // Keep shirt lengths separate from pant lengths during unsaved category changes.
 const group=category==="Bottoms"?"pants":category==="Accessories"?"accessory":"tops";
 const grid=form.querySelector(".guide-grid");
 if(grid.dataset.group && grid.dataset.group!==group){
  grid.querySelectorAll("input").forEach(input=>{
   input.dataset[grid.dataset.group]=input.value;
   input.value=input.dataset[group]||"";
  });
 }
 grid.dataset.group=group;
 const sizes=sizesFor(category,productEditor.sizes);
 form.querySelector(".guide-grid").style.setProperty("--columns",fields.length);
 form.querySelectorAll("[data-measure]").forEach(el=>el.hidden=!fields.includes(el.dataset.measure));
 form.querySelectorAll("[data-stock-size]").forEach(el=>{
  const size=el.dataset.stockSize;
  el.hidden=!sizes.includes(size);
  el.querySelectorAll("input").forEach(i=>i.disabled=el.hidden);
 });
 form.querySelectorAll("[data-fit-size]").forEach(row=>{
  const size=row.dataset.fitSize;
  row.hidden=!sizes.includes(size)||(!form.elements["size-"+size].checked&&!(Number(form.elements["stock-"+size].value)>0));
 });
}
function guideEditor(product){
 const guide=D.guideFor(product);
 return `<details class="guide-inputs">
 <summary>Size guide <span>${guide?"Edit measurements":"Add measurements"}</span></summary>
 <div class="guide-options">
 <label>Measurements in <select name="guide-unit"><option value="in">Inches</option><option value="cm" ${guide?.unit==="cm"?"selected":""}>Centimetres</option></select></label>
 <button type="button" data-action="clear-guide" class="text-link">Clear measurements</button>
 </div>
 <p>Enter a number or range, such as 38 or 38-40. Leave unused measurements blank. Find my size uses these values. If all are blank, the guide stays hidden. Changing units does not convert the numbers.</p>
 <div class="guide-grid"><div class="guide-head"><span>Size</span>${measurements.map(k=>`<span data-measure="${k}">${k}</span>`).join("")}</div>
 ${D.SIZE_LIST.map(size=>{
  const row=guide?.sizes.find(r=>r.size===size);
  return `<div data-fit-size="${size}" ${product.sizes?.includes(size)||product.stock?.[size]>0?"":"hidden"}><strong>${size}</strong>${measurements.map(key=>`<label data-measure="${key}"><span>${key}</span><input maxlength="20" name="fit-${size}-${key}" aria-label="${size} ${key}" value="${esc(row?.[key]||"")}"></label>`).join("")}</div>`
 }).join("")}</div><p class="no-fit-sizes">Select sizes or enter stock above to add measurements.</p></details>`
}
function readGuide(form,sizes){
 const rows=sizes.map(size=>({size,...Object.fromEntries(measurements.map(k=>[k,form.get("fit-"+size+"-"+k)]))}));
 try{return cleanGuide({unit:form.get("guide-unit"),sizes:rows},sizes,form.get("category"))}
 catch(e){$(".guide-inputs").open=true;throw e}
}
document.addEventListener("input",event=>{
 const input=event.target;
 if(input.form?.id!=="product-form"||! /^(size|stock)-/.test(input.name))return;
 const size=input.name.slice(input.name.indexOf("-")+1);
 const fields=input.form.elements;
 const row=Array.from(document.querySelectorAll("[data-fit-size]")).find(r=>r.dataset.fitSize===size);
 if(row)row.hidden=!fields["size-"+size].checked&&!(Number(fields["stock-"+size].value)>0);
});
function productInformation(p){
 const options=allProducts().filter(x=>x.status==="published"&&x.id!==p.id&&(x.styleId||x.id)!==(p.styleId||p.id));
 return `<section class="merchandising"><h3>Fabric &amp; care</h3>
 <div class="two">${field("Fabric composition","fabric",p.fabric||"","text",false,'maxlength="160" placeholder="100% cotton"')}
 ${field("Fabric weight (GSM)","gsm",p.gsm||"","number",false,'min="1" max="3000" placeholder="240"')}</div>
 ${textarea("Washing and care instructions","care",p.care||"").replace('<textarea ','<textarea maxlength="800" ')}
 <h3>Complete the Look</h3><p>Choose up to three matching products. Leave blank for automatic suggestions. Sold-out items are hidden.</p>
 <div class="match-list">${options.map(x=>`<label><input aria-label="${esc(x.name)} · ${esc(x.color)}" type="checkbox" name="completeWith" value="${esc(x.id)}" ${p.completeWith?.includes(x.id)?"checked":""}>${photo(x)}<span>${esc(x.name)} · ${esc(x.color)}</span></label>`).join("")}</div></section>`;
}
function productForm(){const p=productEditor;return '<h2>'+(p.sourceName?"Add colour · "+esc(p.sourceName):p.isNew?"Add product":"Edit product")+'</h2><form id="product-form" class="stack"><section class="details"><div class="two">'+field("Product name","name",p.name,"text",true)+field("Product code","sku",p.id,"text",true,p.isNew?"":"readonly")+'</div><div class="two">'+select("Category","category",D.CATEGORIES,p.category)+field("Price (₹)","price",p.price/100,"number",true,'min="1" step="0.01"')+'</div><div class="two">'+field("Colour","color",p.color,"text",true)+select("Visibility","status",["draft","published","archived"],p.status)+'</div>'+releaseField(p)+textarea("Description","description",p.description)+'</section><section>'+imageField("Front photo","image",p.image,p.tile)+select("Fit","fit",fits,p.fit||"Regular")+field("Short label (optional)","tag",p.tag||"")+'<label><input type="checkbox" name="featured" '+(p.featured?"checked":"")+'> Feature on the automatic homepage rail</label></section>'+morePhotos(p)+productInformation(p)+'<section class="stock-block"><h3>Stock by size</h3><p>Enter the quantity for each size. Choose Bottoms for pants and numbered waist sizes. Tick a size with zero stock to show it as sold out.</p><div class="sizes">'+D.SIZE_LIST.map(s=>'<div class="variant-field" data-stock-size="'+esc(s)+'"><label><input type="checkbox" name="size-'+esc(s)+'" '+(p.sizes?.includes(s)||p.stock?.[s]>0?"checked":"")+'> '+esc(s)+'</label>'+field("Units","stock-"+s,p.stock?.[s]??0,"number",true,'min="0" step="1"')+'</div>').join("")+'</div></section>'+guideEditor(p)+'<button type="submit" class="btn">Save product</button></form>'}
function manageOrder(o){
 const id=esc(o.id);
 return `<h2>Order ${id}</h2><div class="stack">
 <form id="order-form" data-stage="${esc(o.status)}" data-version="${o.updatedAt||o.createdAt||0}">
 <div class="panel"><h3>${esc(o.customer.name)}</h3>${o.tee?teePreview({...o.tee,id:o.id},true):""}
 <p>${esc(o.customer.email)} · ${esc(o.customer.phone)}</p><p>${esc(o.customer.address)}</p>
 <div class="order-lines">${o.items.map(i=>`<div class="spread"><span>${esc(i.name)} · ${esc(i.color||"")} ${esc(i.size)} × ${i.qty}</span><strong>${money(i.price*i.qty)}</strong></div>`).join("")}</div>
 ${breakdown(o)}<div class="spread"><strong>Total ${money(o.total)}</strong>${status(o.payment)}</div></div>
 <button type="submit" class="default-save" hidden>Save details</button>
 ${staffActions(o)}
 <details class="order-edit" ${o.status==="Packed"?"open":""}><summary>Payment &amp; delivery details</summary>
 <div class="two">${select("Payment status","payment",["Pending","Paid","Refunded"],o.payment)}${field("Payment reference","paymentRef",o.paymentRef||"")}</div>
 <div class="two">${field("Delivery company","carrier",o.carrier||"")}${field("Tracking number","trackingNumber",o.trackingNumber||"")}</div>
 ${field("Courier tracking link","trackingUrl",o.trackingUrl||"","url",false,'placeholder="https://…" maxlength="1200"')}
 <p>Paste the shipment link from the courier. Customers can open it from My orders to see live updates.</p>
 <button class="btn outline small" type="submit">Save details</button></details>
 </form><div class="panel">${tracking(o)}</div>
 <div class="order-buttons">${btn("View bill","invoice","btn outline small",`data-id="${id}"`)}${btn("Email bill","email-invoice","btn outline small",`data-id="${id}"`)}</div></div>`
}
function invoice(o){return '<div id="print-invoice"><div class="spread"><img src="'+esc(safe(state.published.logo))+'" alt="'+esc(state.published.brandName)+'" style="width:115px"><div style="text-align:right"><h2 style="padding:0;margin:0">ORDER BILL</h2><p>'+esc(o.id)+'<br>'+date(o.createdAt)+'</p></div></div><hr><p><strong>Bill to:</strong><br>'+esc(o.customer.name)+'<br>'+esc(o.customer.email)+'<br>'+esc(o.customer.address)+'</p><div style="margin:20px 0">'+o.items.map(i=>'<div class="spread" style="border-bottom:1px solid var(--line);padding:10px 0"><div><strong>'+esc(i.name)+(i.color?" · "+esc(i.color):"")+'</strong><p>Size '+esc(i.size)+' · '+i.qty+' × '+money(i.price)+'</p></div><strong>'+money(i.price*i.qty)+'</strong></div>').join("")+'</div>'+breakdown(o)+'<div class="spread"><h3>Total</h3><h3>'+money(o.total)+'</h3></div><p>Payment: '+esc(o.payment)+'</p><p style="font-size:.8rem;color:var(--muted);margin-top:18px">'+(D.isDemo()?"SAMPLE — not a valid tax invoice.":"Order bill. Tax registration and billing terms must be configured before official tax invoice issuance.")+'</p></div><div class="toolbar" style="margin-top:20px">'+btn("Print / Save PDF","print","btn")+(role==="admin"?btn("Email bill","email-invoice","btn outline",'data-id="'+esc(o.id)+'"'):"")+'</div>'}
const cmsTabs=["Brand & navigation","Hero & ticker","Collections","Editorial","Pages & checkout","Footer & policies","Layout & design"];
const cmsTitles={fits:"Shop by fit",ticker:"Announcement strip",categories:"Category carousel",featured:"Featured products",promo:"Promotion"};
const textField=(label,key)=>field(label,key,draft[key],"text",false,`maxlength="${TEXT_LIMITS[key]||200}"`);
const longField=(label,key)=>textarea(label,key,draft[key]);
const check=(label,key,value)=>`<label class="switch-row"><span>${esc(label)}</span><input type="checkbox" name="${esc(key)}" ${value?"checked":""}></label>`;
const assets=()=>[{id:"logo",url:"assets/logo.webp",alt:"ZOO logo"},{id:"hero",url:"assets/hero.webp",alt:"Sample campaign"},{id:"catalog",url:"assets/catalog.webp",alt:"Sample catalogue"},...Object.values(state.media||{})].filter(a=>a.url&&!state.media?.[a.id]?.removed);
let uploading=false;
function imageField(label,key,value,tile=null){
 return `<div class="image-field"><strong>${esc(label)}</strong>
 <input type="hidden" id="${key}" name="${key}" value="${esc(value)}">
 <div class="image-field-row"><div class="thumb-slot">${value?photo({image:value,name:label,tile},"image-thumb"):"No photo"}</div>
 <div><label class="btn outline local-file">Choose photo<input type="file" aria-label="Choose photo for ${esc(label)}" data-upload="${key}" accept="image/png,image/jpeg,image/webp"></label>
 <select data-image-target="${key}" aria-label="Saved photos for ${esc(label)}"><option value="">Or use a saved photo</option>${assets().map(a=>`<option value="${esc(a.id)}">${esc(a.alt)}</option>`).join("")}</select></div></div>
 <small role="status">JPG, PNG or WebP up to 8 MB</small></div>`
}
async function preparePhoto(file,limitBytes=150000){
 if(!file?.size||file.size>8388608||!["image/png","image/jpeg","image/webp"].includes(file.type))throw Error("Choose a JPG, PNG or WebP photo up to 8 MB.");
 const img=new Image(),src=URL.createObjectURL(file);
 try{img.src=src;await img.decode()}catch{throw Error("This photo could not be opened. Try another file.")}finally{URL.revokeObjectURL(src)}
 if(!D.isDemo()||file.size<Math.min(100000,limitBytes))return file;
 const canvas=document.createElement("canvas");
 for(const limit of [1600,1100,750,500]){
  const scale=Math.min(1,limit/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",.82));
  if(blob&&blob.size<=limitBytes)return new File([blob],"photo."+blob.type.split("/")[1],{type:blob.type});
 }
 throw Error("Please choose a smaller photo for this demo.")
}
function attachPhoto(box,asset){
 if(!box.isConnected||!asset)return;
 const input=box.querySelector("input[type=hidden]");
 input.value=asset.url;
 box.querySelector(".thumb-slot").innerHTML=photo(asset,"image-thumb");
 box.querySelector("small").textContent="Selected · "+asset.alt;
 if(box.closest("#fit-form"))updateFitDraft(input);
 if(box.closest("#cms-form"))updateDraftFromForm();
 if(box.closest("#slide-form"))updateSlideDraft();
}
async function choosePhoto(t){
 const file=t.files[0],box=t.closest(".image-field");
 if(!file||uploading)return;
 uploading=true;
 box.querySelector("small").textContent="Adding photo…";
 try{
  const asset=await D.uploadMedia(await preparePhoto(file,box.closest("#fit-form")?72000:150000),file.name.replace(/\.[^.]+$/,"").slice(0,140)||"Photo");
  document.querySelectorAll("[data-image-target]").forEach(s=>{if(!Array.from(s.options).some(o=>o.value===asset.id))s.add(new Option(asset.alt,asset.id))});
  attachPhoto(box,asset)
 }catch(e){box.querySelector("small").textContent=e.name==="QuotaExceededError"?"Demo storage is full. Try a smaller photo.":e.message}
 finally{uploading=false;t.value=""}
}

function moveBtns(type,index,length){return `<div class="reorder-buttons">${btn("↑",type+"-up","btn outline small",`data-index="${index}" aria-label="Move up" ${index===0?"disabled":""}`)}${btn("↓",type+"-down","btn outline small",`data-index="${index}" aria-label="Move down" ${index===length-1?"disabled":""}`)}</div>`}
function ensureDraft(){if(draft)return;const key=D.isDemo()?"zoo-cms-draft":"zoo-cms-draft-live-"+(user?.uid||"admin");const saved=get(key,null);draft=normalizeContent(saved?.content||state.published);draftBase=saved?.base??state.published.revision}
function saveDraft(){try{put(D.isDemo()?"zoo-cms-draft":"zoo-cms-draft-live-"+(user?.uid||"admin"),{content:draft,base:draftBase})}catch{toast("This browser is full. Your latest draft could not be saved.")}}
function cmsFields(){switch(cmsTab){
case"Brand & navigation":return textField("Brand name","brandName")+textField("Tagline","tagline")+imageField("Brand logo","logo",draft.logo)+textField("Title in search results","seoTitle")+longField("Description in search results","seoDescription")+`<h3>Shop menu</h3><p class="muted">Rename, hide or move menu items.</p>`+draft.navItems.map((x,i)=>`<div class="cms-subcard"><div class="spread"><strong>${esc(x.category)}</strong>${moveBtns("nav",i,draft.navItems.length)}</div>${field("Display label","nav-label-"+i,x.label)}${check("Show in menu","nav-visible-"+i,x.visible)}</div>`).join("");
case"Hero & ticker":return check("Show top announcement","announcementVisible",draft.announcementVisible)+textField("Announcement message","announcement")+textField("Small heading above the title","heroEyebrow")+textarea("Main heading","heroTitle",draft.heroTitle.replaceAll("|","\n"))+longField("Banner text","heroSub")+imageField("Banner photo","heroImage",draft.heroImage)+textField("Button text","heroButton")+select("Where the button takes shoppers","heroTarget",["All",...D.CATEGORIES],draft.heroTarget)+textarea("Scrolling messages (up to 5, one per line)","ticker-lines",draft.ticker.join("\n"));
case"Collections":return btn("Edit Shop by fit","admin-tab","btn outline",'data-tab="Shop by fit"')+btn("Edit category carousel","admin-tab","btn outline",'data-tab="Category carousel"')+textField("Small heading above featured products","featuredEyebrow")+textField("Featured collection heading","featuredTitle")+textField("Featured button","featuredButton")+field("Maximum products on the automatic rail","featuredLimit",draft.featuredLimit,"number",true,'min="1" max="24"');
case"Editorial":return textField("Small heading","promoEyebrow")+longField("Promotion title","promoTitle")+longField("Promotion text","promoText")+imageField("Promotion photo","promoImage",draft.promoImage)+textField("Button text","promoButton")+select("Collection to open","promoTarget",["All",...D.CATEGORIES],draft.promoTarget);
case"Pages & checkout":return textField("Shop page title","shopTitle")+longField("Shop page introduction","shopText")+textField("Wishlist title","wishlistTitle")+longField("Wishlist introduction","wishlistText")+longField("Checkout payment information","checkoutText")+longField("Checkout summary note","checkoutNote")+'<div class="notice">These notes only change the words shoppers see at checkout.</div>';
case"Footer & policies":return textField("Footer shop heading","footerShop")+textField("Footer account heading","footerAccount")+textField("Footer information heading","footerInfo")+check("Show admin workspace link","footerAdminLink",draft.footerAdminLink)+longField("About the store","aboutText")+textField("Contact email","contactEmail")+textField("Contact phone","contactPhone")+textField("Instagram profile link","instagram")+longField("Shipping policy","shippingPolicy")+longField("Return and exchange policy","returnPolicy")+longField("Privacy notice","privacyPolicy");
default:return `<h3>Homepage section arrangement</h3><p class="muted">Use the arrows to move sections. Untick a section to hide it.</p><div class="stack">${draft.sections.map((s,i)=>`<div class="cms-subcard spread"><label><input type="checkbox" name="enable-${s}" ${draft.enabled[s]?"checked":""}> ${cmsTitles[s]}</label>${moveBtns("section",i,draft.sections.length)}</div>`).join("")}</div>`;
}}
function cms(){ensureDraft();return adminLead("Edit your website","Drafts save in this browser. Publish when you’re ready to show shoppers.",btn("Reset draft","reset-draft","btn outline")+btn("Publish changes","publish-cms","btn"))+`${draftBase!==state.published.revision?'<p class="notice error">The website changed. Reset your draft before publishing.</p>':""}<div class="cms-workspace"><aside class="cms-nav">${cmsTabs.map(t=>btn(titleFor(t),"cms-tab","cms-tab "+(cmsTab===t?"selected":""),`data-tab="${t}"`)).join("")}</aside><form id="cms-form" class="panel cms-form"><h3>${titleFor(cmsTab)}</h3>${cmsFields()}</form><div class="cms-preview-panel"><div class="preview-toolbar"><div><strong>Preview</strong><p>Not published</p></div><div class="device-controls">${btn("Desktop","device","btn outline small "+(device==="desktop"?"selected":""),'data-device="desktop"')}${btn("Phone","device","btn outline small "+(device==="phone"?"selected":""),'data-device="phone"')}</div></div><div id="preview-shell" class="preview-shell ${device}"><iframe id="store-preview" title="Actual storefront preview" src="index.html?preview=1#home"></iframe></div><a class="text-link" href="index.html" target="_blank" rel="noopener">View published shop</a></div></div>`}
let previewObserver;
function resizePreview(){const shell=$("#preview-shell"),f=$("#store-preview");if(!shell||!f)return;const w=device==="phone"?390:1280,h=device==="phone"?740:1050,ratio=Math.min(1,shell.clientWidth/w);f.style.width=w+"px";f.style.height=h+"px";f.style.transform="scale("+ratio+")";shell.style.height=Math.ceil(h*ratio)+"px";}
function syncPreview(){resizePreview();const f=$("#store-preview");if(f&&draft)f.contentWindow?.postMessage({type:"zoo-preview",content:draft},location.origin)}
window.addEventListener("message",e=>{if(e.origin===location.origin&&e.source===$("#store-preview")?.contentWindow&&e.data?.type==="zoo-preview-ready")syncPreview()});
function updateDraftFromForm(){const form=$("#cms-form");if(!draft||!form)return;const f=new FormData(form);
 for(const k of [...Object.keys(TEXT_LIMITS),"logo","heroImage","promoImage","heroTarget","promoTarget"])if(f.has(k))draft[k]=String(f.get(k));if(f.has("heroTitle"))draft.heroTitle=draft.heroTitle.replace(/\r?\n/g,"|");
 if(f.has("featuredLimit"))draft.featuredLimit=Number(f.get("featuredLimit"));
 if(f.has("ticker-lines"))draft.ticker=String(f.get("ticker-lines")).split(/\r?\n/).filter(x=>x.trim());
 if(cmsTab==="Brand & navigation")draft.navItems.forEach((x,i)=>{x.label=String(f.get("nav-label-"+i)||"");x.visible=f.has("nav-visible-"+i)});
 if(cmsTab==="Hero & ticker")draft.announcementVisible=f.has("announcementVisible");
 if(cmsTab==="Footer & policies")draft.footerAdminLink=f.has("footerAdminLink");
 if(cmsTab==="Layout & design")draft.sections.forEach(s=>draft.enabled[s]=f.has("enable-"+s));
 saveDraft();syncPreview();
}
function inventory(){const list=allProducts().flatMap(p=>(p.sizes||[]).map(size=>({p,size,stock:Number(p.stock?.[size]||0)}))).filter(x=>(inventoryFilter==="All"||inventoryFilter==="Low stock"&&x.stock<=stockLimit()||inventoryFilter==="Out of stock"&&x.stock===0)&&[x.p.name,x.p.id,x.size].join(" ").toLowerCase().includes(adminSearch.toLowerCase()));const variants=allProducts().flatMap(p=>Object.values(p.stock||{}));return adminLead("Inventory","Manage availability by product and size. Stock is reserved at checkout and restored on cancellation.")+`<div class="metrics"><div class="metric"><div class="label">Items available</div><strong>${variants.reduce((n,x)=>n+x,0)}</strong></div><div class="metric"><div class="label">Size options</div><strong>${variants.length}</strong></div><div class="metric"><div class="label">Low stock</div><strong>${variants.filter(x=>x<=stockLimit()).length}</strong></div><div class="metric"><div class="label">Sold out</div><strong>${variants.filter(x=>x===0).length}</strong></div></div><div class="toolbar"><input class="search" id="admin-search" placeholder="Search inventory" value="${esc(adminSearch)}"><select class="input" id="inventory-filter" style="width:auto">${["All","Low stock","Out of stock"].map(x=>`<option ${inventoryFilter===x?"selected":""}>${x}</option>`).join("")}</select></div><div class="table-wrap"><table><thead><tr><th>Product</th><th>Product code</th><th>Size</th><th>Available</th><th></th></tr></thead><tbody>${list.map(({p,size,stock})=>`<tr><td>${esc(p.name)}</td><td>${esc(p.id)}</td><td>${esc(size)}</td><td>${stock<5?'<span class="pill orange">'+stock+'</span>':stock}</td><td>${btn("Edit stock","edit-product","table-action",`data-id="${esc(p.id)}"`)}</td></tr>`).join("")||'<tr><td colspan="5">No matching variants.</td></tr>'}</tbody></table></div>`}
let slideIndex=0,slidePreview;
const slideTab="Category carousel";
function carouselPanel(){
 ensureDraft();
 const card=draft.categoryCards[slideIndex];
 const stale=draftBase!==state.published.revision;
 const list=draft.categoryCards.map((x,i)=>
  `<button class="slide-pick" type="button" data-action="slide-edit" data-index="${i}" aria-pressed="${i===slideIndex}">
    ${photo({...x,name:""},"slide-thumb")}
    <span>${esc(x.category)}<small>${x.visible?"Shown":"Hidden"}</small></span>
  </button>`).join("");
 return adminLead("Category carousel","Choose a category to change its homepage photo and text.")+
 `<div class="slide-work">
  <div class="panel slide-list">${list}</div>
  <form id="slide-form" class="panel stack">
   <div class="spread"><h3>${esc(card.category)}</h3>
    <div class="slide-order">
      ${btn("Earlier","slide-earlier","btn small outline",slideIndex?"":"disabled")}
      ${btn("Later","slide-later","btn small outline",slideIndex===draft.categoryCards.length-1?"disabled":"")}
    </div>
   </div>
   ${check("Show this slide","visible",card.visible)}
   ${imageField("Slide photo","slide-image",card.image,card.tile)}
   <div class="spread"><small>Portrait photos work best (4 × 5).</small>
   ${btn("Restore original photo","slide-restore","text-link")}</div>
   ${field("Slide title","slide-title",card.label,"text",true,'maxlength="40"')}
   ${field("Short description (optional)","slide-caption",card.caption||"","text",false,'maxlength="80"')}
   ${field("Button text","slide-button",card.button||"","text",false,'maxlength="24" placeholder="Shop now"')}
   <p>Opens ${esc(card.category)} in the shop.</p>
   <details class="slide-options"><summary>Carousel settings</summary><div class="stack">
    ${check("Show carousel on homepage","display",draft.enabled.categories!==false)}
    ${check("Play slides automatically","autoplay",draft.categoryAutoplay!==false)}
    ${textField("Section heading","categoryTitle")}${textField("Subtitle (optional)","categoryText")}${textField("Shop all button","categoryButton")}
   </div></details>
  </form>
  <div class="slide-preview">
   <div class="spread"><h3>Preview</h3><span>Draft</span></div>
   <p id="slide-warning" role="status"></p>
   <div id="slide-preview"></div>
  </div>
  <div class="panel look-save">
   <span>${stale?"The website changed. Refresh the draft in Website editor.":"Only this carousel will be published."}</span>
   ${state.published.enabled.categories!==false&&state.published.categoryCards.some(c=>c.visible)?'<a class="text-link" href="index.html#categories" target="_blank" rel="noopener">View in shop</a>':""}
   ${btn("Discard edits","slide-reset","btn outline")}
   ${btn("Publish carousel","slide-publish","btn",stale?"disabled":"")}
  </div>
 </div>`;
}
function showSlidePreview(){
 const host=$("#slide-preview");
 if(!host)return;
 const selected=draft.categoryCards[slideIndex];
 const props=carouselProps(draft,category=>toast(category==="All"?"Opens the full shop.":"Opens "+category+" in the shop."),selected.category);
 const note=$("#slide-warning");
 note.textContent=!draft.enabled.categories?"This carousel is hidden on the homepage.":!props.items.length?"All slides are hidden. Show a slide to display the carousel.":!selected.visible?"This slide is hidden. Only visible slides appear below.":"";
 host.hidden=!props.items.length;
 slidePreview??=drawCarousel(host);
 slidePreview.update(props,JSON.stringify([selected.category,props.items.map(it=>it.category)]));
}
function updateSlideDraft(){
 const form=$("#slide-form");
 if(!form)return;
 const f=new FormData(form),x=draft.categoryCards[slideIndex];
 x.label=f.get("slide-title");x.caption=f.get("slide-caption");x.button=f.get("slide-button");x.visible=f.has("visible");
 if(x.image!==f.get("slide-image")){
  x.image=f.get("slide-image");
  x.tile=x.image==="assets/catalog.webp"?D.DEFAULT_CONTENT.categoryCards.find(c=>c.category===x.category).tile:null;
  $(".thumb-slot").innerHTML=photo(x,"image-thumb");
 }
 draft.enabled.categories=f.has("display");
 draft.categoryAutoplay=f.has("autoplay");
 for(const key of ["categoryTitle","categoryText","categoryButton"])draft[key]=f.get(key);
 const chosen=$('.slide-pick[aria-pressed="true"]');
 chosen.querySelector("small").textContent=x.visible?"Shown":"Hidden";
 chosen.querySelector(".slide-thumb").outerHTML=photo(x,"slide-thumb");
 saveDraft();showSlidePreview();
}
function slideAction(action,index){
 if(busyState)return;
 switch(action){
 case "edit":slideIndex=index;break;
 case "earlier":case "later":{
  const next=slideIndex+(action==="earlier"?-1:1);
  if(next<0||next>=draft.categoryCards.length)return;
  draft.categoryCards=rearrange(draft.categoryCards,slideIndex,next);slideIndex=next;
  saveDraft();break;
 }
 case "restore":{
  const card=draft.categoryCards[slideIndex];
  const original=D.DEFAULT_CONTENT.categoryCards.find(c=>c.category===card.category);
  card.image=original.image;card.tile=original.tile;saveDraft();break;
 }
 case "reset":
  if(!confirm("Discard unpublished carousel changes?"))return;
  draft=mergeCarousel(draft,state.published);saveDraft();slideIndex=0;break;
 case "publish":
  busy(async()=>{
   if(draftBase!==state.published.revision)throw Error("The website changed. Refresh the draft in Website editor.");
   const content=validateContent(mergeCarousel(state.published,draft),{allowData:D.isDemo()});
   const saved=await D.publishContent(content,draftBase);
   draft=mergeCarousel(draft,saved);draftBase=saved.revision;draft.revision=draftBase;
   saveDraft();render();toast("Category carousel published.");
  });return;
 }
 render();
 const strip=$(".slide-list"),active=$('.slide-pick[aria-pressed="true"]');
 if(strip&&active)strip.scrollLeft=active.offsetLeft-strip.firstElementChild.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
}

let railDraft=null,railIndex=0;
const currentRail=()=>railDraft||readRail(allProducts(),state.commerce?.rail,state.published.featuredLimit);
function draftRail(){
 railDraft??=currentRail();
 railDraft.mode="manual";
 return railDraft;
}
function drawRail(){
 render();
 const row=$(".rail-strip"),piece=$('.rail-piece[aria-pressed="true"]');
 if(row&&piece)row.scrollLeft=piece.offsetLeft-row.firstElementChild.offsetLeft-(row.clientWidth-piece.offsetWidth)/2;
}
function addToRail(id,replace=false){
 const entries=draftRail().items;
 if(entries.some(it=>it.id===id)||!replace&&entries.length>=24)return;
 if(!replace)railIndex=entries.length;
 entries[railIndex]={id};
 drawRail();
}
function railAction(action,b,i){
 if(busyState)return;
 if(action==="select"){railIndex=i;drawRail();return}
 if(action==="discard"){railDraft=null;drawRail();return}
 if(action==="auto"){
  railDraft={...readRail(allProducts(),{revision:currentRail().revision},state.published.featuredLimit),mode:"auto"};
  railIndex=0;drawRail();return;
 }
 if(action==="save"){
  if(!railDraft)return;
  busy(async()=>{
   const payload=structuredClone(railDraft);
   if(payload.mode==="auto")payload.items=[];
   for(const item of payload.items){
    if(!item.edit)continue;
    item.edit.price=Math.round(Number(item.edit.amount)*100);
    delete item.edit.amount;
   }
   await D.business("rail",payload);
   railDraft=null;drawRail();toast("New collection published.");
  });return;
 }
 const draft=draftRail(),entry=draft.items[railIndex];
 if(action==="remove")draft.items.splice(railIndex,1);
 if(action==="left"||action==="right"){
  const next=railIndex+(action==="left"?-1:1);
  draft.items=rearrange(draft.items,railIndex,next);railIndex=next;
 }
 if(action==="restore")delete entry[b.dataset.key];
 if(action==="clear")entry[b.dataset.key]="";
 drawRail();
}
async function uploadRailPhoto(input){
 const file=input.files[0];
 if(!file||uploading||busyState)return;
 uploading=true;toast("Adding photo…");
 try{
  const photo=await D.uploadMedia(await preparePhoto(file),file.name.replace(/\.[^.]+$/,"").slice(0,140)||"Rail photo");
  draftRail().items[railIndex][input.dataset.railUpload]=photo.url;
  drawRail();toast("Photo ready. Publish the collection to show it in the shop.");
 }catch(e){toast(e.name==="QuotaExceededError"?"Demo storage is full. Try a smaller photo.":e.message)}
 finally{uploading=false;input.value=""}
}
function editRailField(t){
 if(busyState)return;
 const entry=draftRail().items[railIndex],p=findProduct(entry.id);
 entry.edit??={name:p.name,amount:p.price/100,expectedUpdatedAt:p.updatedAt??null};
 entry.edit[t.id==="rail-name"?"name":"amount"]=t.value;
 $('.rail-piece[aria-pressed="true"] b').textContent=entry.edit.name;
 const bar=$(".rail-editor .look-save");
 if(!bar.querySelector('[data-action="rail-discard"]')){
  bar.querySelector("span").textContent="Unpublished changes";
  bar.querySelector("a")?.remove();
  bar.querySelector('[data-action="rail-auto"]')?.remove();
  const save=bar.querySelector('[data-action="rail-save"]');
  save.insertAdjacentHTML("beforebegin",btn("Discard edits","rail-discard","btn outline"));
  save.disabled=false;
 }
}

let lookDraft=null;
const lineup=()=>lookDraft||readLineup(allProducts(),state.commerce?.lookbook);
function updateLook(action,index,id){
 if(busyState)return;
 const current=lineup();
 lookDraft=action==="auto"?readLineup(allProducts(),{mode:"auto",revision:current.revision}):
   action==="reset"?null:changeLineup(current,action,index,id);
 render();
}
function updateFitDraft(changed){
 readFitForm(draft,changed);
 saveDraft();
 if(changed?.name==="visible")render();
 else refreshFitPreview(draft,products());
}
function fitAction(action,b){
 if(busyState)return;
 if(action==="fg-shop"){toast($("#fit-link-note").textContent);return}
 if(action==="fit-publish"){
  busy(async()=>{
   if(draftBase!==state.published.revision)throw Error("The website changed. Review the latest draft in Website editor.");
   const content=validateContent(mergeFits(state.published,draft),{allowData:D.isDemo()});
   if(content.enabled.fits&&!["tees","shirts"].some(kind=>content.fitGallery[kind].items.some(i=>i.visible)))throw Error("Show at least one fit or turn off Show on homepage.");
   const saved=await D.publishContent(content,draftBase);
   draft=mergeFits(draft,saved);draftBase=saved.revision;draft.revision=draftBase;
   saveDraft();render();toast("Shop by fit published.");
  });return;
 }
 if(action==="fit-reset"){
  if(!confirm("Discard all unpublished changes to Shop by fit?"))return;
  draft=mergeFits(draft,state.published);
 }else if(!editFit(draft,b,action))return;
 saveDraft();render();
 const active=$('.fit-controls .slide-pick[aria-pressed="true"]');
 if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.firstElementChild.offsetLeft-(active.parentElement.clientWidth-active.offsetWidth)/2;
}
function adminPage(){switch(adminTab){
case "Shop by fit":{
 ensureDraft();
 return adminLead("Shop by fit","Choose a clothing type and fit to edit. Changes stay in your draft until you publish.")+
  fitEditor(draft,products(),draftBase!==state.published.revision,imageField,check);
}
case slideTab:return carouselPanel();
case "New collection":{
 const selection=currentRail();
 railIndex=Math.max(0,Math.min(railIndex,selection.items.length-1));
 return adminLead("New collection","Select a piece to edit its photos, name, price or position.",btn("Add product","new-product","btn"))+
  railEditor(allProducts(),selection,railIndex,state.commerce?.rail,!!railDraft,state.published.enabled?.featured!==false,assets());
}
case "Tee Lab":return adminLead("Tee Lab","Manage custom T-shirt options and prices.")+teeEditor(teeOptions(state.teeOptions,D.isDemo()));
case "Lookbook":return adminLead("Homepage lookbook","Choose up to four published products to show above the promotion.")+
 lookbookEditor(allProducts(),lineup(),state.commerce?.lookbook,!!lookDraft,state.published.enabled?.promo!==false);
case "Promotions":return adminLead("Coupons & offers","Manage combo discounts, coupon codes and timed sales.")+comboSettings(state.commerce)+deals(state.commerce,editingDeal,dealKind);
case "Notifications":return adminLead("Notification centre","Read order activity and check low stock by colour and size.",btn("Mark activity read","read-all","btn outline"))+noticePanel(activity(),get(readKey(),0));
case "Returns":return adminLead("Returns & exchanges","Approve exchanges to reserve replacement stock. Arrange shipping and refunds separately.")+returns(allOrders(),state.products);
case"Products":return productAdmin();case"Inventory":return inventory();case"Orders":return ordersAdmin();case"Customers":return customers();case"Website CMS":return cms();case"Media library":return media();case"Invoices":return invoices();case"Reports":return reports();case"Settings":return settings();default:return overview()}}
function renderOverlay(){const container=$("#overlay");$("#app").inert=!!overlay;if(!overlay){container.innerHTML="";document.body.style.overflow="";return}if(role!=="admin"){closeOverlay();return}let body="";if(overlay.type==="edit-product")body=productForm();if(overlay.type==="manage-order"){const o=state.orders[overlay.id];body=o?manageOrder(o):"<p>Order not found.</p>"}if(overlay.type==="customer-detail")body=customerDetail(overlay.id);if(overlay.type==="invoice"){const o=state.orders[overlay.id];body=o?invoice(o):"<p>Invoice not found.</p>"}container.innerHTML=`<div class="overlay-back" data-action="backdrop"><section class="dialog admin-dialog" role="dialog" aria-modal="true" aria-label="${esc(({"edit-product":"Product editor","manage-order":"Manage order","customer-detail":"Customer details",invoice:"Order bill"})[overlay.type]||overlay.type)}">${iconBtn("close","Close dialog","close")}${body}</section></div>`;if($("#product-form"))syncCategory($("#product-form"));document.body.style.overflow="hidden"}
function render(){stopFitPreview();slidePreview?.dispose();slidePreview=null;if(!ready){$("#app").innerHTML='<main class="section"><p>Loading ZOO workspace…</p></main>';return}if(error){$("#app").innerHTML='<main class="section"><h1>Connection unavailable</h1><p>'+esc(error)+'</p>'+btn("Retry","reload","btn")+'</main>';return}$("#app").innerHTML=(role==="admin"&&state.connectionWarning?'<div role="status" class="collection-note">'+esc(state.connectionWarning)+'</div>':"")+admin();showSlidePreview();refreshFitPreview(draft,products());renderOverlay();labelScrollRegions($("#app"));$("#store-preview")?.addEventListener("load",syncPreview);previewObserver?.disconnect();if($("#preview-shell")){previewObserver=new ResizeObserver(resizePreview);previewObserver.observe($("#preview-shell"));resizePreview()}}
document.addEventListener("input",e=>{
 if(e.target.matches("#tee-options .tee-row input[type=text]"))syncPrices(e.target.form);
});
document.addEventListener("click",e=>{
 const button=e.target.closest("[data-tee-add],[data-tee-remove]");
 if(button&&role==="admin")editTeeRow(button);
});
function changeTab(t){if(!Object.hasOwn(tabIcons,t))return;updateDraftFromForm();adminTab=t;adminMenu=false;adminSearch="";location.hash=tabSlug(t);render();window.scrollTo(0,0)}
document.addEventListener("click",e=>{if(e.target.closest(".skip-link")){e.preventDefault();$("#main")?.setAttribute("tabindex","-1");$("#main")?.focus();return}const b=e.target.closest("[data-action]");if(!b)return;const a=b.dataset.action,id=b.dataset.id,i=Number(b.dataset.index);
if(uploading){e.preventDefault();toast("Please wait for the photo to finish saving.");return}if(a==="backdrop"){if(e.target===b){e.preventDefault();closeOverlay()}return}e.preventDefault();if(a==="close"){closeOverlay();return}if(a==="reload"){location.reload();return}
if(a==="signout"){busy(async()=>{await D.signOut();lookDraft=null;railDraft=null;draft=null;closeOverlay();render()});return}if(role!=="admin")return;
if(a.startsWith("fit-")||a.startsWith("fg-")){fitAction(a,b);return}
if(a.startsWith("slide-")){slideAction(a.slice(6),i);return}
if(a.startsWith("rail-")){railAction(a.slice(5),b,i);return}
switch(a){
case "enroll-authenticator":busy(async()=>{await D.enrollAuthenticator();toast("Authenticator enabled. Sign in again.")});break;
case"look-earlier":case"look-later":case"look-remove":case"look-auto":case"look-manual":case"look-reset":
 updateLook(a.slice(5),i);break;
case"look-save":
 if(lookDraft)busy(async()=>{
  const selection=lookDraft;
  await D.business("lookbook",{...selection,ids:selection.mode==="manual"?selection.ids:[]});
  lookDraft=null;render();toast("Lookbook saved.");
 });
 break;
case"admin-menu":adminMenu=!adminMenu;render();document.querySelector(adminMenu?".sidebar .close":".admin-top [data-action=admin-menu]")?.focus();break;case"admin-tab":changeTab(b.dataset.tab);break;
case"clear-guide":
 if(confirm("Clear this size guide? Save the product to apply the change."))document.querySelectorAll(".guide-grid input").forEach(i=>i.value="");
 break;
case"remove-photo":{
 const asset=assets().find(a=>a.id===id);
 if(asset&&confirm(`Remove “${asset.alt}” from Saved photos? Products and pages already using it will keep their photo.`)){
  busy(async()=>{await D.removeMedia(id);render();toast("Removed from saved photos.")})
 }
 break
}
case"zone-add":$("#zone-list").insertAdjacentHTML("beforeend",zoneRow());$("#zone-list").lastElementChild.querySelector("input").focus();break;
case"zone-remove":b.closest(".zone").remove();break;
case"clear-photo":{
 const input=document.getElementById(b.dataset.key),box=input.closest(".image-field");
 input.value="";box.querySelector(".thumb-slot").textContent="No photo";box.querySelector("small").textContent="No photo selected";break;
}
case"read-all":put(readKey(),Date.now());render();break;
case"repeat-only":repeatOnly=!repeatOnly;render();break;
case"receive-stock":case"receive-damaged":{
 const restock=a==="receive-stock";
 if(confirm(restock?"Confirm receipt and add the original quantity back to stock?":"Confirm receipt and keep these items out of stock?"))
 busy(async()=>{await D.business("receive",{id,index:Number(b.dataset.index),restock});render();toast("Receipt recorded.")});
 break;
}
case"report-period":reportPeriod=id;render();break;
case"toggle-import":showImport=!showImport;batch=null;render();break;
case"bulk-save":if(batch)busy(async()=>{await D.business("import",{rows:batch.rows});batch=null;showImport=false;productFilter="draft";adminSearch="";render();toast("Drafts imported. Add photos before publishing.")});break;
case"kind":dealKind=id;editingDeal=null;render();break;
case"edit-deal":editingDeal=id;dealKind=state.commerce.deals[id].kind;render();window.scrollTo(0,0);break;
case"pause":case"remove":if(a==="pause"||confirm("Delete this promotion?"))busy(async()=>{await D.business(a,{id});editingDeal=null;render();toast("Promotions updated.")});break;
case"duplicate":{
 const p=structuredClone(findProduct(id));
 const next="ZOO-"+crypto.randomUUID().slice(0,6).toUpperCase();
 productEditor={...p,releaseAt:null,id:next,styleId:next,isNew:true,name:p.name+" copy",sizeGuide:D.guideFor(p),status:"draft",featured:false,stock:Object.fromEntries(p.sizes.map(s=>[s,0]))};
 showOverlay("edit-product");break;
}
case"new-colour":{
 const p=findProduct(id);
 productEditor={...structuredClone(p),id:"ZOO-"+crypto.randomUUID().slice(0,6).toUpperCase(),sourceName:p.name,styleId:p.styleId||p.id,isNew:true,color:"",image:"",photos:{},tile:null,stock:{},status:"draft",featured:false,sizeGuide:D.guideFor(p)};
 showOverlay("edit-product");break;
}
case"new-product":productEditor={id:"ZOO-"+crypto.randomUUID().slice(0,6).toUpperCase(),isNew:true,name:"",category:"T-shirts",price:79900,color:"Black",description:"",image:"",status:adminTab==="New collection"?"published":"draft",featured:false,sizes:[],stock:{S:10,M:10,L:10,XL:10}};showOverlay("edit-product");break;
case"edit-product":productEditor=structuredClone(findProduct(id));showOverlay("edit-product");break;
case"customer-detail":showOverlay("customer-detail",{id});break;case"manage-order":orderEditor=id;showOverlay("manage-order",{id});break;case"invoice":showOverlay("invoice",{id});break;
case"email-invoice":if(D.isDemo()){toast("Email is off in the demo. Print or save the sample bill instead.");break}if(confirm("Send this bill to "+state.orders[id]?.customer.email+"?"))busy(async()=>{await D.sendInvoice(id);toast("Invoice email sent.")});break;
case"cms-tab":updateDraftFromForm();cmsTab=b.dataset.tab;render();break;
case"device":device=b.dataset.device;$("#preview-shell").className="preview-shell "+device;document.querySelectorAll('[data-action="device"]').forEach(x=>x.classList.toggle("selected",x.dataset.device===device));resizePreview();break;
case"section-up":case"section-down":case"nav-up":case"nav-down":case"card-up":case"card-down":{updateDraftFromForm();const list=a.startsWith("nav")?draft.navItems:a.startsWith("card")?draft.categoryCards:draft.sections,j=i+(a.endsWith("up")?-1:1);if(j>=0&&j<list.length)[list[i],list[j]]=[list[j],list[i]];saveDraft();render();break}
case"reset-draft":if(confirm("Discard unpublished changes?")){draft=normalizeContent(state.published);draftBase=state.published.revision;saveDraft();render()}break;
case"publish-cms":updateDraftFromForm();busy(async()=>{const clean=validateContent(draft,{allowData:D.isDemo()});if(draftBase!==state.published.revision)throw Error("The live site changed. Review or reset your draft before publishing.");const saved=await D.publishContent(clean,draftBase);draft=normalizeContent(saved);draftBase=saved.revision;saveDraft();render();toast("Your changes are now on the shop website.")});break;
case"print":{const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print the invoice.");break}w.opener=null;w.document.write('<!doctype html><html><head><title>Order bill</title><style>body{font:16px Arial;max-width:700px;margin:40px auto;padding:20px}.spread{display:flex;justify-content:space-between;gap:16px}img{max-width:115px}p{line-height:1.5}</style></head><body>'+$("#print-invoice").innerHTML.replace(/src="(assets\/[^"]+)"/g,(_,p)=>'src="'+new URL(p,location.href).href+'"')+'</body></html>');w.document.close();w.focus();setTimeout(()=>w.print(),250);break}
case"export-csv":{const rows=[["Order","Customer","Total INR","Status","Payment"],...allOrders().map(o=>[o.id,o.customer.name,o.total/100,o.status,o.payment])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(",")).join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const link=document.createElement("a");link.href=url;link.download="zoo-orders.csv";link.click();URL.revokeObjectURL(url);break}
case"reset-demo":if(confirm("Reset all sample products, orders and site content in this browser?"))busy(async()=>{await D.resetDemo();lookDraft=null;railDraft=null;draft=null;localStorage.removeItem("zoo-cms-draft");localStorage.removeItem("zoo-cart");localStorage.removeItem("zoo-wishlist");render();toast("Sample data reset.")});break;
default:break}});
document.addEventListener("input",e=>{const t=e.target;if(t.closest("#fit-form")&&t.type!=="file"&&t.type!=="checkbox"&&!t.dataset.imageTarget){updateFitDraft(t);return}if(t.closest("#slide-form")&&t.type!=="file"&&!t.dataset.imageTarget){updateSlideDraft();return}if(t.id==="rail-name"||t.id==="rail-price"){editRailField(t);return}if(t.id==="admin-search"){adminSearch=t.value;const pos=t.selectionStart;render();$("#admin-search")?.focus();$("#admin-search")?.setSelectionRange(pos,pos)}if(t.closest("#cms-form"))updateDraftFromForm()});
document.addEventListener("change",e=>{const t=e.target;
if(t.name==="fit-enabled"){draft.enabled.fits=t.checked;saveDraft();refreshFitPreview(draft,products());return}
if(t.closest("#fit-form")&&(t.type==="checkbox"||t.name==="fit-product")){updateFitDraft(t);return}
if(t.closest("#slide-form")&&t.type==="checkbox"){updateSlideDraft();return}
if(t.dataset.railUpload){uploadRailPhoto(t);return}
if(t.dataset.railPicker&&t.value){addToRail(t.value,t.dataset.railPicker==="replace");return}
if(t.dataset.railAsset&&t.value){
 const asset=assets().find(a=>a.id===t.value);
 if(asset){draftRail().items[railIndex][t.dataset.railAsset]=asset.url;drawRail()}
 return;
}
if(t.id==="rail-hanger"){draftRail().items[railIndex].hanger=t.value;drawRail();return}
if(t.dataset.lookPicker!==undefined&&t.value){updateLook("choose",Number(t.dataset.lookPicker),t.value);return}
if(t.form?.id==="bulk"){batch=null;document.querySelector('[data-action="bulk-save"]')?.remove()}if(t.id==="category"&&t.form?.id==="product-form")syncCategory(t.form);if(t.dataset.upload){choosePhoto(t);return}if(t.dataset.imageTarget&&t.value){attachPhoto(t.closest(".image-field"),assets().find(a=>a.id===t.value));t.value="";return}
if(t.id==="order-filter"){orderFilter=t.value;render()}if(t.id==="inventory-filter"){inventoryFilter=t.value;render()}if(t.id==="product-filter"){productFilter=t.value;render()}if(t.closest("#cms-form"))updateDraftFromForm()});
document.addEventListener("submit",e=>{e.preventDefault();if(uploading){toast("Please wait for the photo to finish saving.");return}const form=e.target,f=new FormData(form);busy(async()=>{if(form.id==="slide-form"||form.id==="fit-form")return;if(form.id==="auth-form"){await performLogin(()=>D.signIn(String(f.get("username")),String(f.get("password")||"")));return}if(role!=="admin")throw Error("Administrator access required.");
if(form.classList.contains("decision")){
 const decision=e.submitter?.value;
 if(!decision||!confirm(decision==="Approved"?"Approve this request?":"Reject this request?"))return;
 await D.business("decide",{id:form.dataset.id,index:Number(form.dataset.index),decision,note:f.get("note")});render();toast("Customer updated.");return;
}
switch(form.id){
case "tee-options":{
 await D.publishTeeOptions(readTeeEditor(form));
 render();toast("Tee Lab published.");break;
}
case"combo-settings":{
 await D.business("combo",{enabled:f.has("enabled"),minimum:Number(f.get("combo-minimum")),percent:Number(f.get("combo-percent"))});
 render();toast("Combo settings saved.");break;
}
case"shipping":{
 await D.business("shipping",{fee:Math.round(Number(f.get("fee"))*100),freeAt:Math.round(Number(f.get("freeAt"))*100),low:Number(f.get("low"))});render();toast("Settings saved.");break;
}
case"bulk":{
 batch=null;
 const {parseProducts}=await import("./bulk.js");
 const rows=await parseProducts(f.get("sheet"));
 batch={rows,preview:importRows(rows,state.products)};
 render();break;
}
case"deal":{
 const when=k=>Date.parse(f.get(k)+":00+05:30");
 await D.business("deal",{id:editingDeal||crypto.randomUUID(),kind:dealKind,name:f.get("name"),start:when("start"),end:when("end"),percent:Number(f.get("percent")),minimum:Math.round(Number(f.get("minimum"))*100),target:f.get("target"),enabled:state.commerce?.deals?.[editingDeal]?.enabled??true});
 editingDeal=null;render();toast("Promotion saved.");break;
}
case"zones":{
 const rows=Array.from(form.querySelectorAll(".zone"),el=>({prefix:el.querySelector("[name=prefix]").value.trim(),min:Number(el.querySelector("[name=min]").value),max:Number(el.querySelector("[name=max]").value)}));
 if(!rows.length&&!confirm("Turn off delivery for all PINs?"))break;
 await D.saveZones(rows);render();toast("Delivery areas saved.");break;
}
case"product-form":{const p=productEditor,stock={},sizeList=[];for(const s of sizesFor(f.get("category"),p.sizes)){const n=Number(f.get("stock-"+s));if(!Number.isInteger(n)||n<0)throw Error("Stock must be a non-negative whole number.");if(n>0||f.has("size-"+s)){stock[s]=n;sizeList.push(s)}}if(!sizeList.length)throw Error("Add at least one size.");const id=String(f.get("sku")).trim();if(!/^[a-zA-Z0-9_-]{2,64}$/.test(id))throw Error("Product code must contain only letters, numbers, dashes or underscores.");if(p.isNew&&findProduct(id))throw Error("Product code already exists.");const releaseAt=f.get("release")?Date.parse(f.get("release")+":00+05:30"):null;if(releaseAt!==null&&(!Number.isSafeInteger(releaseAt)||releaseAt<0))throw Error("Check the release date.");const data={id,...productExtras({id,fabric:f.get("fabric"),care:f.get("care"),gsm:f.get("gsm"),completeWith:f.getAll("completeWith")}),releaseAt,styleId:p.styleId||id,fit:f.get("fit"),photos:Object.fromEntries(angles.map(k=>[k,f.get(k)])),name:String(f.get("name")),category:f.get("category"),price:Math.round(Number(f.get("price"))*100),color:String(f.get("color")),description:String(f.get("description")),image:String(f.get("image")),tag:String(f.get("tag")),featured:f.has("featured"),status:f.get("status"),stock,sizes:sizeList,sizeGuide:readGuide(f,sizeList),tile:p.image===f.get("image")?p.tile??null:null,updatedAt:Date.now(),expectedUpdatedAt:p.isNew?null:p.updatedAt??null};if(!validImage(data.image,D.isDemo()))throw Error("Choose a product photo before saving.");if(!data.name.trim()||!data.color.trim()||!Number.isSafeInteger(data.price)||data.price<100)throw Error("Provide a product name, color and valid price.");if(allProducts().some(x=>x.id!==id&&(x.styleId||x.id)===data.styleId&&x.color.toLowerCase()===data.color.trim().toLowerCase()))throw Error("This colour already exists.");await D.saveProduct(data);closeOverlay();
if(adminTab==="New collection"&&p.isNew&&data.status==="published"&&currentRail().items.length<24){
 addToRail(id);toast("Product saved to the shop. Publish the collection to add it to the rail.");break;
}
render();toast("Product saved. Published products update the customer catalogue.");break}
case"order-form":{
 const current=form.dataset.stage;
 const stage=e.submitter?.name==="stage"?e.submitter.value:current;
 if(current!==state.orders[orderEditor]?.status)throw Error("This order changed. Reopen it to see the latest status.");
 if(stage!==current&&["Delivered","Cancelled"].includes(stage)&&!confirm(stage==="Cancelled"?"Cancel this order?":"Mark this order as delivered?"))break;
 await D.changeOrder(orderEditor,{status:stage,expectedStatus:current,expectedUpdatedAt:Number(form.dataset.version),payment:f.get("payment"),paymentRef:String(f.get("paymentRef")),carrier:String(f.get("carrier")||""),trackingUrl:trackingLink(f.get("trackingUrl")),trackingNumber:String(f.get("trackingNumber")||"")});closeOverlay();render();toast("Order updated. Customer tracking reflects the change.");break}
case"media-form":{const file=f.get("file");toast("Uploading image…");await D.uploadMedia(await preparePhoto(file),String(f.get("alt")));toast("Photo saved. You can now use it on products and pages.");render();break}
default:break}})});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay)closeOverlay();else if(e.key==="Escape"&&adminMenu){adminMenu=false;render();document.querySelector(".admin-top [data-action=admin-menu]")?.focus()}if(e.key==="Tab"&&overlay){const nodes=focusableElements($("#overlay"));if(nodes.length){if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}}}});
window.addEventListener("hashchange",()=>{const t=Object.keys(tabIcons).find(t=>tabSlug(t)===location.hash.slice(1));if(t&&t!==adminTab){adminTab=t;adminSearch="";closeOverlay();render()}});
render();
function warnIfStale(){
 const form=$("#product-form")||$("#order-form");
 if(!form||form.querySelector("[data-stale]"))return;
 const product=form.id==="product-form";
 if(product&&productEditor.isNew)return;
 const current=product?findProduct(productEditor.id):state.orders[orderEditor];
 const expected=product?productEditor.updatedAt:Number(form.dataset.version);
 if(current&&(product?current.updatedAt:current.updatedAt||current.createdAt||0)===expected)return;
 const warning=document.createElement("p");
 warning.dataset.stale="";
 warning.className="notice";
 warning.setAttribute("role","alert");
 warning.textContent=product?"Stock or product details changed. Reopen this product to review the latest values.":"This order changed. Reopen it to review the latest status.";
 form.prepend(warning);
}
D.init(d=>{
 state={...state,...d};ready=true;
 if(overlay)warnIfStale();
 if(!uploading&&!overlay&&!document.activeElement?.closest("form"))render();
 else if(adminTab==="Website CMS")syncPreview();
},(u,r)=>{user=u;role=r;ready=true;render()}).catch(e=>{ready=true;error=e.message;render()});
