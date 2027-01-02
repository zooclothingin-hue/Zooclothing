import {collections,recentViews} from "./recommendations.js";
import {catalogPreview} from "./catalog-preview.js";
import {startStoreSession,usesAppCheck} from "./app-check.js";
if(new URLSearchParams(location.search).get("vitals")==="1")import("./vitals.js");
import {teeOptions,teeCheckout,checkTee} from "./tee-options.js";
import {focusableElements,labelScrollRegions} from "./accessibility.mjs";
import {cleanList} from "./firebase-session.mjs";
import {loginFields,performLogin} from "./login.js";
import {directPurchase,checkoutItems,bagAfterOrder,checkoutAttempt} from "./checkout-items.mjs";
import {productPath,productLink,carePanel,shareProduct,compareButton,compareBar,comparison,suggestions,savedAddresses,addressPage,resetForm} from "./customer-ui.js";
import {outfit} from "./customer-tools.mjs";
import {fitSection,switchFit,togglePoint,selectedFit,fitDestination} from "./fit-gallery.js";
import {announcementStrip,observeHomepage} from "./home-motion.js";
import {drawCarousel,carouselProps} from "./category-carousel.js";
import {railGarments} from "./rail-data.js";
import {lookbookSheets,lookbookProducts} from "./lookbook-data.js";
import {deliveryMeter,mobileTabs,cardImages,skeleton} from "./storefront.js";
import {finder,matchResult,recommend} from "./size-match.js";
import {clock,dropBadge,comboBanner,comboPicker,comboStatus} from "./collection.js";
import {active,sale,quote,upcoming} from "./commerce.mjs";
import {breakdown} from "./business-ui.js";
import {matchingProducts,openFilters,toolbar,activeFilters,filterButton,countLabel} from "./refine.js";
import {angles,delivery} from "./shopping.mjs";
import {shopperOrder} from "./order-controls.js";
import * as D from "./data.js";
import {$,esc,safe,money,date,icon,btn,iconBtn,get,put,photo,heroImg,status,field,textarea,select} from "./ui.js";
import {normalizeContent} from "./content-model.mjs";
const previewMode=new URLSearchParams(location.search).get("preview")==="1"&&window.parent!==window;
const protectedStore=!D.isDemo()&&usesAppCheck(window.ZOO_CONFIG);
let previewContent=null;
const content=()=>previewContent||state.published;
const logo=()=>`<a class="logo" href="#home" aria-label="${esc(content().brandName)} home"><img src="${esc(safe(content().logo))}" alt="${esc(content().brandName)}"></a>`;
let state={published:D.DEFAULT_CONTENT,products:{},orders:{},media:{},audit:[],revisions:{}},user=null,role=null,ready=false,error="";
const shopKey=k=>D.isDemo()?"zoo-"+k:state.catalogPreview&&["cart","wishlist"].includes(k)?"zoo-samples-"+k:"zoo-live-"+k;
let facets={},watches=get(shopKey("alerts"),[]),pin=get(shopKey("pin"),"");
const readWishes=()=>{const saved=get(shopKey("wishlist"),[]);return cleanList(Array.isArray(saved)?saved.map(w=>typeof w==="string"?{id:w,size:""}:w):[],"wishlist")};
const saved=(id,size)=>wishlist.some(w=>w.id===id&&w.size===size);
const inStock=w=>findProduct(w.id)?.stock?.[w.size]>0;
function checkWatches(){
 if(previewMode)return;
 const found=watches.filter(w=>inStock(w)&&!w.ready);
 if(found.length)toast("Back in stock · "+found.map(w=>findProduct(w.id).color+" "+w.size).join(", "));
 for(const w of watches)w.ready=inStock(w);
 if(watches.length)put(shopKey("alerts"),watches)
}
function watchList(){
 if(!watches.length)return "";
 return `<section class="watch-list"><h2>Stock alerts</h2><p>Alerts appear here when you visit on this browser.</p>${watches.map((w,i)=>{
 const p=findProduct(w.id);
 return `<div class="watch-item">${p?btn(esc(p.name)+" · "+esc(p.color)+" · "+esc(w.size),"product","text-link",`data-id="${esc(w.id)}" data-size="${esc(w.size)}"`):"No longer listed"}
 <span>${inStock(w)?"Back in stock":"Waiting for stock"}</span>${btn("Remove","unwatch","btn outline small",`data-index="${i}"`)}</div>`
 }).join("")}</section>`
}
function estimate(value){
 const {min,max}=delivery(value,state.zones);
 const at=days=>new Date(Date.now()+86400000*days).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",month:"short",day:"numeric"});
 return (D.isDemo()?"Sample · ":"")+"Delivery available · "+at(min)+(max===min?"":" – "+at(max));
}
function pinBox(required=false){
 let result=D.isDemo()?"Sample coverage · Try 600001":"";
 if(pin)try{result=estimate(pin)}catch(e){result=e.message}
 return `<div class="pin-box"><label for="delivery-pin">${required?"Delivery PIN code":"Check delivery"}</label>
 <div><input class="input" inputmode="numeric" autocomplete="postal-code" name="pin" id="delivery-pin" placeholder="6-digit PIN code" value="${esc(pin)}" maxlength="6" pattern="[1-9][0-9]{5}" ${required?"required":""}>${btn("Check","pin","btn outline")}</div>
 <p role="status">${esc(result)}</p></div>`;
}
function checkPin(input){
 const result=input.closest(".pin-box").querySelector("p");
 try{result.textContent=estimate(input.value);pin=input.value;put(shopKey("pin"),pin);return true}
 catch(e){result.textContent=e.message;return false}
}
function gallery(p,choice){
 const photos=[{...p,label:"Front"},...angles.filter(key=>p.photos?.[key]).map(key=>({image:p.photos[key],name:p.name+" · "+key,label:key}))];
 const active=photos[choice.photo]||photos[0];
 return `<div class="gallery"><button type="button" class="magnifier" data-action="zoom" aria-label="Zoom ${active.label} photo" aria-pressed="false">${photo(active,"detail-photo")}<span>＋ Zoom</span></button>
 ${photos.length>1?`<div class="thumbnails">${photos.map((item,i)=>btn(photo(item)+item.label,"view-photo","thumbnail",`data-index="${i}" aria-pressed="${item===active}"`)).join("")}</div>`:""}</div>`;
}
function colours(p){
 const options=products().filter(item=>(p.styleId||p.id)===(item.styleId||item.id));
 return `<div class="colour-options"><strong>Colour</strong> · ${esc(p.color)}
 ${options.length>1?`<div>${options.map(item=>btn(photo(item)+esc(item.color),"colour","colour-choice",`data-id="${esc(item.id)}" aria-pressed="${item.id===p.id}"`)).join("")}</div>`:""}</div>`;
}
const reviews=p=>Object.values(state.reviews?.[p.id]||{}).sort((a,b)=>b.createdAt-a.createdAt);
function rating(p){
 const list=reviews(p);
 return list.length?`★ ${(list.reduce((n,r)=>n+r.rating,0)/list.length).toFixed(1)} (${list.length})`:"";
}
function reviewPanel(p){
 const list=reviews(p),canReview=ownOrders().some(o=>o.status==="Delivered"&&o.items.some(i=>i.productId===p.id));
 return `<section class="reviews"><div class="spread"><h3>Customer reviews</h3><strong>${rating(p)}</strong></div>
 ${list.length?"":"<p>No reviews for this colour yet.</p>"}
 ${D.isDemo()||canReview?`<details><summary>Write a review</summary>
 <form id="review" data-id="${esc(p.id)}">
 <label>Rating<select name="rating" class="input" required><option value="">Choose stars</option>${[5,4,3,2,1].map(n=>`<option value="${n}">${"★".repeat(n)} · ${n} of 5</option>`).join("")}</select></label>
 <label>Public name<input name="name" class="input" required maxlength="48" placeholder="First name"></label>
 <label class="full">Your review<textarea class="input" name="comment" required maxlength="600" placeholder="How did it fit?"></textarea></label>
 <label class="full">Photo (optional)<input type="file" accept="image/jpeg,image/png,image/webp" name="photo" class="input"></label>
 <small class="full">${D.isDemo()?"Sample review saved in this browser.":"Your name, review and photo will be public."}</small>
 <button class="btn" type="submit">Post review</button>
 </form></details>`:"<p>Review this colour after delivery.</p>"}
 ${list.map(r=>`<article><strong>${esc(r.name)}</strong> <span>${"★".repeat(r.rating)}</span> <small>${date(r.createdAt)}</small><p>${esc(r.comment)}</p>${r.image?`<button class="review-photo" type="button" aria-label="Enlarge review photo" data-action="review-zoom">${photo({image:r.image,name:"Customer photo"})}</button>`:""}</article>`).join("")}</section>`
}
async function reviewPhoto(file){
 if(!file?.size)return "";
 if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>8388608)throw Error("Choose a JPG, PNG or WebP photo up to 8 MB.");
 const img=new Image(),url=URL.createObjectURL(file);
 try{img.src=url;await img.decode()}catch{throw Error("Choose another photo.")}finally{URL.revokeObjectURL(url)}
 const canvas=document.createElement("canvas");
 for(const limit of [960,720,480]){
  const scale=Math.min(1,limit/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
  const result=canvas.toDataURL("image/jpeg",.8);
  if(result.length<250000)return result;
 }
 throw Error("Please try a smaller file.");
}
const pageId=()=>nav().startsWith("product/")?nav().slice(8):"";
let pageSelection=null;
const currentId=()=>overlay?.id||pageId();
const initialSelection=(p,size)=>({id:p.id,size:p.sizes.includes(size)?size:p.sizes.length===1?p.sizes[0]:null,qty:1,photo:0});
const recentKey=()=>shopKey("recent-"+(state.catalogPreview?"sample-":"")+(user?.uid||"guest"));
function remember(p){
 if(!previewMode&&role!=="admin")recentViews(recentKey(),p.id);
}
function personalSections(){
 if(previewMode||role==="admin")return "";
 const recent=recentViews(recentKey());
 const {picks,history}=collections(products(),{recent,bag:cart,wishes:wishlist,orders:user?ownOrders():[]});
 const section=(title,items,action="")=>items.length?
  '<section class="section personal"><div class="section-heading"><h2>'+title+'</h2>'+action+'</div>'+grid(items)+'</section>':"";
 return section("Picked for you",picks)+section("Recently viewed",history,btn("Clear history","clear-history","text-link"));
}
function productPage(){
 const p=products().find(x=>x.id===pageId());
 if(!p)return '<main id="main" class="section empty"><h1>Product unavailable</h1>'+btn("Shop collection","clear-filters","btn")+'</main>';
 remember(p);
 if(pageSelection?.id!==p.id||pageSelection.size&&!p.sizes.includes(pageSelection.size))pageSelection=initialSelection(p);
 if(!overlay?.quick)selection=pageSelection;
 document.title=p.name+" · "+p.color+" | "+content().brandName;
 const picks=outfit(p,products());
 return `<main id="main" class="section product-page">
 <nav class="product-crumbs" aria-label="Breadcrumb"><a href="#shop">Shop</a><span>/</span>${btn(esc(p.category),"category","",`data-cat="${esc(p.category)}"`)}<span>/</span>${esc(p.name)}</nav>
 ${productBody(p,false,pageSelection)}
 ${picks.length?`<section class="outfit"><div class="eyebrow">Style it with</div><div class="spread"><h2>Complete the Look</h2>${compared.length?btn("Compare ("+compared.length+")","compare","text-link"):""}</div>${grid(picks)}</section>`:""}
 </main>`;
}
function productBody(p,quick=true,choice=selection){
 const {size,qty}=choice,stock=p.stock[size]||0,sold=size&&!stock;
 const watching=watches.some(w=>w.id===p.id&&w.size===size),done=saved(p.id,size||"");
 return `<div class="product-scroll"><div class="product-detail">${gallery(p,choice)}
 <div class="buyer"><div class="eyebrow">${esc(p.category)} · ${esc(p.fit||"Regular")}</div>${quick?`<h2>${esc(p.name)}</h2>`:`<h1>${esc(p.name)}</h1>`}
 <div class="spread"><div class="detail-price">${priceLabel(p)}</div>${quick?rating(p):btn(rating(p)||"Reviews","go-reviews","text-link")}</div>
 ${quick?"":`<p class="detail-desc">${esc(p.description)}</p>`}
 ${colours(p)}
 ${dropBadge(p,true)}
 <div class="spread size-help"><strong>Select size</strong>${D.guideFor(p)?'<div>'+btn("Find my size","finder","size-link")+btn("Size guide","guide","size-link")+'</div>':""}</div>
 <div class="sizes">${p.sizes.map(s=>btn(esc(s),"size",(size===s?"selected ":"")+(p.stock[s]?"":"sold"),`aria-pressed="${s===size}" data-size="${esc(s)}" ${p.stock[s]?"":'title="Sold out · Select for alerts"'}`)).join("")}</div>
 <div class="spread availability">
 <div class="quantity">${btn("−","detail-down","",'aria-label="Decrease quantity" '+(qty<=1?"disabled":""))}<span>${qty}</span>${btn("+","detail-up","",'aria-label="Increase quantity" '+(qty>=stock?"disabled":""))}</div>
 <span>${sold?"Sold out":size?stock+" available":"Choose your size"}</span></div>
 <div class="buy-slot"></div><div class="buy-buttons">${upcoming(p)?btn("Coming soon","add","btn",'disabled data-unlock="'+p.releaseAt+'"'):sold?btn(watching?"Stop stock alert":"Notify me when available","watch","btn"):btn("Add to bag","add","btn")+btn("Buy Now","buy-now","btn accent")}
 <button type="button" data-action="heart" class="wish-detail icon-btn ${done?"saved":""}" data-id="${esc(p.id)}" data-size="${esc(size||"")}" aria-label="${done?"Remove from wishlist":"Save to wishlist"}" aria-pressed="${done}">${icon("heart")}</button></div>
 ${sold?"<small>Alerts appear in your wishlist when you visit on this browser.</small>":""}
 ${quick?btn("View full details","full-details","text-link more-details"):pinBox()+carePanel(p)+`<div class="product-utilities">${compareButton(p,compared.includes(p.id))}${compared.length?btn("View comparison ("+compared.length+")","compare","text-link"):""}${shareProduct(p)}</div>`}</div></div>${quick?"":reviewPanel(p)}</div>`
}
function updateProduct(){
 const active=overlay?.type==="product"?"#overlay":".product-page";
 const y=$(active+" .product-scroll")?.scrollTop||0;
 const source=document.activeElement, action=source?.dataset?.action;
 if(overlay)renderOverlay();
 else{
  const node=$(".product-page .product-scroll"),p=findProduct(pageId());
  if(!p||!node)return;
  const open=$(".care-panel")?.open;
  const template=document.createElement("template");
  template.innerHTML=productBody(p,false,pageSelection);
  node.querySelector(".product-detail").replaceWith(template.content.querySelector(".product-detail"));
  if(open&&$(".care-panel"))$(".care-panel").open=true;
 }
 const scroller=$(active+" .product-scroll");
 if(scroller)scroller.scrollTop=y;
 if(action){
  const replacement=Array.from(document.querySelectorAll(active+" [data-action]")).find(n=>n.dataset.action===action&&n.dataset.size===source.dataset.size&&n.dataset.index===source.dataset.index);
  replacement?.focus({preventScroll:true});
 }
}
function openProduct(id,size,quick=false){
 const p=products().find(x=>x.id===id);
 if(!p)return;
 if(nav()==="shop"&&!size&&facets.size?.length===1)size=facets.size[0];
 selection=initialSelection(p,size);
 if(quick){remember(p);showOverlay("product",{id,quick})}
 else{pageSelection=selection;navigate(productPath(p))}
}
document.addEventListener("pointermove",e=>{
 const el=e.target.closest(".magnifier.enlarged");
 if(!el)return;
 const r=el.getBoundingClientRect();
 el.style.setProperty("--focus",((e.clientX-r.left)/r.width*100)+"% "+((e.clientY-r.top)/r.height*100)+"%");
});
let cart=cleanList(get(shopKey("cart"),[]),"bag"),wishlist=readWishes(),filter="All",search="",sort="new",menu=false,overlay=null,selection=null,authMode="signin",isBusy=false,toastTimer;
const nav=()=>location.hash.slice(1)||"home";
let styleCounts=new Map();
function indexStyles(){
 styleCounts=new Map();
 for(const p of products()){
  const key=p.styleId||p.id;
  styleCounts.set(key,(styleCounts.get(key)||0)+1);
 }
}
const products=()=>Object.values(state.products||{}).filter(p=>p.status==="published");
const allOrders=()=>Object.values(state.orders||{}).sort((a,b)=>b.createdAt-a.createdAt);
const ownOrders=()=>allOrders().filter(o=>o.uid===user?.uid);
const findProduct=id=>state.products?.[id];
const cartCount=()=>cart.reduce((s,x)=>s+x.qty,0);
let compared=get(shopKey("compare"),[]),compareSizes={};
const compareItems=()=>compared.map(id=>products().find(p=>p.id===id)).filter(Boolean);
let coupon="",directCoupon="",shownTotal=null,direct=[];
try{
 const saved=JSON.parse(sessionStorage.getItem(shopKey("buy"))||"[]");
 if(Array.isArray(saved)&&saved.length===1&&typeof saved[0]?.id==="string"&&typeof saved[0].size==="string"&&Number.isInteger(saved[0].qty))direct=saved;
}catch{}
const checkingOut=()=>["checkout","buy"].includes(nav());
const orderItems=(buy=nav()==="buy")=>checkoutItems(buy,direct,cart);
function cartQuote(buy=nav()==="buy"){
 const items=orderItems(buy);
 try{return quote(state.products,items,state.commerce,buy?directCoupon:coupon)}
 catch(error){
  if(buy)directCoupon="";else coupon="";
  try{return {...quote(state.products,items,state.commerce),warning:error.message}}
  catch{return {total:0,warning:"An item is no longer available. Review your bag."}}
 }
}
function priceLabel(p){
 const price=sale(p,state.commerce);
 return price===p.price?money(price):`<s>${money(p.price)}</s> <strong class="sale-price">${money(price)}</strong>`;
}
function pricing(buy=nav()==="buy"){
 const q=cartQuote(buy),c=state.commerce||{},code=buy?directCoupon:coupon;
 const codes=Object.values(c.deals||{}).filter(x=>x.kind==="coupon"&&active(x));

 const prior=$(".delivery-track>div")?.style.getPropertyValue("--progress")||0;
 return `<div class="pricing" data-direct="${buy}" style="--from:${Number(prior)}">${comboStatus(c.combo,state.products,orderItems(buy),q)}${deliveryMeter(q,c)}
 ${codes.length?`<p>Available coupons</p><div class="code-list">${codes.map(x=>btn(esc(x.name)+" · "+x.percent+"% off"+(x.minimum?" from "+money(x.minimum):""),"apply-coupon","chip",`data-code="${esc(x.name)}"`)).join("")}</div>`:""}
 <div class="apply-line"><input type="text" class="input" aria-label="Coupon code" placeholder="Coupon code" maxlength="30" value="${esc(code)}" ${code?"readonly":""}>${btn(code?"Remove":"Apply",code?"remove-coupon":"apply-coupon","btn outline small")}</div>
 <p role="status">${esc(q.warning||"")}</p>
 ${breakdown(q)}

 <div class="spread"><strong>Total</strong><strong>${money(q.total)}</strong></div></div>`
}
function refreshPrice(){
 document.querySelectorAll(".pricing").forEach(el=>el.outerHTML=pricing(el.dataset.direct==="true"));
 const slot=$("#order-button");
 if(slot){
  orderButton?.dispose();orderButton=null;
  const copy=slot.cloneNode(false);
  copy.innerHTML='<button type="submit" class="btn">Place order · '+money(cartQuote().total)+'</button>';
  slot.replaceWith(copy);setupCheckout();
 }
}
document.addEventListener("keydown",e=>{
 if(e.key==="Enter"&&e.target.closest(".apply-line")){
  e.preventDefault();e.target.closest(".apply-line").querySelector("button").click();
 }
});

function toast(msg){$("#toast").innerHTML='<div class="toast">'+esc(msg)+'</div>';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").innerHTML="",3800)}
function navigate(path){
 menu=false;overlay=null;
 $("#overlay").innerHTML="";
 if(nav()===path){
  window.scrollTo({top:0,behavior:"instant"});
  render();
 }else location.hash=path;
}
let originButton;
function showOverlay(type,extra={}){
 if(!overlay)originButton=document.activeElement;
 overlay={type,...extra};renderOverlay();
 $("#overlay .overlay-back")?.classList.add("enter");
 $("#overlay .close")?.focus({preventScroll:true});
}
const mobileView=window.matchMedia?.("(max-width:700px)");
function placeBuyButtons(){
 const buttons=$("#overlay .buy-buttons");
 if(!buttons)return;
 if(mobileView?.matches)$(".product-dialog").append(buttons);
 else $("#overlay .buy-slot").after(buttons);
}
mobileView?.addEventListener("change",()=>{
 if(nav()==="account"&&user&&!overlay)render();
 else placeBuyButtons();
});
document.addEventListener("load",e=>{
 if(e.target.matches?.(".card-photo"))e.target.classList.add("loaded");
},true);
document.addEventListener("error",e=>{
 if(!e.target.matches?.(".card-photo"))return;
 if(e.target.dataset.original){
  e.target.removeAttribute("srcset");
  e.target.src=e.target.dataset.original;
  delete e.target.dataset.original;
 }else if(e.target.classList.contains("alt-view"))e.target.remove();
 else e.target.classList.add("loaded","failed");
},true);
let unmountGuide;
function releaseGuide(){unmountGuide?.();unmountGuide=null}
document.addEventListener("pointerover",e=>{
 if(e.pointerType!=="mouse")return;
 const alt=e.target.closest?.(".product-media")?.querySelector(".alt-view[data-src]");
 if(!alt)return;
 if(alt.dataset.srcset)alt.srcset=alt.dataset.srcset;
 alt.src=alt.dataset.src;
 delete alt.dataset.src;
});
function closeOverlay(){releaseGuide();overlay=null;selection=pageId()?pageSelection:null;$("#overlay").innerHTML="";document.body.style.overflow="";$("#app").inert=false;(originButton?.isConnected?originButton:document.querySelector('[data-action="cart"]'))?.focus({preventScroll:true});originButton=null}
const navLinks=(footer=false)=>content().navItems.filter(x=>x.visible).map(x=>btn(esc(x.label),"category","",`data-cat="${esc(x.category)}"`)).join("");
function header(){const c=content();return (c.announcementVisible&&c.announcement?`<div class="announcement">${esc(c.announcement)}</div>`:"")+`<header class="header">${logo()}<nav class="main-nav" aria-label="Main navigation">${navLinks()}</nav><div class="header-actions">${iconBtn("search","Search products","search")}<div class="saved-nav">${iconBtn("heart","Wishlist","wishlist")}${watches.some(inStock)?'<span aria-label="Back in stock" class="stock-dot"></span>':""}</div>${iconBtn("user","My account","account")}<button class="icon-btn" aria-label="Shopping bag, ${cartCount()} items" data-action="cart">${icon("bag")}<span class="count">${cartCount()}</span></button>${iconBtn("menu","Open navigation","menu",`aria-controls="mobile-navigation" aria-expanded="${menu}"`)}</div></header>`+(menu?`<nav id="mobile-navigation" class="mobile-nav" aria-label="Mobile menu">${navLinks()}${btn("My account","account","")}${c.footerAdminLink?'<a class="nav-admin" href="admin.html">Admin workspace</a>':""}</nav>`:"")}
function footer(){const c=content();return `<footer class="footer"><div class="footer-inner"><div>${logo()}<p>${esc(c.tagline)}</p>${c.contactEmail?`<a href="mailto:${esc(c.contactEmail)}">${esc(c.contactEmail)}</a>`:""}${c.contactPhone?`<a href="tel:${esc(c.contactPhone)}">${esc(c.contactPhone)}</a>`:""}</div><div><h3>${esc(c.footerShop)}</h3>${navLinks(true)}</div><div><h3>${esc(c.footerAccount)}</h3>${btn("My account","account","")}${btn("Order history","orders","")}${btn("Wishlist","wishlist","")}</div><div><h3>${esc(c.footerInfo)}</h3>${btn("Store information","info","")}${btn("Shipping","policy","",'data-id="shipping"')}${btn("Returns","policy","",'data-id="return"')}${btn("Privacy","policy","",'data-id="privacy"')}${c.instagram?`<a href="${esc(c.instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a>`:""}${c.footerAdminLink?'<a href="admin.html" class="admin-footer-link">Admin workspace</a>':""}</div></div><div class="footer-bottom"><p>© ${new Date().getFullYear()} ${esc(c.brandName)}</p><span class="demo-note">${D.isDemo()?"Preview mode · illustrative products and prices":""}</span></div></footer>`}
function card(p,size=""){
 const loved=saved(p.id,size);
 const selectedSizes=nav()==="shop"&&facets.size?.length?facets.size:p.sizes;
 const soldOut=!upcoming(p)&&!selectedSizes.some(s=>p.stock?.[s]>0);
 const tag=soldOut?"Sold out":p.tag;
 const attrs=`data-id="${esc(p.id)}" data-size="${esc(size)}"`;
 const count=styleCounts.get(p.styleId||p.id)||1;
 return `<article class="product-card"><div class="product-media">
 <button class="product-open" aria-label="View ${esc(p.name)}" data-action="product" ${attrs}>${cardImages(p)}</button>
 <button class="quick-view" type="button" data-action="quick" ${attrs} aria-haspopup="dialog" aria-label="Quick view ${esc(p.name)}">${icon("eye")}<span>Quick view</span></button>
 ${tag?`<span class="product-tag${soldOut?" unavailable":""}">${esc(tag)}</span>`:""}
 <button class="heart icon-btn ${loved?"saved":""}" aria-label="${loved?"Remove from wishlist":"Add to wishlist"}" aria-pressed="${loved}" data-action="heart" ${attrs}>${icon("heart")}</button></div>
 <div class="product-info"><div>${btn(esc(p.name),"product","",attrs)}
 <p>${esc(p.color)}${size?" · Size "+esc(size):count>1?" · "+count+" colours":""}</p>
 <small>${rating(p)}</small></div><span class="price">${priceLabel(p)}</span></div>${dropBadge(p)}${nav()==="combo"?comboPicker(p,cart):compareButton(p,compared.includes(p.id))}</article>`
}
const grid=arr=>arr.length?'<div class="grid">'+arr.map(p=>card(p)).join("")+'</div>':'<div class="empty"><h3>No products found</h3><p>Try another category or search.</p>'+btn("See all products","clear-filters","btn",'data-cat="All"')+'</div>';
function drops(){
 const scheduled=products().filter(p=>p.releaseAt).sort((a,b)=>Number(upcoming(b))-Number(upcoming(a))||(upcoming(a)?a.releaseAt-b.releaseAt:b.releaseAt-a.releaseAt));
 if(!scheduled.length)return "";
 return `<section class="section drop-collection"><div class="section-heading"><h2>Limited edition drops</h2></div>${grid(scheduled)}</section>`;
}
function comboPage(){
 const rule=state.commerce?.combo,q=cartQuote();
 if(!rule?.enabled)return '<main id="main" class="section"><h1>Combos are paused</h1>'+btn("Shop all","category","btn")+'</main>';
 return `<main id="main" class="section combo-page"><div class="section-heading"><div><h2>Build your own combo</h2><p>Pick ${rule.minimum} different styles for ${rule.percent}% off. Items already in your bag count too. Different colours of the same style count once.</p></div></div>
 <div class="combo-summary">${comboStatus(rule,state.products,cart,q)}${btn("View bag · "+money(q.total),"cart","btn small")}</div>
 ${grid(products())}</main>`;
}
let fitSelection={};
let teeObserver,customTee;
function reviewTee(design){
 if(previewMode)return toast("Preview only.");
 customTee={...design,id:"TEE-"+crypto.randomUUID()};
 navigate("tee-checkout");
}
function customCheckout(){
 if(!customTee)return '<main id="main" class="section"><a class="btn" href="#tee-lab">Design a T-shirt</a></main>';
 if(!user)return authForm();
 if(role==="admin")return account();
 return teeCheckout(customTee,user,D.isDemo());
}
function setupTeeLab(){
 teeObserver?.disconnect();
 const host=$("#tee-lab");
 if(!host)return;
 async function load(){
  try{
   const {mountTeeLab}=await import("./tee-lab.js");
   const options=teeOptions(state.teeOptions,D.isDemo());
   if(host.isConnected)mountTeeLab(host,ready?options:{...options,pending:true,enabled:false},reviewTee);
  }catch{
   host.innerHTML='<button class="btn" type="button">Retry Tee Lab</button>';
   host.querySelector("button").onclick=load;
  }
 }
 if(!window.IntersectionObserver)return load();
 teeObserver=new IntersectionObserver(([entry],observer)=>{
  if(entry.isIntersecting){observer.disconnect();load()}
 },{rootMargin:"400px"});
 teeObserver.observe(host);
}
function home(){const c=content();const cats=c.categoryCards.filter(x=>x.visible);const blocks={
fits:fitSection(c.fitGallery,products(),fitSelection),
ticker:announcementStrip(c.ticker),
categories:cats.length?`<section id="categories"><div id="category-flow"><div class="cf-loading">${cats.map(x=>btn(esc(x.label),"category","btn accent",`data-cat="${esc(x.category)}"`)).join("")}</div></div></section>`:"",
featured:railGarments(products(),state.commerce,c.featuredLimit).length?`<section id="new-collection" class="section" style="padding-top:24px"><div class="section-heading"><div><div class="eyebrow">${esc(c.featuredEyebrow)}</div><h2>${esc(c.featuredTitle)}</h2></div>${btn(esc(c.featuredButton),"category","text-link",'data-cat="All"')}</div><div class="zoo-rail" id="collection-rail"><div class="rail-placeholder" aria-label="Loading collection"></div></div></section>`:"",
promo:`${lookbookProducts(products(),state.commerce?.lookbook).length?'<section id="lookbook" class="zoo-lookbook" aria-label="ZOO Clothing lookbook"></section>':""}<section class="promo"><div class="promo-copy"><div class="eyebrow">${esc(c.promoEyebrow)}</div><h2>${esc(c.promoTitle).replaceAll("\n","<br>")}</h2><p>${esc(c.promoText)}</p>${btn(esc(c.promoButton),"category","btn accent",`data-cat="${esc(c.promoTarget)}"`)}</div>${photo({image:c.promoImage,name:"Collection editorial"})}</section>`};
const lab='<section id="tee-lab" aria-label="Tee Lab – custom T-shirts"><div class="tee-placeholder">Tee Lab</div></section>';
if(c.enabled.promo!==false)blocks.promo=lab+blocks.promo;
else if(c.enabled.featured!==false)blocks.featured+=lab;
else blocks.lab=lab;
return `<main id="main"><section class="hero">${heroImg(c)}<div class="hero-copy"><div class="eyebrow">${esc(c.heroEyebrow)}${D.isDemo()||state.catalogPreview?" · SAMPLE":""}</div><h1>${esc(c.heroTitle).split("|").map((v,i)=>i?"<em>"+v+"</em>":v).join("<br>")}</h1><p>${esc(c.heroSub)}</p>${btn(esc(c.heroButton),"category","btn accent",`data-cat="${esc(c.heroTarget)}"`)}</div></section>${c.sections.filter(s=>c.enabled[s]!==false).map(s=>blocks[s]||"").join("")}${blocks.lab||""}${state.commerce?.combo?.enabled?`<section class="section home-fits">${comboBanner(state.commerce.combo)}</section>`:""}${drops()}${personalSections()}</main>`}
const scopedProducts=()=>products().filter(p=>filter==="All"||p.category===filter);
const collection=(selection=facets)=>matchingProducts(scopedProducts(),selection,search,sort,state.commerce);
function shop(){
 const list=collection(),c=content();
 const title=filter==="All"?c.shopTitle:(c.navItems.find(x=>x.category===filter)?.label||filter);
 return `<main id="main" class="browse"><section class="section">
 <div class="browse-heading"><div><h1>${esc(title)}</h1><p>${esc(c.shopText)}</p></div>
 <span id="result-count" role="status" aria-live="polite">${countLabel(list.length)}</span></div>
 ${comboBanner(state.commerce?.combo)}
 ${toolbar(["All",...D.CATEGORIES],filter,c.navItems,search,sort,facets)}
 ${filter==="T-shirts"?'<a class="btn accent tee-shortcut" href="#tee-lab">Customise a T-shirt in Tee Lab ↗</a>':""}
 <div id="collection-grid">${grid(list)}</div></section></main>`;
}
function wishlistPage(){
 const entries=wishlist.filter(w=>findProduct(w.id));
 return `<main id="main"><div class="shop-title"><h1>${esc(content().wishlistTitle)}</h1><p>${esc(content().wishlistText)}</p></div>
 <section class="section">${watchList()}${entries.length?`<div class="grid">${entries.map(w=>card(findProduct(w.id),w.size)).join("")}</div>`:'<div class="empty"><h3>Your wishlist is empty</h3>'+btn("Shop collection","category","btn",'data-cat="All"')+'</div>'}</section></main>`
}
let editingAddress=null,book={},bookPending=false,resetEmail="";
async function loadBook(u,r){
 book={};editingAddress=null;bookPending=false;
 if(!u||r==="admin"||previewMode||(!D.isDemo()&&!D.canSync()))return;
 bookPending=true;
 try{
  const entries=await D.addresses();
  if(user===u)book=entries;
 }catch{if(user===u)toast("Couldn’t load saved addresses. You can still type a delivery address.")}
 finally{if(user===u){bookPending=false;if(checkingOut()||nav()==="addresses")render()}}
}
function fillAddress(id){
 const form=$("#checkout-form");
 if(!form)return;
 const a=book[id];
 for(const k of ["name","phone","address","pin"])form.elements[k].value=a?.[k]|| (k==="name"?user.displayName||"":"");
 const output=form.querySelector(".pin-box p");
 output.textContent="";
 if(a)checkPin(form.elements.pin);
 form.querySelector(".save-delivery").hidden=!!a;
}
function authForm(){
 if(authMode==="reset")return resetForm(D.isDemo(),resetEmail);
 const register=authMode==="register";
 return `<main id="main" class="section"><form id="auth-form" class="form-card">
 <h1>${register?"Create account":"Welcome back"}</h1><p>${register?"Save your favourite pieces and keep track of orders.":"Sign in to place orders and see your order history."}</p>
 ${D.isDemo()?`<div class="notice">Demo mode. Use example details.</div>
 ${register?field("Name","name","","text",true):""}${field("Email","email","","email",true)}<button class="btn primary-login" type="submit">${register?"Create account":"Sign in"}</button>`:loginFields(register)}
 <div class="account-links">${!register?btn("Forgot password?","forgot","text-link"):""}
 ${btn(register?"Already have an account? Sign in":"New here? Create an account","toggle-auth","text-link")}</div>
 </form></main>`;
}
function account(ordersOnly=false){if(!user)return authForm();const arr=ownOrders();const profile='<main id="main" class="section"><div class="section-heading"><div><h2>Hello, '+esc(user.displayName||user.email)+'</h2><p>'+esc(user.email)+'</p></div>'+'<div class="book-actions">'+(role==="admin"?"":btn("Address book","addresses","btn"))+btn("Sign out","signout","btn outline")+'</div></div>';
 const start='<main id="main" class="section">';
 if(!ordersOnly&&mobileView?.matches)return profile+'<div class="profile-links">'+btn("My orders","orders","btn")+btn("Wishlist","wishlist","btn outline")+'</div></main>';
 return (ordersOnly?start:profile)+'<div class="section-heading"><h2 style="font-size:1.6rem">Your orders</h2>'+btn("Continue shopping","category","text-link",'data-cat="All"')+'</div>'+(arr.length?arr.map(orderCard).join(""):'<div class="empty"><h3>No orders yet</h3><p>Your order history and status will appear here.</p>'+btn("Start shopping","category","btn",'data-cat="All"')+'</div>')+'</main>'}
let expandedOrder=null;
function orderCard(o){
 return shopperOrder(o,expandedOrder?.id===o.id?expandedOrder.view:"",state.products);
}
let orderButton=null, placingOrder=false;
function setupCheckout(){
 const slot=$("#order-button");
 if(!slot)return;
 const form=$("#checkout-form"),preferred=$("#delivery-choice")?.value;
 if(!form.dataset.loaded){
  form.dataset.loaded="true";
  if(preferred)fillAddress(preferred);
 }
 shownTotal=cartQuote().total;
 import("./size-guide.js").then(({mountOrderButton})=>{
  if(slot.isConnected&&!placingOrder)orderButton=mountOrderButton(slot,"Place order · "+money(cartQuote().total));
 }).catch(()=>{/* The native submit button remains usable if the bundle is unavailable. */});
}
function clearPurchasedItems(uid,buy,items){
 if(buy){
  direct=[];directCoupon="";
  try{sessionStorage.removeItem(shopKey("buy"))}catch{}
 }else{
  const updatedBag=bagAfterOrder(false,items,cart);
  if(updatedBag!==cart){
   coupon="";
   if(syncOwner===uid)D.clearOrderedBag(uid,items).catch(shoppingProblem);
   else{cart=updatedBag;saveCart()}
  }
 }
}
// A lost acknowledgement can arrive via the private order feed, even
// after reload and even when the purchase exhausted the last unit.
function recoverCheckout(){
 if(placingOrder||!user||!checkingOut()||!orderItems().length)return;
 const buy=nav()==="buy",items=orderItems(),uid=user.uid;
 const attempt=checkoutAttempt(uid,buy,items,false);
 if(!attempt)return;
 const confirmed=ownOrders().find(o=>o.requestId===attempt.id);
 if(!confirmed)return;
 attempt.complete();
 clearPurchasedItems(uid,buy,items);
 expandedOrder={id:confirmed.id,view:"confirmation"};
 navigate("orders");
 toast("Order "+confirmed.id+" was already placed.");
}
async function submitOrder(form,f){
 if(placingOrder)return;
 if(state.catalogPreview)throw Error("Sample products cannot be ordered.");
 const amounts=cartQuote();
 if(amounts.warning||shownTotal!==amounts.total){refreshPrice();throw Error("The price changed. Review the updated total before placing the order.");}
 if(!checkPin(form.elements.pin)){form.elements.pin.focus();return}
 if(!f.has("consent")||!String(f.get("address")).trim())throw Error("Enter a delivery address and confirm the order.");
 const buy=nav()==="buy";
 if(!orderItems().length)throw Error("No items to order.");
 if(!user)throw Error("Sign in again to place your order.");
 const items=structuredClone(orderItems()),button=orderButton;
 const uid=user.uid,attempt=checkoutAttempt(uid,buy,items);
 placingOrder=true;
 form.setAttribute("aria-busy","true");
 const controls=Array.from(form.querySelectorAll("input,textarea,select")).filter(el=>!el.disabled);
 controls.forEach(el=>el.disabled=true);
 button?.pending();
 let order;
 try{
  order=await D.placeOrder({coupon:buy?directCoupon:coupon,expectedTotal:amounts.total,name:f.get("name"),email:f.get("email"),phone:f.get("phone"),address:String(f.get("address")).trim()+", "+f.get("pin"),pin:f.get("pin")},items,attempt.id);
  attempt.complete();
 }catch(error){
  button?.reset();
  throw error;
 }finally{
  if(!order){placingOrder=false;controls.forEach(el=>el.disabled=false);form.removeAttribute("aria-busy")}
 }
 try{
  if(user?.uid!==uid)return;
  clearPurchasedItems(uid,buy,items);
  if(button&&form.isConnected)await button.confirmed();
 }finally{
  placingOrder=false;
  if(user?.uid===uid){
   if(nav()===(buy?"buy":"checkout")){expandedOrder={id:order.id,view:"confirmation"};navigate("orders")}
   toast("Order "+order.id+" placed.");
  }
 }
}
function checkout(){
 const buy=nav()==="buy",items=orderItems(),first=items[0];
 if(!items.length||buy&&!products().some(p=>p.id===first.id))return `<main id="main" class="section empty"><h2>${buy?"This checkout is no longer active":"Your bag is empty"}</h2>${btn("Shop collection","clear-filters","btn")}</main>`;
 if(buy&&!directPurchase(findProduct(first.id),first.size,first.qty).length)return `<main id="main" class="section empty"><h2>This selection is no longer available</h2>${btn("Choose another size","product","btn",`data-id="${esc(first.id)}"`)}</main>`;
 if(!user)return authForm();
 if(role==="admin")return account();
 if(state.catalogPreview)return '<main id="main" class="section empty"><h2>Sample collection</h2><p>These pieces are for browsing only.</p>'+btn("Back to shop","clear-filters","btn")+'</main>';
 if(bookPending)return '<main class="section" id="main"><p role="status">Loading delivery details…</p></main>';
 const back=buy?btn("Back to product","product","text-link",`data-id="${esc(first.id)}" data-size="${esc(first.size)}"`):btn("Back to bag","cart","text-link");
 return `<main id="main" class="section"><div class="section-heading"><div><h2>Checkout</h2>
 ${buy?"<p>Buy Now · Only this selection will be ordered. Your bag stays as it is.</p>":""}</div>${back}</div>
 <div class="checkout-grid"><form id="checkout-form" class="panel"><h3>Delivery information</h3>
 ${D.isDemo()?'<div class="notice">Demo order only. Use sample details. Nothing will be shipped or charged.</div>':""}
 ${savedAddresses(book)}
 ${field("Full name","name",user.displayName||"","text",true,'autocomplete="name" maxlength="100"')}
 ${field("Email","email",user.email||"","email",true,"readonly")}
 ${field("Phone","phone","","tel",true,'autocomplete="tel" maxlength="20" pattern="[0-9+ \\(\\)\\-]{7,20}"')}
 ${textarea("Delivery address","address").replace("<textarea ",'<textarea required maxlength="400" autocomplete="street-address" ')}
 ${pinBox(true)}
 <details class="save-delivery"><summary>Save to address book</summary>
 ${field("Address label","label","","text",false,'placeholder="Home or work" maxlength="40"')}
 ${btn("Save address","checkout-save","btn outline small")}</details>
 <h3>Payment</h3><p style="margin-bottom:16px">${esc(content().checkoutText)}</p>
 <label style="display:block;margin-bottom:18px"><input type="checkbox" required name="consent"> I confirm the order and agree to share my delivery information for fulfilment.</label>
 <div id="order-button"><button class="btn" type="submit" style="width:100%">Place order · ${money(cartQuote().total)}</button></div></form>
 <aside class="panel"><h3>Order summary</h3>${items.map(c=>{
  const p=findProduct(c.id);
  return p?`<div class="cart-line">${photo(p)}<div><strong>${esc(p.name)}</strong><p>${esc(p.color)} · Size ${esc(c.size)} · Qty ${c.qty}</p>
  ${D.guideFor(p)?btn("Size guide","checkout-guide","size-link",`data-id="${esc(p.id)}"`):""}</div><strong>${money(sale(p,state.commerce)*c.qty)}</strong></div>`:""
 }).join("")}${pricing()}<p style="color:var(--muted);font-size:.8rem;margin-top:10px">${esc(content().checkoutNote)}</p></aside></div></main>`;
}
function invoice(o){return '<div id="print-invoice"><div class="spread"><img src="'+esc(safe(content().logo))+'" alt="'+esc(content().brandName)+'" style="width:115px"><div style="text-align:right"><h2 style="padding:0;margin:0">ORDER BILL</h2><p>'+esc(o.id)+'<br>'+date(o.createdAt)+'</p></div></div><hr><p><strong>Bill to:</strong><br>'+esc(o.customer.name)+'<br>'+esc(o.customer.email)+'<br>'+esc(o.customer.address)+'</p><div style="margin:20px 0">'+o.items.map(i=>'<div class="spread" style="border-bottom:1px solid var(--line);padding:10px 0"><div><strong>'+esc(i.name)+(i.color?" · "+esc(i.color):"")+'</strong><p>Size '+esc(i.size)+' · '+i.qty+' × '+money(i.price)+'</p></div><strong>'+money(i.price*i.qty)+'</strong></div>').join("")+'</div>'+breakdown(o)+'<div class="spread"><h3>Total</h3><h3>'+money(o.total)+'</h3></div><p>Payment: '+esc(o.payment)+'</p><p style="font-size:.8rem;color:var(--muted);margin-top:18px">'+(D.isDemo()?"SAMPLE — not a valid tax invoice.":"Order bill. Tax registration and billing terms must be configured before official tax invoice issuance.")+'</p></div><div class="toolbar" style="margin-top:20px">'+btn("Print / Save PDF","print","btn")+'</div>'}
function renderOverlay(){labelScrollRegions($("#app"));const bagScroll=$(".drawer")?.scrollTop||0;releaseGuide();const container=$("#overlay");$("#app").inert=!!overlay;if(!overlay){container.innerHTML="";document.body.style.overflow="";return}let body="",drawer=false;
if(overlay.type==="cart"&&!ready){
 drawer=true;
 body='<h2>Your bag</h2><p role="status">Checking prices and availability…</p>';
}else if(overlay.type==="cart"){drawer=true;body='<h2>Your bag ('+cartCount()+')</h2>'+(cart.length?cart.map((c,i)=>{const p=findProduct(c.id);return p?'<div class="cart-line">'+photo(p)+'<div><strong>'+esc(p.name)+'</strong><p>'+esc(p.color)+' · '+esc(c.size)+'</p><div class="quantity" style="margin-top:7px">'+btn("−","qty-down","",'aria-label="Decrease quantity" data-index="'+i+'"')+'<span>'+c.qty+'</span>'+btn("+","qty-up","",'aria-label="Increase quantity" data-index="'+i+'"')+'</div></div><div><strong>'+money(p.price*c.qty)+'</strong>'+btn("Remove","remove-cart","text-link",'data-index="'+i+'"')+'</div></div>':'<div class="notice">A product is no longer available. '+btn("Remove","remove-cart","text-link",'data-index="'+i+'"')+'</div>'}).join("")+'<div class="cart-total">'+pricing(false)+(state.commerce?.combo?.enabled?btn("Build my combo","combo","text-link"):"")+'<p style="font-size:.83rem;color:var(--muted)">No online payment is collected.</p>'+btn("Proceed to checkout","checkout","btn")+'</div>':'<div class="empty"><h3>Your bag is empty</h3>'+btn("Explore collection","category","btn",'data-cat="All"')+'</div>')}
if(overlay.type==="product"){const p=findProduct(overlay.id);if(!p){closeOverlay();return}body=productBody(p)}
if(overlay.type==="finder"){
 const p=findProduct(overlay.id),guide=D.guideFor(p);
 if(!guide){closeOverlay();return}
 body=finder(p,guide);
}
if(overlay.type==="guide"){
 const p=findProduct(overlay.id);
 if(!D.guideFor(p)){closeOverlay();return}
 body='<div class="fit-bar">'+btn(overlay.checkout?"← Back to checkout":"← Back to product","back-product","size-link")+'<strong>'+esc(p.name)+'</strong></div><div id="size-chart" aria-live="polite">Loading measurements…</div>';
}
if(overlay.type==="invoice"){const o=state.orders[overlay.id];body=o&&(role==="admin"||o.uid===user?.uid)?invoice(o):"<p>Invoice unavailable.</p>"}
if(overlay.type==="info"){const c=content();body=`<h2>${esc(c.brandName)}</h2><p class="policy-body">${esc(c.aboutText)}</p>${c.contactEmail?`<p><a href="mailto:${esc(c.contactEmail)}">${esc(c.contactEmail)}</a></p>`:""}${c.contactPhone?`<p><a href="tel:${esc(c.contactPhone)}">${esc(c.contactPhone)}</a></p>`:""}`;}
if(overlay.type==="policy"){const c=content();const keys={shipping:["Shipping",c.shippingPolicy],return:["Returns & exchanges",c.returnPolicy],privacy:["Privacy",c.privacyPolicy]};const [title,copy]=keys[overlay.id]||keys.privacy;body=`<h2>${title}</h2><p class="policy-body">${esc(copy)}</p>`;}

container.innerHTML='<div class="overlay-back" data-action="backdrop"><section class="'+(drawer?"drawer":overlay.type==="finder"?"dialog finder-dialog":overlay.type==="guide"?"dialog fit-dialog":overlay.type==="product"?"dialog product-dialog"+(overlay.quick?" compact":""):"dialog")+'" role="dialog" aria-modal="true" aria-label="'+esc(overlay.type==="product"?(overlay.quick?"Quick view · ":"Product details · ")+findProduct(overlay.id).name:overlay.type.replace("-"," "))+'">'+iconBtn("close","Close dialog","close",'class="icon-btn close"')+body+'</section></div>';document.body.style.overflow="hidden";
 if(drawer)$(".drawer").scrollTop=bagScroll;
 if(overlay.type==="product")placeBuyButtons();
 if(overlay.type==="guide"){
  const node=$("#size-chart"),guide=D.guideFor(findProduct(overlay.id));
  import("./size-guide.js").then(({mountGuide})=>{
   if(node.isConnected)unmountGuide=mountGuide(node,guide);
  }).catch(()=>{node.textContent="Unable to load measurements. Please reopen the guide."});
 }
}
let carousel,stopMotion;
function nearView(host,load){
 if(!window.IntersectionObserver){load();return null}
 const observer=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return;
  observer.disconnect();
  if(host.isConnected)load();
 // A direct visit to the editor starts just below the sticky header.
 // Wait for an upward scroll before mounting the rail above it.
 },{rootMargin:nav()==="tee-lab"?"-200px 0px 280px":"280px 0px"});
 observer.observe(host);
 return ()=>observer.disconnect();
}
function setupCarousel(){
 const host=$("#category-flow");
 if(!host)return;
 let mounted;
 const stop=nearView(host,()=>{
  mounted=drawCarousel(host);
  mounted.update(carouselProps(content(),category=>{
   if(previewMode)return;
   filter=category;facets={};search="";navigate("shop");
  }));
 });
 carousel={dispose(){stop?.();mounted?.dispose()}};
}
let releaseRail;
function setupRail(){
 const host=$("#collection-rail");
 if(!host)return;
 releaseRail=nearView(host,async()=>{
 const items=railGarments(products(),state.commerce,content().featuredLimit);
 try{
  const {mountRail}=await import("./size-guide.js");
  if(host.isConnected)releaseRail=mountRail(host,items,id=>openProduct(id,null,true));
 }catch{
  if(host.isConnected)host.innerHTML=grid(items.map(item=>findProduct(item.id)).filter(Boolean));
 }
 });
}
let previousPage, releaseLookbook, lookbookOpen=false;
function setupLookbook(){
 const host=$(".zoo-lookbook");
 if(!host){lookbookOpen=false;return}
 const sheets=lookbookSheets(products(),state.commerce?.lookbook).map(sh=>({...sh,image:safe(sh.image)}));
 const load=async()=>{
  try{
   const {mountLookbook}=await import("./size-guide.js");
   if(!host.isConnected)return;
   releaseLookbook=mountLookbook(host,sheets,lookbookOpen,value=>{
    lookbookOpen=value;
    if(value)host.scrollIntoView({block:"center",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
   },id=>openProduct(id,null,true));
  }catch{
   host.hidden=true;
  }
 };
 if(!("IntersectionObserver" in window)){load();return}
 const observer=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return;
  observer.disconnect();load();
 },{rootMargin:"160px 0px"});
 observer.observe(host);
 releaseLookbook=()=>observer.disconnect();
}
// The rail and carousel above this anchor mount asynchronously. Follow their
// initial resize only until the shopper interacts with the document.
function enterHomeSection(section){
 const target=$("#"+section);
 if(!target)return;
 const align=()=>{if(target.isConnected&&nav()===section)target.scrollIntoView({block:"start",behavior:"instant"})};
 requestAnimationFrame(align);
 if(!window.ResizeObserver)return;
 const controller=new AbortController();
 const observer=new ResizeObserver(align);
 const stop=()=>{observer.disconnect();controller.abort()};
 for(const event of ["pointerdown","wheel","touchstart","keydown","hashchange"]){
  window.addEventListener(event,stop,{once:true,passive:true,signal:controller.signal});
 }
 for(const sibling of target.parentElement.children){
  if(sibling===target)break;
  observer.observe(sibling);
 }
 setTimeout(stop,2400);
}
function render(){const page=nav();if(placingOrder&&checkingOut()&&$("#checkout-form"))return;stopMotion?.();stopMotion=null;carousel?.dispose();carousel=null;releaseRail?.();releaseRail=null;releaseLookbook?.();releaseLookbook=null;orderButton?.dispose();orderButton=null;if(page==="admin"&&!previewMode){location.replace("admin.html");return}const c=content();document.documentElement.style.setProperty("--olive",/^#[0-9a-f]{6}$/i.test(c.accent)?c.accent:"#c8d0a3");document.title=c.seoTitle;document.querySelector('meta[name="description"]')?.setAttribute("content",c.seoDescription);
 // Keep the public navigation, editorial sections and category links usable
 // before connecting. Only confirmed snapshots can supply items and prices.
 const localHome=protectedStore&&!previewMode&&page==="home";
 if(!ready&&!localHome){
  if(page===document.documentElement.dataset.landing&&$("#welcome")&&["home","tee-lab"].includes(page))return;
  if(!D.isDemo()&&page==="shop"&&filter==="All"&&!search&&!Object.keys(facets).length){
   const preview=catalogPreview(window.ZOO_CONFIG?.firebase?.projectId);
   if(preview){
    $("#app").innerHTML=header()+preview+mobileTabs("shop",false);
    return;
   }
  }
  $("#app").innerHTML=skeleton();return;
 }if(error){$("#app").innerHTML='<main class="section"><h1>Connection unavailable</h1><p>'+esc(error)+'</p>'+btn("Retry","reload","btn")+'</main>';return}
 const existing=checkingOut()&&previousPage===page?$("#checkout-form"):null;
 const draft=existing&&existing.dataset.owner===user?.uid?new FormData(existing):null;
 const views={"tee-checkout":customCheckout,home,shop,combo:comboPage,wishlist:wishlistPage,account,orders:()=>account(true),checkout,buy:checkout,
  compare:()=>comparison(compareItems(),D.guideFor,priceLabel,compareSizes),addresses:()=>user?role==="admin"?account():bookPending?'<main id="main" class="section">Loading addresses…</main>':addressPage(book,editingAddress,D.isDemo()):authForm()};
 const body=page.startsWith("product/")?productPage():(Object.hasOwn(views,page)?views[page]:home)();
 const notice=state.connectionWarning||(state.catalogPreview&&(["shop","combo","wishlist"].includes(page)||pageId()||checkingOut())?"Sample collection · Orders open when the shop publishes its first products.":"");
 $("#app").innerHTML=header()+(notice?'<div class="collection-note" role="status">'+esc(notice)+'</div>':"")+body+(["shop","wishlist"].includes(page)?compareBar(compareItems()):"")+footer()+mobileTabs(page==="combo"?"shop":page,watches.some(inStock));
 if(previousPage&&previousPage!==page)$("#main")?.classList.add("page-enter");
 const deliveryForm=$("#checkout-form");
 if(deliveryForm){
  deliveryForm.dataset.owner=user.uid;
  if(draft){
   const choice=$("#delivery-choice");
   if(choice){choice.value=draft.get("choice")||"";fillAddress(choice.value)}
   for(const key of ["name","address","pin","phone","label"])deliveryForm.elements[key].value=draft.get(key)||"";
   deliveryForm.dataset.loaded="true";
   if(deliveryForm.elements.pin.value.length===6)checkPin(deliveryForm.elements.pin);
   else deliveryForm.querySelector(".pin-box p").textContent="";
  }
 }
 setupCarousel();setupRail();setupTeeLab();setupLookbook();setupCheckout();renderOverlay();
 if($("#main > .hero"))stopMotion=observeHomepage($("#main"));
 if((page==="shop-by-fit"||page==="tee-lab")&&previousPage!==page)enterHomeSection(page);
 if(page==="categories"&&previousPage!==page)requestAnimationFrame(()=>$("#categories")?.scrollIntoView({behavior:"instant"}));
 if(page==="new-collection"&&previousPage!==page)requestAnimationFrame(()=>$("#new-collection")?.scrollIntoView({behavior:"instant"}));
 if(page==="lookbook"&&previousPage!==page&&$("#lookbook"))requestAnimationFrame(()=>$("#lookbook")?.scrollIntoView({block:"center",behavior:"instant"}));
 previousPage=page;
}
let stopShopping=[],syncOwner="",syncNotice=false;
function shoppingProblem(){
 if(syncNotice)return;
 syncNotice=true;toast("Your bag and wishlist could not sync. Check your connection.");
}
function saveList(kind,items){
 if(syncOwner)D.saveShopping(kind,items).catch(shoppingProblem);
 else put(shopKey(kind==="bag"?"cart":"wishlist"),items);
}
function connectShopping(u){
 if(previewMode||D.isDemo())return;
 stopShopping.forEach(stop=>stop());stopShopping=[];syncNotice=false;
 syncOwner=D.canSync()&&!state.catalogPreview&&!state.catalogLoading&&u?.uid||"";
 cart=cleanList(get(shopKey("cart"),[]),"bag");wishlist=readWishes();
 if(!syncOwner)return;
 for(const [kind,local,key] of [["bag",cart,"cart"],["wishlist",wishlist,"wishlist"]]){
  stopShopping.push(D.watchShopping(kind,local,items=>{
   if(syncOwner!==u.uid)return;
   if(local.length)localStorage.removeItem(shopKey(key));
   const previous=kind==="bag"?cart:wishlist;
   if(JSON.stringify(items)===JSON.stringify(previous))return;
   if(kind==="bag"){cart=items;recoverCheckout()}else wishlist=items;
   if(!placingOrder&&!overlay&&!document.activeElement?.closest("form,.smart-search"))render();
  },shoppingProblem));
 }
}
function saveCart(){saveList("bag",cart)}
async function busy(fn){if(isBusy)return;isBusy=true;try{await fn()}catch(e){toast(e.message||"Something went wrong.")}finally{isBusy=false}}
document.addEventListener("click",e=>{if(e.target.closest(".skip-link")){e.preventDefault();const main=$("#main");if(main){main.tabIndex=-1;main.focus();main.scrollIntoView()}return}const b=e.target.closest("[data-action]");if(!b)return;if(b.tagName==="BUTTON"&&b.type==="submit"&&b.closest("form"))e.preventDefault();let a=b.dataset.action,id=b.dataset.id,i=Number(b.dataset.index);
if(placingOrder&&checkingOut()){e.preventDefault();return}if(a==="backdrop"){if(e.target===b)closeOverlay();return}if(a==="close"){closeOverlay();return}
if(previewMode&&["addresses","address-edit","address-remove","address-default","checkout-save","buy-now","compare-toggle","compare-clear","watch","unwatch","heart","add","cart","checkout","account","orders","signout","admin","wishlist"].includes(a)){toast("Preview only — no customer action was taken.");return}
switch(a){
case"clear-history":recentViews(recentKey(),null);render();toast("Recently viewed products cleared.");break;
case"copy-link":{const url=productLink(findProduct(id));
 busy(async()=>{try{await navigator.clipboard.writeText(url);toast("Product link copied.")}catch{window.prompt("Copy this product link",url)}});break}
case"compare":navigate("compare");break;
case"compare-clear":case"compare-toggle":{
 compared=compareItems().map(x=>x.id);
 if(a==="compare-clear")compared=[];
 else if(compared.includes(id))compared=compared.filter(x=>x!==id);
 else if(compared.length>=3){toast("Compare up to three products. Remove one to add another.");break}
 else compared.push(id);
 put(shopKey("compare"),compared);render();
 if(a==="compare-toggle"){
  Array.from(document.querySelectorAll('[data-action="compare-toggle"]')).find(x=>x.dataset.id===id)?.focus({preventScroll:true});
  if(pageId()&&id!==pageId())toast(compared.includes(id)?"Added to comparison.":"Removed from comparison.");
 }
 break;
}
case"home":navigate("home");break;case"category":facets={};filter=b.dataset.cat||"All";search="";navigate("shop");break;case"search":filter="All";facets={};search="";navigate("shop");setTimeout(()=>$("#search")?.focus(),30);break;case"menu":menu=!menu;render();break;case"wishlist":navigate("wishlist");break;case"account":case"orders":navigate(a);break;case"cart":showOverlay("cart");break;case"checkout":if(role==="admin"){toast("Sign in as a customer to place orders.");break}navigate("checkout");break;case"admin":location.href="admin.html";break;
case"finder":showOverlay("finder",{id:currentId(),quick:!!overlay?.quick});break;
case"use-size":selection.size=b.dataset.size;selection.qty=1;returnToProduct();break;
case "fg-kind":case "fg-cut":{
 const kind=b.dataset.kind||selectedFit(content().fitGallery,fitSelection).kind;
 fitSelection={kind,cut:b.dataset.cut};
 switchFit($("#shop-by-fit"),content().fitGallery,products(),fitSelection,a);
 break;
}
case "fg-point": togglePoint(b);break;
case "fg-shop":{
 const {kind,item}=selectedFit(content().fitGallery,fitSelection);
 const dest=fitDestination(products(),kind,item);
 if(dest.product){openProduct(dest.product.id);break}
 filter=dest.category;facets={fit:dest.fit};search="";sort="new";navigate("shop");break;
}
case"shop-fit":{
 const fit=b.dataset.fit;
 if(nav()==="shop"){facets.fit=fit;refreshResults();$(".browse-tools")?.scrollIntoView({block:"center"})}
 else{filter="All";facets={fit};search="";navigate("shop")}
 break;
}
case"combo":navigate("combo");break;
case"combo-remove":if(!previewMode){cart=cart.filter(c=>c.id!==id||c.size!==b.dataset.size);saveCart();render()}break;
case"guide":showOverlay("guide",{id:currentId(),quick:!!overlay?.quick});break;
case"back-product":returnToProduct();break;
case"apply-coupon":case"remove-coupon":{
 const panel=b.closest(".pricing");
 const code=a==="remove-coupon"?"":(b.dataset.code||panel.querySelector("input").value).trim().toUpperCase();
 try{
  if(!code&&a==="apply-coupon")throw Error("Enter a coupon code.");
  const buy=panel.dataset.direct==="true";
  quote(state.products,orderItems(buy),state.commerce,code);
  if(buy)directCoupon=code;else coupon=code;refreshPrice();toast(code?"Coupon applied.":"Coupon removed.");
 }catch(err){panel.querySelector('p[role=status]').textContent=err.message}
 break
}
case"browse-category":{
 filter=b.dataset.cat;
 const scope=scopedProducts();
 for(const key of ["size","fit","color"]){
  if(!facets[key])continue;
  const choices=[facets[key]].flat().filter(v=>scope.some(p=>key==="size"?p.sizes.includes(v):(key==="fit"?p.fit||"Regular":p.color)===v));
  if(choices.length)facets[key]=choices;else delete facets[key];
 }
 const x=b.parentElement.scrollLeft;
 render();
 const tab=$('.browse-tab[aria-pressed="true"]');
 tab.parentElement.scrollLeft=x;
 tab.focus({preventScroll:true});
 tab.scrollIntoView({block:"nearest",inline:"nearest"});
 break;
}
case"open-filters":
 openFilters(scopedProducts(),facets,D.SIZE_LIST,draft=>collection(draft).length,draft=>{facets=draft;refreshResults()});break;
case"stock-only":
 if(facets.available==="In stock")delete facets.available;else facets.available="In stock";
 refreshResults();break;
case"reset-facets":case"remove-filter":{
 const key=b.dataset.key;
 if(a==="reset-facets")facets={};
 else if(Array.isArray(facets[key])){
  facets[key]=facets[key].filter(v=>v!==b.dataset.value);
  if(!facets[key].length)delete facets[key];
 }else delete facets[key];
 refreshResults();$(".browse-trigger")?.focus({preventScroll:true});break;
}
case"clear-filters":facets={};filter="All";sort="new";search="";if(nav()==="shop")render();else navigate("shop");break;
case"pin":checkPin($("#delivery-pin"));break;
case"colour":openProduct(id,selection.size,!!overlay?.quick);break;
case"view-photo":selection.photo=i;updateProduct();break;
case"zoom":case"review-zoom":{
 const enlarged=b.classList.toggle("enlarged");b.setAttribute("aria-pressed",String(enlarged));
 if(a==="zoom"){b.querySelector("span").textContent=enlarged?"− Zoom out":"＋ Zoom";b.style.setProperty("--focus","50% 50%")}
 break;
}
case"go-reviews":$(".reviews").scrollIntoView({block:"nearest"});break;
case"watch":{
 const id=currentId(),size=selection.size;
 const exists=watches.some(w=>w.id===id&&w.size===size);
 watches=exists?watches.filter(w=>w.id!==id||w.size!==size):[...watches,{id,size,ready:false}];
 put(shopKey("alerts"),watches);updateProduct();toast(exists?"Stock alert removed.":"Stock alert saved in your wishlist.");break;
}
case"unwatch":watches.splice(i,1);put(shopKey("alerts"),watches);render();break;
case"full-details":pageSelection=selection;navigate(productPath(findProduct(overlay.id)));break;
case"quick":case"product":openProduct(id,b.dataset.size,a==="quick");break;
case"size":selection.size=b.dataset.size;selection.qty=1;updateProduct();break;
case"detail-up":if(selection.size&&selection.qty<findProduct(currentId()).stock[selection.size])selection.qty++;updateProduct();break;
case"detail-down":selection.qty=Math.max(1,selection.qty-1);updateProduct();break;
case"buy-now":case"add":{const p=findProduct(currentId());if(!p){toast("Product no longer available.");break}if(upcoming(p)){toast("This drop hasn’t opened yet.");return}if(!selection.size){const sizes=b.closest(".product-dialog,.product-page").querySelector(".sizes");sizes.scrollIntoView({block:"center"});sizes.querySelector("button")?.focus({preventScroll:true});toast("Choose a size first.");return}if(a==="buy-now"){
 if(role==="admin"){toast("Sign in as a customer to place orders.");break}
 direct=directPurchase(p,selection.size,selection.qty);
 if(!direct.length){toast("Not enough available stock.");break}
 directCoupon="";
 try{sessionStorage.setItem(shopKey("buy"),JSON.stringify(direct))}catch{}
 navigate("buy");break;
}
const old=cart.find(c=>c.id===p.id&&c.size===selection.size);if(!p.sizes.includes(selection.size)||(old?.qty||0)+selection.qty>p.stock[selection.size]){toast("Not enough available stock.");return}if(old)old.qty+=selection.qty;else cart.push({id:p.id,size:selection.size,qty:selection.qty});saveCart();overlay={type:"cart"};selection=null;render();$("#overlay .overlay-back")?.classList.add("enter");$("#overlay .close")?.focus({preventScroll:true});toast("Added to your bag.");break}
case"heart":{
 const size=b.dataset.size||"",was=saved(id,size);
 wishlist=was?wishlist.filter(w=>w.id!==id||w.size!==size):[...wishlist.filter(w=>!size||w.id!==id||w.size),{id,size}];
 saveList("wishlist",wishlist);
 if(nav()==="wishlist"&&(!overlay||was||size)){
  const scroller=$(".product-scroll"),y=scroller?.scrollTop;
  render();if($(".product-scroll"))$(".product-scroll").scrollTop=y||0;
 }
 for(const heart of document.querySelectorAll('[data-action="heart"]')){
  if(heart.dataset.id!==id)continue;
  const on=saved(id,heart.dataset.size||"");
  heart.classList.toggle("saved",on);
  heart.setAttribute("aria-pressed",String(on));
  heart.setAttribute("aria-label",on?"Remove from wishlist":"Save to wishlist");
  if(on&&!was&&heart.dataset.size===size){
   heart.classList.remove("pulse");
   void heart.offsetWidth;
   heart.classList.add("pulse");
  }else heart.classList.remove("pulse");
 }
 toast(was?"Removed from wishlist.":"Saved "+findProduct(id).color+(size?" · "+size:"")+" to wishlist.");break
}
case"qty-up":if(cart[i]&&cart[i].qty<(findProduct(cart[i].id)?.stock?.[cart[i].size]||0))cart[i].qty++;else toast("Stock limit reached.");saveCart();render();break;
case"qty-down":if(cart[i])cart[i].qty=Math.max(1,cart[i].qty-1);saveCart();render();break;case"remove-cart":cart.splice(i,1);saveCart();render();break;
case"checkout-guide":showOverlay("guide",{id,checkout:true});break;
case"google-login":if(!previewMode)busy(()=>performLogin(async()=>{await D.signInGoogle();authMode="signin"}));break;
case"forgot":resetEmail=$("#auth-form").elements.email.value;authMode="reset";render();break;
case"signin":authMode="signin";render();break;
case"addresses":editingAddress=null;navigate("addresses");break;
case"address-edit":editingAddress=id||"new";render();$("#label")?.focus();break;
case"address-cancel":editingAddress=null;render();break;
case"address-default":case"address-remove":{
 if(a==="address-remove"&&!confirm("Remove this address from your book?"))break;
 busy(async()=>{const owner=user,next=await D.editAddress(a==="address-default"?"default":"remove",id);if(owner!==user)return;book=next;render();toast(a==="address-remove"?"Address removed.":"Default address changed.")});break;
}
case"checkout-save":busy(async()=>{
 const form=b.form,f=new FormData(form);
 if(!f.get("label").trim()){form.elements.label.focus();throw Error("Give this address a label, such as Home.")}
 const id=crypto.randomUUID();
 const fields=Object.fromEntries(["name","label","phone","address","pin"].map(k=>[k,f.get(k)]));
 const owner=user;
 const updated=await D.editAddress("add",id,fields);
 if(owner!==user)return;
 book=updated;
 if(!form.isConnected){render();return}
 form.querySelector("#delivery-choice")?.closest(".field").remove();
 form.elements.name.closest(".field").insertAdjacentHTML("beforebegin",savedAddresses(book));
 form.querySelector("#delivery-choice").value=id;fillAddress(id);toast("Address saved.");
});break;
case"toggle-auth":authMode=authMode==="signin"?"register":"signin";render();break;case"signout":busy(async()=>{authMode="signin";direct=[];sessionStorage.removeItem(shopKey("buy"));await D.signOut();navigate("home");toast("Signed out.")});break;
case"confirmation":case"tracking":{
 const order=ownOrders().find(o=>o.id===id);
 if(!order)break;
 expandedOrder=expandedOrder?.id===id&&expandedOrder.view===a?null:{id,view:a};
 for(const card of document.querySelectorAll(".shopper-order")){
  const current=ownOrders().find(o=>o.id===card.querySelector("[data-id]").dataset.id);
  if(current)card.outerHTML=orderCard(current);
 }
 Array.from(document.querySelectorAll(".shopper-order button")).find(el=>el.dataset.id===id&&el.dataset.action===a)?.focus({preventScroll:true});
 break;
}
case"invoice":showOverlay("invoice",{id});break;
case"print":{const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print the invoice.");break}w.opener=null;w.document.write('<!doctype html><html><head><title>Order bill</title><style>body{font:16px Arial;max-width:700px;margin:40px auto;padding:20px}.spread{display:flex;justify-content:space-between;gap:16px}img{max-width:115px}p{line-height:1.5}</style></head><body>'+$("#print-invoice").innerHTML.replace(/src="(assets\/[^"]+)"/g,(_,p)=>'src="'+new URL(p,location.href).href+'"')+'</body></html>');w.document.close();w.focus();setTimeout(()=>w.print(),250);break}
case"info":showOverlay("info");break;case"policy":showOverlay("policy",{id});break;case"reload":location.reload();break;default:break}});
document.addEventListener("input",e=>{const t=e.target;if(t.form?.id==="size-finder")t.form.querySelector(".size-result").textContent="";if(t.id==="delivery-pin"){t.closest(".pin-box").querySelector("p").textContent="";if(t.value.length===6)checkPin(t)}
 if(t.id==="search"){
  search=t.value;refreshResults();showSuggestions();
  const available=(window.visualViewport?.height||window.innerHeight)-t.getBoundingClientRect().bottom;
  if(search.trim()&&available<250)t.scrollIntoView({block:"start",behavior:"instant"});
 }});
function showSuggestions(hide=false){
 const input=$("#search"),panel=$("#suggestions");
 if(!input||!panel||hide&&panel.hidden)return;
 input.removeAttribute("aria-activedescendant");
 panel.hidden=hide||!search.trim();
 input.setAttribute("aria-expanded",String(!panel.hidden));
 panel.innerHTML=panel.hidden?"":suggestions(collection(),priceLabel);
}
document.addEventListener("focusin",e=>{if(e.target.id==="search")showSuggestions();else if(!e.target.closest(".smart-search"))showSuggestions(true)});
document.addEventListener("click",e=>{if(!e.target.closest(".smart-search"))showSuggestions(true);else if(e.target.id==="search")showSuggestions()});
document.addEventListener("keydown",e=>{
 if(e.target.id!=="search")return;
 if(e.key==="Escape"){e.preventDefault();showSuggestions(true);return}
 if(!["ArrowDown","ArrowUp","Enter"].includes(e.key))return;
 e.preventDefault();
 if($("#suggestions").hidden)showSuggestions();
 const options=[...document.querySelectorAll("#suggestions [role=option]")];
 if(!options.length)return;
 const index=options.findIndex(el=>el.getAttribute("aria-selected")==="true");
 if(e.key==="Enter"){
  if(index>=0)options[index].click();
  else{showSuggestions(true);e.target.blur()}
  return;
 }
 const next=e.key==="ArrowDown"?(index+1)%options.length:index<=0?options.length-1:index-1;
 options.forEach((el,i)=>el.setAttribute("aria-selected",String(i===next)));
 options[next].scrollIntoView({block:"nearest"});e.target.setAttribute("aria-activedescendant",options[next].id);
});
function refreshResults(){
 const gridHost=$("#collection-grid");
 if(!gridHost)return;
 const list=collection();
 $(".browse-trigger").innerHTML=filterButton(facets);
 $(".stock-only").setAttribute("aria-pressed",String(facets.available==="In stock"));
 $(".refine-active").innerHTML=activeFilters(facets);
 $("#result-count").textContent=countLabel(list.length);
 gridHost.innerHTML=grid(list);
}
document.addEventListener("change",e=>{
 if(e.target.dataset.compareSize){
  const id=e.target.dataset.compareSize,scroll=$(".compare-scroll").scrollLeft;
  compareSizes[id]=e.target.value;render();$(".compare-scroll").scrollLeft=scroll;
  Array.from(document.querySelectorAll("[data-compare-size]")).find(el=>el.dataset.compareSize===id)?.focus({preventScroll:true});
 }
 if(e.target.id==="delivery-choice")fillAddress(e.target.value);
 if(e.target.id==="sort"){sort=e.target.value;refreshResults()}
});
document.addEventListener("submit",e=>{e.preventDefault();if(previewMode){toast("Preview only.");return}const form=e.target,f=new FormData(form);busy(async()=>{
 if(form.id==="size-finder"){
  const p=findProduct(overlay.id),output=form.querySelector(".size-result");
  try{output.innerHTML=matchResult(p,recommend(D.guideFor(p),p.category,Object.fromEntries(f),f.get("unit")))}
  catch(err){output.textContent=err.message}
  output.scrollIntoView({block:"nearest"});return;
 }
 if(form.classList.contains("combo-picker")){
  const id=form.dataset.id,p=findProduct(id),size=f.get("size");
  const old=cart.find(c=>c.id===id&&c.size===size);
  if(!p||upcoming(p)||!p.sizes.includes(size)||(old?.qty||0)>=p.stock[size])throw Error("Choose an available size.");
  if(old)old.qty++;else cart.push({id,size,qty:1});
  saveCart();render();toast("Added to your combo.");return;
 }
 if(form.classList.contains("request")){
  const size=f.get("size")==="return"?"":f.get("size");
  await D.business("request",{id:form.dataset.id,index:Number(form.dataset.index),reason:f.get("reason"),size,type:size?"Exchange":"Return"});
  render();toast("Your request has been sent to the shop.");return;
 }
 switch(form.id){
case"review":{
 const productId=form.dataset.id;
 const image=await reviewPhoto(f.get("photo"));
 await D.review(productId,{name:f.get("name"),comment:f.get("comment"),rating:Number(f.get("rating"))},image);
 if(pageId()===productId){render();$(".reviews")?.scrollIntoView({block:"nearest"})}
 toast("Thanks for your review.");break;
}
case"reset-form":{
 const sent=await D.resetPassword(f.get("email"));
 form.querySelector("[role=status]").textContent=sent?"If there’s an account for that email, check your inbox for a reset link.":"No email sent in demo mode.";
 form.querySelector("[type=submit]")?.setAttribute("disabled","");break;
}
case"address-form":{
 const add=editingAddress==="new";
 const owner=user,next=await D.editAddress(add?"add":"edit",add?crypto.randomUUID():editingAddress,{...Object.fromEntries(f),preferred:f.has("preferred")});
 if(owner!==user)return;
 book=next;
 editingAddress=null;render();toast("Address saved.");break;
}
case"auth-form":await performLogin(async()=>{
 await D.signIn(String(f.get("email")),String(f.get("password")||""),String(f.get("name")||""),authMode==="register");
 authMode="signin";
});break;
case "tee-checkout":{
 if(!customTee||!user||!f.has("consent"))throw Error("Review your tee and delivery details.");
 const current=customTee;
 checkTee(current,teeOptions(state.teeOptions,D.isDemo()));
 const submit=form.querySelector("button[type=submit]");
 submit.disabled=true;
 try{
 const order=await D.orderTee(current,Object.fromEntries(f));
 if(customTee===current){
 customTee=null;expandedOrder={id:order.id,view:"confirmation"};navigate("orders");toast("Order "+order.id+" placed.");
 }
 }finally{submit.disabled=false}
 break;
}
case"checkout-form":await submitOrder(form,f);break;
default:break}})});
function returnToProduct(){
 if(overlay.checkout){closeOverlay();return}
 if(!overlay.quick){closeOverlay();updateProduct();return}
 overlay.type="product";
 renderOverlay();
 document.querySelector('[data-action="guide"]')?.focus();
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay){if(["guide","finder"].includes(overlay.type))returnToProduct();else closeOverlay()}if(e.key==="Tab"&&overlay){const nodes=focusableElements($("#overlay"));if(nodes.length){if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}}}});
window.addEventListener("storage",e=>{if(syncOwner)return;if(e.key===shopKey("cart")||e.key===shopKey("wishlist")){cart=cleanList(get(shopKey("cart"),[]),"bag");wishlist=readWishes();if(!$("#checkout-form")?.contains(document.activeElement))render()}});
window.addEventListener("hashchange",()=>{
 // Reset the old page before replacing it. Scrolling after render forces
 // synchronous layout of the entire new collection on every navigation.
 window.scrollTo({top:0,behavior:"instant"});
 if(!ready&&$("#welcome")&&["home","tee-lab"].includes(nav())){
  document.documentElement.dataset.landing=nav();
  if(nav()==="tee-lab")setupTeeLab();
 }
 $(".refine-sheet[open]")?.close();
 overlay=null;
 document.body.style.overflow="";
 render();
});
if(previewMode){window.addEventListener("message",e=>{if(e.origin===location.origin&&e.source===window.parent&&e.data?.type==="zoo-preview"){previewContent=normalizeContent(e.data.content);render()}});document.body.classList.add("preview-mode");window.parent.postMessage({type:"zoo-preview-ready"},location.origin)}
function refreshReleases(){
 const now=Date.now();
 let launched=false;
 document.querySelectorAll("[data-release]").forEach(el=>{
  const time=Number(el.dataset.release);
  el.textContent=clock(time,now);
  if(time<=now){el.removeAttribute("data-release");launched=true}
 });
 if($("[data-unlock]")&&Number($("[data-unlock]").dataset.unlock)<=now)updateProduct();
 if(launched&&nav()==="combo"&&state.commerce?.combo?.enabled){
  for(const el of document.querySelectorAll(".product-card:not(:has(.combo-picker))")){
   const product=findProduct(el.querySelector(".product-open").dataset.id);
   if(product&&!upcoming(product))el.insertAdjacentHTML("beforeend",comboPicker(product,cart));
  }
 }
 if(launched&&nav()==="shop"&&facets.available&&$("#collection-grid"))refreshResults();
}
window.setInterval(refreshReleases,1000);
document.addEventListener("visibilitychange",refreshReleases);
// Firebase delivers catalogue, merchandising and customer snapshots separately.
// Apply each update immediately but paint at most once per animation frame.
let pendingDataFrame=0;
function paintData(){
 pendingDataFrame=0;
 if($("#tee-checkout")||$("#review")?.contains(document.activeElement)||
    $("#checkout-form")?.contains(document.activeElement)||
    document.activeElement?.closest("#auth-form,#reset-form,#address-form,#search"))return;
 render();
}
if(nav()==="tee-lab")setupTeeLab();
render();
function updateStore(d){
 const sourceChanged=d.catalogPreview!==state.catalogPreview||d.catalogLoading!==state.catalogLoading;
 state={...state,...d};
 if(d.products)indexStyles();
 if(sourceChanged)connectShopping(user);
 recoverCheckout();
 error=d.connectionError||"";
 ready=!d.catalogLoading||!!error||["account","orders","addresses"].includes(nav());
 checkWatches();
 if(D.isDemo())paintData();
 else if(!pendingDataFrame)pendingDataFrame=requestAnimationFrame(paintData);
}
function connectStore(){
 D.init(updateStore,(u,r)=>{user=u;role=r;connectShopping(u);loadBook(u,r);render()}).catch(e=>{
  if(overlay)closeOverlay();
  ready=true;error=e.message;render();
 });
}
startStoreSession(connectStore,{page:nav(),preview:previewMode,protectedHost:protectedStore});
