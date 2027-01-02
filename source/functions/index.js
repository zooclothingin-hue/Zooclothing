const {onCall,HttpsError}=require("firebase-functions/v2/https");
require("firebase-functions/v2").setGlobalOptions({enforceAppCheck:true});
const {defineSecret}=require("firebase-functions/params");
const admin=require("firebase-admin");
const {v2:cloudinary}=require("cloudinary");
const {randomUUID}=require("node:crypto");
admin.initializeApp();
const db=admin.database(), store=db.ref("store");
const region="asia-south1";
const CLOUDINARY_NAME=defineSecret("CLOUDINARY_NAME"),CLOUDINARY_KEY=defineSecret("CLOUDINARY_KEY"),CLOUDINARY_SECRET=defineSecret("CLOUDINARY_SECRET");
const EMAILJS_SERVICE_ID=defineSecret("EMAILJS_SERVICE_ID"),EMAILJS_TEMPLATE_ID=defineSecret("EMAILJS_TEMPLATE_ID"),EMAILJS_PUBLIC_KEY=defineSecret("EMAILJS_PUBLIC_KEY"),EMAILJS_PRIVATE_KEY=defineSecret("EMAILJS_PRIVATE_KEY");
const fail=(code,msg)=>{throw new HttpsError(code,msg)};
const {isOwner}=require("./owner.mjs");
const adminOnly=r=>{if(!isOwner(r.auth?.token))fail("permission-denied","Administrator access required.")};
const authenticated=r=>{if(!r.auth)fail("unauthenticated","Sign in first.")};
const text=(v,max=500)=>typeof v==="string"?v.trim().slice(0,max):"";
const validId=x=>typeof x==="string"&&/^[a-zA-Z0-9_-]{2,80}$/.test(x);
const validImage=x=>typeof x==="string"&&(/^https:\/\/res\.cloudinary\.com\//.test(x)||/^assets\/[a-z0-9_.-]+$/i.test(x));
const statuses=["Placed","Confirmed","Packed","Shipped","Delivered","Cancelled"],payments=["Pending","Paid","Refunded"],sizes=["XS","S","M","L","XL","XXL","One size","26","28","30","32","34","36","38","40","42","44"],categories=["T-shirts","Hoodies","Bottoms","Accessories","Shirts"];
function addAudit(s,r,action,entity){s.audit??={};s.audit[randomUUID()]={at:Date.now(),actor:r.auth.token.email||r.auth.uid,action,entity}}
function catalog(s,p){s.catalog??={};if(p.status==="published")s.catalog[p.id]=p;else delete s.catalog[p.id]}
function customerOrder(s,o){s.customerOrders??={};s.customerOrders[o.uid]??={};s.customerOrders[o.uid][o.id]=o}
async function change(fn){
 // The SDK can try null before loading the store. On a stale read, retry with
 // the original snapshot unchanged, discarding any partial inventory edits.
 let problem;
 const result=await store.transaction(current=>{
  problem=null;
  try{return fn(structuredClone(current||{}))}
  catch(e){problem=e;return current}
 });
 if(problem)throw problem;
 if(!result.committed)fail("aborted","Update conflicted. Please retry.");
 return result.snapshot.val();
}
exports.saveProduct=onCall({region},async r=>{adminOnly(r);const p=r.data?.product;if(!p||!validId(p.id)||!text(p.name,120)||!categories.includes(p.category)||!Number.isSafeInteger(p.price)||p.price<100||p.price>100000000||!["draft","published","archived"].includes(p.status)||!Array.isArray(p.sizes)||!p.sizes.length||p.sizes.some(x=>!sizes.includes(x))||new Set(p.sizes).size!==p.sizes.length||!validImage(p.image))fail("invalid-argument","Invalid product fields.");const stock={};for(const size of p.sizes){const n=p.stock?.[size];if(!Number.isSafeInteger(n)||n<0||n>100000)fail("invalid-argument","Invalid stock.");stock[size]=n}const {cleanGuide}=await import("./measurements.mjs");
let sizeGuide;
try{sizeGuide=cleanGuide(p.sizeGuide,p.sizes,p.category)}catch(e){fail("invalid-argument",e.message)}
const {fits,angles}=await import("./shopping.mjs");
const photos={};
for(const k of angles)if(validImage(p.photos?.[k]))photos[k]=p.photos[k];
if(p.releaseAt!=null&&(!Number.isSafeInteger(p.releaseAt)||p.releaseAt<0||p.releaseAt>253402280000000))fail("invalid-argument","Check the release date.");
const {productExtras}=await import("./customer-tools.mjs");
let extras;
try{extras=productExtras(p)}catch(e){fail("invalid-argument",e.message)}
const clean={...extras,releaseAt:p.releaseAt||null,photos,styleId:validId(p.styleId)?p.styleId:p.id,fit:fits.includes(p.fit)?p.fit:"Regular",sizeGuide,id:p.id,name:text(p.name,120),category:p.category,price:p.price,color:text(p.color,80),description:text(p.description,2000),image:p.image,tag:text(p.tag,40),featured:p.featured===true,status:p.status,stock,sizes:p.sizes,tile:Number.isInteger(p.tile)&&p.tile>=0&&p.tile<=5?p.tile:null,updatedAt:Date.now()};await change(s=>{s.products??={};const old=s.products[p.id];if(old&&old.updatedAt!==p.expectedUpdatedAt)fail("aborted","Product or inventory changed; reopen the editor.");if(!old&&p.expectedUpdatedAt!==null)fail("aborted","Product no longer exists.");clean.updatedAt=Math.max(Date.now(),(old?.updatedAt||0)+1);s.products[p.id]=clean;catalog(s,clean);addAudit(s,r,"Product saved",p.id);return s});return clean});
exports.placeOrder=onCall({region},async r=>{authenticated(r);if(r.auth.token.admin)fail("permission-denied","Use a customer account to order.");const {delivery}=await import("./shopping.mjs");
const {customer,cart,requestId}=r.data||{};
if(r.auth.token.firebase?.sign_in_provider==="anonymous")fail("unauthenticated","Sign in first.");
const {quote}=await import("./commerce.mjs");const {reserveStock}=await import("./inventory.mjs");
const email=r.auth.token.email;if(!validId(requestId)||!customer||!Array.isArray(cart)||cart.length<1||cart.length>30||!text(customer.name,100)||!text(customer.phone,25)||!text(customer.address,500)||!email||!/^\S+@\S+\.\S+$/.test(email))fail("invalid-argument","Invalid order information.");const uid=r.auth.uid, id="ZOO-"+Date.now().toString(36).toUpperCase()+"-"+randomUUID().slice(0,8).toUpperCase();
const s=await change(s=>{
 s.orders??={};s.requests??={};s.requests[uid]??={};
 if(Object.hasOwn(s.requests[uid],requestId)){
  const existing=s.orders[s.requests[uid][requestId]];
  if(!existing||existing.uid!==uid||existing.items.length!==cart.length||
   existing.items.some((item,i)=>item.productId!==cart[i]?.id||item.size!==cart[i]?.size||item.qty!==cart[i]?.qty))
   fail("already-exists","This checkout already exists. Check My orders before placing another order.");
  return s;
 }
// Count inside the stock transaction, after resolving retries of an existing order.
const cutoff=Date.now()-60000;
if(Object.values(s.customerOrders?.[uid]||{}).filter(o=>o.createdAt>cutoff).length>=5)
 fail("resource-exhausted","Please wait a minute before placing another order.");
try{delivery(customer.pin,s.zones)}catch(e){fail("failed-precondition",e.message)}let items;try{items=reserveStock(s.products,cart)}catch(e){fail("failed-precondition",e.message)}for(const item of cart)catalog(s,s.products[item.id]);let totals;
try{totals=quote(s.products,cart,s.commerce,customer.coupon)}catch(e){fail("failed-precondition",e.message)}
if(totals.total!==customer.expectedTotal)fail("failed-precondition","Prices have changed. Review your bag.");
const order={id,uid,customer:{name:text(customer.name,100),email,pin:customer.pin,phone:text(customer.phone,25),address:text(customer.address,500)},items,...totals,status:"Placed",payment:"Pending",createdAt:Date.now(),history:[{status:"Placed",at:Date.now()}],emailStatus:"Not sent",requestId};s.orders[id]=order;s.requests[uid][requestId]=id;customerOrder(s,order);addAudit(s,r,"Order placed",id);return s});return s.orders[s.requests[uid][requestId]]});
exports.updateOrder=onCall({region},async r=>{adminOnly(r);const {id,patch}=r.data||{};
const {trackingLink}=await import("./customer-tools.mjs");
let trackingUrl;
try{trackingUrl=trackingLink(patch?.trackingUrl)}catch(e){fail("invalid-argument",e.message)}
if(!Number.isSafeInteger(patch?.expectedUpdatedAt))fail("invalid-argument","Reopen the order before saving changes.");
const {restoreStock}=await import("./inventory.mjs");
if(!validId(id)||!patch||!statuses.includes(patch.status)||!payments.includes(patch.payment))fail("invalid-argument","Invalid order update.");const s=await change(s=>{const o=s.orders?.[id];if(!o)fail("not-found","Order not found.");if(patch.expectedStatus&&patch.expectedStatus!==o.status)fail("aborted","Order changed. Please reopen it.");if(patch.expectedUpdatedAt!==(o.updatedAt||o.createdAt||0))fail("aborted","Order details changed. Please reopen it.");if(patch.status!==o.status){if(["Cancelled","Delivered"].includes(o.status))fail("failed-precondition","Completed orders cannot be reopened.");if(patch.status==="Cancelled"){
 try{for(const product of restoreStock(s.products,o.items))catalog(s,product)}
 catch(e){fail("failed-precondition",e.message)}
}o.history??=[];o.history.push({status:patch.status,at:Date.now(),actor:r.auth.uid})}o.status=patch.status;o.payment=patch.payment;o.paymentRef=text(patch.paymentRef,120);o.carrier=text(patch.carrier,100);o.trackingNumber=text(patch.trackingNumber,120);o.trackingUrl=trackingUrl;o.updatedAt=Math.max(Date.now(),(o.updatedAt||o.createdAt||0)+1);customerOrder(s,o);addAudit(s,r,"Order updated",id);return s});return s.orders[id]});
exports.publishContent=onCall({region},async r=>{adminOnly(r);const {content,expected}=r.data||{};if(!content||!Number.isSafeInteger(expected))fail("invalid-argument","Invalid website revision.");let clean,defaultContent;try{const {validateContent,DEFAULT_CONTENT}=await import("./content-model.mjs");defaultContent=DEFAULT_CONTENT;clean={...validateContent(content),revision:expected+1};}catch(e){fail("invalid-argument",e.message)}const s=await change(s=>{if((s.published?.revision||1)!==expected)fail("aborted","Another editor published a revision. Review before retrying.");s.revisions??={};const old=s.published||defaultContent;s.revisions[expected]??={...old,revision:expected};s.published=clean;s.revisions[clean.revision]=clean;addAudit(s,r,"Website published","Revision "+clean.revision);return s});return s.published});
exports.signUpload=onCall({region,secrets:[CLOUDINARY_NAME,CLOUDINARY_KEY,CLOUDINARY_SECRET]},async r=>{adminOnly(r);const timestamp=Math.floor(Date.now()/1000),folder="zoo-clothing/public";const signature=cloudinary.utils.api_sign_request({timestamp,folder},CLOUDINARY_SECRET.value());return {timestamp,folder,signature,api_key:CLOUDINARY_KEY.value(),cloudName:CLOUDINARY_NAME.value()}});
exports.registerMedia=onCall({region,secrets:[CLOUDINARY_NAME,CLOUDINARY_KEY,CLOUDINARY_SECRET]},async r=>{adminOnly(r);const {publicId,alt}=r.data||{};if(typeof publicId!=="string"||!publicId.startsWith("zoo-clothing/public/")||!text(alt,150))fail("invalid-argument","Invalid asset.");cloudinary.config({cloud_name:CLOUDINARY_NAME.value(),api_key:CLOUDINARY_KEY.value(),api_secret:CLOUDINARY_SECRET.value(),secure:true});const asset=await cloudinary.api.resource(publicId,{resource_type:"image"});if(!asset.secure_url||asset.bytes>8*1024*1024||!["jpg","jpeg","png","webp","gif"].includes(asset.format))fail("invalid-argument","Unsupported asset.");const record={id:randomUUID(),publicId,url:asset.secure_url,alt:text(alt,150),size:asset.bytes,createdAt:Date.now()};await change(s=>{s.media??={};s.media[record.id]=record;addAudit(s,r,"Image uploaded",record.id);return s});return record});
exports.sendInvoice=onCall({region,secrets:[EMAILJS_SERVICE_ID,EMAILJS_TEMPLATE_ID,EMAILJS_PUBLIC_KEY,EMAILJS_PRIVATE_KEY]},async r=>{adminOnly(r);const id=r.data?.id;if(!validId(id))fail("invalid-argument","Invalid order.");let order;await change(s=>{order=s.orders?.[id];if(!order)fail("not-found","Order not found.");if(order.emailStatus==="Sending"&&Date.now()-(order.emailUpdatedAt||0)<300000)fail("failed-precondition","Email is already being processed.");order.emailStatus="Sending";order.emailUpdatedAt=Date.now();customerOrder(s,order);return s});let ok=false;try{const response=await fetch("https://api.emailjs.com/api/v1.0/email/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({service_id:EMAILJS_SERVICE_ID.value(),template_id:EMAILJS_TEMPLATE_ID.value(),user_id:EMAILJS_PUBLIC_KEY.value(),accessToken:EMAILJS_PRIVATE_KEY.value(),template_params:{to_email:order.customer.email,to_name:order.customer.name,order_id:order.id,date:new Date(order.createdAt).toISOString().slice(0,10),discount:((order.discount||0)+(order.comboDiscount||0)+(order.couponDiscount||0))/100,shipping:(order.shipping||0)/100,coupon:order.coupon||"",order_items:order.items.map(i=>i.name+" | "+i.size+" | "+i.qty+" × INR "+(i.price/100).toFixed(2)).join("\n"),total:"INR "+(order.total/100).toFixed(2),payment_status:order.payment}})});ok=response.ok}catch{}await change(s=>{const o=s.orders[id];o.emailStatus=ok?"Sent":"Failed";o.emailUpdatedAt=Date.now();customerOrder(s,o);addAudit(s,r,ok?"Invoice emailed":"Invoice email failed",id);return s});if(!ok)fail("unavailable","EmailJS could not deliver the bill. Check credentials or retry.");return {sent:true}});

// Remove the library entry only. The underlying image can still be used by
// published content, products, drafts or historical orders.
exports.removeMedia=onCall({region},async r=>{
 adminOnly(r);
 const id=r.data?.id;
 if(!validId(id))fail("invalid-argument","Invalid photo.");
 await change(s=>{
  s.media??={};
  if(["hero","logo","catalog"].includes(id))s.media[id]={id,removed:true};
  else if(Object.hasOwn(s.media,id))delete s.media[id];
  else return s;
  addAudit(s,r,"Photo removed",id);
  return s;
 });
 return {id};
});
exports.setZones=onCall({region},async r=>{
 adminOnly(r);const {zonesData}=await import("./shopping.mjs");
 await store.child("zones").set(zonesData(r.data.zones));return true;
});
exports.submitReview=onCall({region,secrets:[CLOUDINARY_NAME,CLOUDINARY_KEY,CLOUDINARY_SECRET]},async r=>{
 authenticated(r);
 const {reviewData}=await import("./shopping.mjs");
 const {productId,image}=r.data||{};
 if(!validId(productId))fail("invalid-argument","Invalid product.");
 const orders=(await store.child("customerOrders").child(r.auth.uid).get()).val()||{};
 const order=Object.values(orders).find(o=>o.status==="Delivered"&&o.items.some(i=>i.productId===productId));
 if(!order)fail("permission-denied","Review this colour after delivery.");
 const review=reviewData(r.data);
 if(image){
  if(typeof image!=="string"||image.length>260000||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(image))fail("invalid-argument","Invalid photo.");
  cloudinary.config({cloud_name:CLOUDINARY_NAME.value(),api_key:CLOUDINARY_KEY.value(),api_secret:CLOUDINARY_SECRET.value(),secure:true});
  const uploaded=await cloudinary.uploader.upload(image,{folder:"zoo-clothing/reviews",resource_type:"image",allowed_formats:["jpg","jpeg"]});
  review.image=uploaded.secure_url;
 }
 // Reviews are public. Keep order identifiers in a private claim, and use an
 // unrelated public ID so a review cannot be linked to a customer's bill.
 const reviewId=randomUUID();
 await change(s=>{
  const current=s.customerOrders?.[r.auth.uid]?.[order.id];
  if(current?.status!=="Delivered"||!current.items?.some(i=>i.productId===productId))fail("permission-denied","Review this colour after delivery.");
  s.reviewClaims??={};
  s.reviewClaims[order.id]??={};
  if(s.reviewClaims[order.id][productId]||s.reviews?.[productId]?.[order.id])fail("already-exists","Already reviewed.");
  s.reviewClaims[order.id][productId]=reviewId;
  s.reviews??={};s.reviews[productId]??={};s.reviews[productId][reviewId]=review;
  return s;
 });
 return true;
});
exports.business=onCall({region},async r=>{
 authenticated(r);
 if(r.auth.token.firebase?.sign_in_provider==="anonymous")fail("unauthenticated","Sign in first.");
 const {action,payload}=r.data||{};
 if(action!=="request")adminOnly(r);
 const {applyBusiness}=await import("./commerce.mjs");
 await change(s=>{
  let order;
  try{order=applyBusiness(s,action,payload,r.auth.uid,isOwner(r.auth.token))}
  catch(e){fail("failed-precondition",e.message)}
  if(order){
   customerOrder(s,order);
   const product=s.products?.[order.items[payload.index].productId];
   if(product&&action!=="request")catalog(s,product);
  }
  addAudit(s,r,"Store · "+action,payload.id||"Settings");
  return s;
 });
 return true;
});

// Separate from store so addresses never enter the catalogue, admin data or audit log.
exports.editAddress=onCall({region},async r=>{
 authenticated(r);
 if(r.auth.token.admin||r.auth.token.firebase?.sign_in_provider==="anonymous")fail("permission-denied","Use a customer account.");
 const {changeBook}=await import("./customer-tools.mjs");
 const {action,id,fields}=r.data||{};
 const ref=db.ref("addresses").child(r.auth.uid);
 // A transaction can initially receive null before the remote data arrives.
 // Returning the unchanged value lets Firebase retry on a stale snapshot.
 let problem;
 const result=await ref.transaction(book=>{
  problem=null;
  try{return changeBook(book,action,id,fields)}
  catch(e){problem=e.message;return book}
 });
 if(problem)fail("invalid-argument",problem);
 return result.snapshot.val()||{};
});
