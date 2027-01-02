import {teeOptions,teeRecord,checkTee} from "./tee-options.js";
import {rememberCatalog} from "./catalog-preview.js";
import {loadEnterprise} from "./app-check.js";
import {ownerEmail,isOwner} from "./owner.mjs";
import {reserveStock,restoreStock} from "./inventory.mjs";
import {bagAfterOrder} from "./checkout-items.mjs";
import {connectFirebase,googleLogin,authError,cleanList,mergeList,checkSdkPrivacy} from "./firebase-session.mjs";
import {trackingLink,productExtras,changeBook} from "./customer-tools.mjs";
import {quote,applyBusiness} from "./commerce.mjs";
import {delivery,zonesData,reviewData} from "./shopping.mjs";
import {cleanGuide,waistSizes} from "./measurements.mjs";
export const STATUS=["Placed","Confirmed","Packed","Shipped","Delivered","Cancelled"];
export {CATEGORIES, DEFAULT_CONTENT} from "./content-model.mjs";
import {DEFAULT_CONTENT,normalizeContent,validateContent} from "./content-model.mjs";
export const SIZE_LIST=["XS","S","M","L","XL","XXL","One size",...waistSizes];
const p=(id,name,category,price,color,tile,stock,tag="New")=>({id,name,category,price:price*100,color,tile,image:"assets/catalog.webp",sizes:category==="Accessories"?["One size"]:["S","M","L","XL"],stock:category==="Accessories"?{"One size":stock}:{S:stock,M:stock,L:stock,XL:stock},description:"An easy-to-style statement piece from the ZOO sample collection. Designed for a relaxed everyday look.",status:"published",featured:true,tag,updatedAt:Date.now()});
export const DEMO_PRODUCTS=[
p("zoo-001","Washed Black Oversized Tee","T-shirts",799,"Washed Black",0,18),
p("zoo-002","Bone Essential Tee","T-shirts",699,"Bone",1,14,"Essential"),
p("zoo-003","Ash Studio Hoodie","Hoodies",1499,"Ash Grey",2,11),
p("zoo-004","Utility Wide-Leg Cargo","Bottoms",1299,"Black",3,9),
p("zoo-005","Olive Layer Overshirt","Shirts",1399,"Dark Olive",4,7),
p("zoo-006","Everyday Structured Cap","Accessories",499,"Black",5,20)];
const key="zoo-demo-v1";
const sampleOrder={id:"ZOO-DEMO-001",uid:"demo-sample",customer:{name:"Sample Customer",email:"sample@example.invalid",phone:"0000000000",address:"Sample address"},items:[{productId:"zoo-001",name:"Washed Black Oversized Tee",size:"M",qty:1,price:79900,image:"assets/catalog.webp",tile:0}],total:79900,status:"Confirmed",payment:"Pending",createdAt:Date.now()-86400000,history:[{status:"Placed",at:Date.now()-86400000},{status:"Confirmed",at:Date.now()-43200000}],emailStatus:"Not sent"};
function freshDemo(){return {published:structuredClone(DEFAULT_CONTENT),products:Object.fromEntries(DEMO_PRODUCTS.map(x=>[x.id,structuredClone(x)])),orders:{"ZOO-DEMO-001":sampleOrder},audit:[],media:{},revisions:{1:DEFAULT_CONTENT}}}
// Keep a single copy of each local fit photo across repeated demo publishes.
// Live store records already contain Cloudinary links.
function encodeDemo(data){
 const album=new Map();
 const revisions={};
 for(const [number,content] of Object.entries(data.revisions||{})){
  if(!content.fitGallery){revisions[number]=content;continue}
  const fitGallery=structuredClone(content.fitGallery);
  for(const kind of ["tees","shirts"])for(const item of fitGallery[kind].items){
   if(!item.image.startsWith("data:image/"))continue;
   if(!album.has(item.image))album.set(item.image,album.size);
   item.image=album.get(item.image);
  }
  revisions[number]={...content,fitGallery};
 }
 return JSON.stringify({...data,revisions,fitPhotos:[...album.keys()]});
}
function decodeDemo(raw){
 const data=JSON.parse(raw);
 if(data?.fitPhotos){
  for(const content of Object.values(data.revisions||{})){
   if(!content.fitGallery)continue;
   for(const kind of ["tees","shirts"])for(const item of content.fitGallery[kind].items){
    if(typeof item.image==="number")item.image=data.fitPhotos[item.image];
   }
  }
  delete data.fitPhotos;
 }
 return data;
}
export function readDemo(){try{let d=decodeDemo(localStorage.getItem(key));if(!d){d=freshDemo();localStorage.setItem(key,encodeDemo(d))}const needsSetup=!d.shopping;
prepareSamples(d);
if(needsSetup)localStorage.setItem(key,encodeDemo(d));
d.published=normalizeContent(d.published);return d}catch{return freshDemo()}}
function prepareSamples(d){
if(!d.shopping){
 d.shopping=true;d.reviews={};d.zones=["1","2","3","4","5","6","7","8"].map(prefix=>({prefix,min:prefix==="6"?2:4,max:prefix==="6"?4:7}));
 DEMO_PRODUCTS.forEach((item,i)=>{const p=d.products[item.id];if(p)p.fit=["Oversized","Regular","Relaxed","Wide leg","Regular","One size"][i]});
 const t=d.products["zoo-001"];
 if(t?.image==="assets/catalog.webp"&&t.color==="Washed Black"&&!d.products["zoo-007"]){
 const views=c=>({image:"assets/"+c+"-front.webp",tile:null,photos:{Back:"assets/"+c+"-back.webp",Side:"assets/"+c+"-side.webp",Fabric:"assets/"+c+"-fabric.webp"}});
 Object.assign(t,views("black"),{styleId:t.id});
 d.products["zoo-007"]={...t,id:"zoo-007",color:"Olive",name:"Olive Oversized Tee",stock:{S:6,M:0,L:7,XL:5},sizes:["S","M","L","XL"],featured:false,...views("olive")};
 }

}
const samples=[
 ["100% cotton jersey",240],["100% cotton jersey",200],["80% cotton, 20% polyester fleece",360],
 ["98% cotton, 2% elastane twill",260],["100% cotton twill",280],["100% cotton twill",250],["100% cotton jersey",240]
];
samples.forEach(([fabric,gsm],i)=>{
 const product=d.products["zoo-00"+(i+1)];
 if(product&&product.fabric===undefined)Object.assign(product,{fabric,gsm,care:i===5?"Spot clean with a damp cloth. Air dry.":"Wash inside out in cold water with similar colours. Line dry in shade. Do not bleach."});
});
}
let examplesCache;
function sampleProducts(){
 if(examplesCache)return examplesCache;
 const data=freshDemo();prepareSamples(data);
 for(const item of Object.values(data.products))item.previewOnly=true;
 examplesCache=data.products;return examplesCache;
}
function saveDemo(d){localStorage.setItem(key,encodeDemo(d));notifyDemo(d)}
let listener=()=>{},authListener=()=>{},unsubs=[];let demo=!(window.ZOO_CONFIG?.firebase?.apiKey&&window.ZOO_CONFIG?.firebase?.databaseURL);let api={},auth=null,db=null,functions=null,currentUser=null,role=null,remote={catalogLoading:true,published:DEFAULT_CONTENT,catalog:{},products:{},orders:{},media:{},audit:[],revisions:{}};
const cfg=window.ZOO_CONFIG||{};
let privateReady=false;
let disconnected=false;
const paused="Store updates are paused until the owner checks the database privacy settings.";
function requirePrivateStore(){
 if(disconnected||navigator.onLine===false)throw Error("You’re offline. Reconnect and try again. Your changes haven’t been sent.");
 if(!privateReady)throw Error(paused);
}
export function canSync(){return privateReady}
const adminSurface=!!window.ZOO_ADMIN;
let ownerMessage="";
export const ownerError=()=>ownerMessage;
const denied="This account does not have administrator access.";
const demoAuthKey=adminSurface?"zoo-admin-user":"zoo-user";
function notify(d){listener({...d,published:normalizeContent(d.published)})}
function notifyDemo(d){if(adminSurface&&currentUser?.role==="admin"){notify(d);return}notify({published:d.published,teeOptions:d.teeOptions||null,commerce:d.commerce||{},zones:d.zones||[],reviews:d.reviews||{},products:Object.fromEntries(Object.entries(d.products||{}).filter(([,p])=>p.status==="published")),orders:Object.fromEntries(Object.entries(d.orders||{}).filter(([,o])=>o.uid===currentUser?.uid)),media:{},audit:[],revisions:{}})}
function demoUser(){try{const u=JSON.parse(sessionStorage.getItem(demoAuthKey));if(!u||u.isAnonymous||adminSurface!== (u.role==="admin"))return null;return u}catch{return null}}
function setDemoUser(u){currentUser=u;if(u)sessionStorage.setItem(demoAuthKey,JSON.stringify(u));else sessionStorage.removeItem(demoAuthKey);authListener(u,u?.role||null);notifyDemo(readDemo())}
function getId(){return "ZOO-"+Date.now().toString(36).toUpperCase()+"-"+crypto.randomUUID().slice(0,6).toUpperCase()}
function audit(d,action,entity){d.audit=[{at:Date.now(),actor:currentUser?.email||"Demo",action,entity},...(d.audit||[])].slice(0,100)}
export async function init(onData,onAuth){listener=onData;authListener=onAuth;if(demo){currentUser=demoUser();onAuth(currentUser,currentUser?.role||null);notifyDemo(readDemo());window.addEventListener("storage",e=>{if(e.key===key||e.key===null)notifyDemo(readDemo())});return}
// Keep the notice outside both apps' render trees. A disconnect must not
// replace an open admin editor, checkout form or Tee Lab design.
const notice=document.createElement("div");
notice.className="connection-notice";
notice.setAttribute("role","status");
notice.hidden=true;
document.body.append(notice);
let connected=null;
function showConnection(){
 disconnected=navigator.onLine===false||connected===false;
 notice.hidden=!disconnected;
 notice.textContent=disconnected?"Connection lost. Reconnecting… Wait before placing orders or saving changes.":"";
}
window.addEventListener("offline",showConnection);
window.addEventListener("online",showConnection);
showConnection();
if(navigator.onLine===false)await new Promise(resolve=>window.addEventListener("online",resolve,{once:true}));
[api]=await Promise.all([import("./firebase-web.js"),loadEnterprise(cfg)]);
({auth,db,functions}=connectFirebase(api,cfg,adminSurface));
if(adminSurface)await api.setPersistence(auth,api.browserSessionPersistence);
const issues=new Set();
let generation=0;
const report=()=>{
 const staff=adminSurface&&role==="admin";
 const samples=!adminSurface&&!Object.keys(remote.catalog).length;
 const teeOrders=Object.fromEntries(Object.entries(remote.teeOrders||{}).map(([id,t])=>[id,teeRecord(id,t)]));
 notify({...remote,orders:{...remote.orders,...teeOrders},products:staff?remote.products:samples?sampleProducts():remote.catalog,
  catalogPreview:samples,connectionWarning:issues.has("privacy")?(adminSurface?paused:"Sample collection · Orders and account syncing are paused during setup."):issues.size?"Some shop information is unavailable. Please refresh or try again later.":""});
};
const subscribe=(path,prop,transform=v=>v||{},privateSession=null)=>api.onValue(typeof path==="string"?api.ref(db,path):path,snap=>{
 if(privateSession!==null&&privateSession!==generation)return;
 issues.delete(prop);
 remote[prop]=transform(snap.val());
 report();
},()=>{
 if(privateSession!==null&&privateSession!==generation)return;
 remote[prop]=transform(null);
 issues.add(prop);
 report();
});
let timeout;
// Start only the public listing with the rules probes, on the same App
// Check-enabled connection. Buffer the snapshot until both probes succeed.
let pendingCatalog=null;
function applyCatalog(catalog){
 if(!privateReady){pendingCatalog={catalog};return}
 clearTimeout(timeout);
 remote.catalogLoading=false;
 remote.catalog=catalog||{};
 if(catalog===undefined)issues.add("catalog");
 else{
  issues.delete("catalog");
  if(!adminSurface){
   const sample=!Object.keys(remote.catalog).length;
   rememberCatalog(cfg.firebase.projectId,sample?sampleProducts():remote.catalog,sample);
  }
 }
 report();
}
let privacy,verifying=false;
async function verifyStore(){
 verifying=true;
 const stopCatalog=api.onValue(api.ref(db,"store/catalog"),
  snap=>applyCatalog(snap.val()),()=>applyCatalog(undefined));
 const ok=await checkSdkPrivacy(api,db);
 verifying=false;
 privateReady=ok;
 if(!ok){
  stopCatalog();pendingCatalog=null;
  issues.add("privacy");remote.catalogLoading=false;report();return;
 }
 issues.delete("privacy");
 timeout=setTimeout(()=>{
 if(remote.catalogLoading){remote.catalogLoading=false;issues.add("catalog");report()}
},5000);
subscribe("teeOptions","teeOptions",v=>v);
subscribe("store/published","published",v=>normalizeContent(v));
subscribe("store/commerce","commerce");
subscribe("store/zones","zones");
subscribe("store/reviews","reviews");
 if(pendingCatalog)applyCatalog(pendingCatalog.catalog);
 pendingCatalog=null;
}
privacy=verifyStore();
async function resume(){
 if(verifying||disconnected)return;
 if(!privateReady){
  remote.catalogLoading=true;
  privacy=verifyStore();
  await privacy;
  if(!privateReady)return;
  if(auth.currentUser)await syncAuth(auth.currentUser);
 }else if(issues.has("auth")&&auth.currentUser)await syncAuth(auth.currentUser);
}
api.onValue(api.ref(db,".info/connected"),snapshot=>{
 const wasOffline=connected===false;
 // The first false is the SDK's initial value while opening the socket.
 if(snapshot.val()===true)connected=true;
 else if(connected!==null)connected=false;
 showConnection();
 if(connected&&(wasOffline||issues.has("privacy")||issues.has("auth")))resume();
});
window.addEventListener("online",resume);
api.onAuthStateChanged(auth,syncAuth);
async function syncAuth(u){
 const session=++generation;
 unsubs.forEach(stop=>stop());unsubs=[];
 currentUser=null;role=null;
 remote.teeOrders={};remote.orders={};remote.products={};remote.media={};remote.audit=[];remote.revisions={};
 for(const prop of ["orders","products","media","audit","revisions","auth"])issues.delete(prop);
 if(u?.isAnonymous){await api.signOut(auth);return}
 if(u){
  let token;
  try{token=await u.getIdTokenResult(true)}
  catch{
   if(session===generation){issues.add("auth");authListener(null,null);report()}
   return;
  }
  await privacy;
  if(session!==generation||auth.currentUser?.uid!==u.uid)return;
  const owner=isOwner(token.claims);
  if(adminSurface&&!owner){
   ownerMessage=denied;
   authListener(null,null);
   await api.signOut(auth);
   return;
  }
  ownerMessage="";
  currentUser=u;role=owner?"admin":"customer";
  if(!privateReady){authListener(u,role);report();return}
  const watch=(path,prop,transform)=>unsubs.push(subscribe("store/"+path,prop,transform,session));
  const tees=api.ref(db,"teeOrders");
  if(adminSurface||role!=="admin")unsubs.push(subscribe(adminSurface?tees:api.query(tees,api.orderByChild("uid"),api.equalTo(u.uid)),"teeOrders",v=>v||{},session));
  if(role==="admin"&&adminSurface){
   watch("products","products");watch("orders","orders");watch("media","media");
   watch("audit","audit",v=>Object.values(v||{}).sort((a,b)=>b.at-a.at));watch("revisions","revisions");
  }else if(!adminSurface)watch("customerOrders/"+u.uid,"orders");
 }
 authListener(u,role);report();
}
}
export const isDemo=()=>demo;
export const hasAuthenticator=()=>!demo&&currentUser&&api.multiFactor(currentUser).enrolledFactors.some(f=>f.factorId==="totp");
export async function enrollAuthenticator(){
 if(demo||!adminSurface||role!=="admin"||!currentUser)throw Error("Sign in as the store owner.");
 const {enroll}=await import("./owner-security.js");
 await enroll(api,auth,currentUser);
}
export async function signIn(email,password,name,register=false){
 if(adminSurface&&register)throw Error("Staff accounts must be approved by the store owner.");
 email=email.trim();
 if(adminSurface){
  ownerMessage="";
  if(email!=="admin"||!password)throw Error("Check your username and password.");
  if(demo){
   if(!["localhost","127.0.0.1","[::1]"].includes(window.location?.hostname))throw Error("Store sign-in is unavailable. Please check the site configuration.");
   const res=await fetch("/demo/owner",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:email,password}),redirect:"error"});
   if(res.status===503)throw Error("Set a local preview password before signing in.");
   if(!res.ok||(await res.json()).ok!==true)throw Error("Check your username and password.");
   setDemoUser({uid:"demo-admin",displayName:"Demo owner",email:"owner@zoo.demo",role:"admin"});
   return;
  }
  email=ownerEmail;
 }
 if(demo){
  setDemoUser({uid:"demo-"+email.toLowerCase().replace(/[^a-z0-9]/g,"_"),email,displayName:name||email.split("@")[0],role:"customer"});return;
 }
 try{
  if(register){
   const cr=await api.createUserWithEmailAndPassword(auth,email,password);
   if(name.trim())await api.updateProfile(cr.user,{displayName:name.trim().slice(0,100)});
  }else await api.signInWithEmailAndPassword(auth,email,password);
 }catch(e){
  if(adminSurface&&e.code==="auth/multi-factor-auth-required"){
   const {finishLogin}=await import("./owner-security.js");
   return finishLogin(api,auth,e);
  }
  if(adminSurface&&["auth/invalid-credential","auth/invalid-login-credentials","auth/wrong-password","auth/user-not-found"].includes(e.code))throw Error("Check your username and password.");
  throw authError(e);
 }
}
export async function signInGoogle(){
 if(adminSurface)throw Error("Use your admin username and password to sign in.");
 if(demo||!auth)throw Error("Google sign-in is unavailable right now.");
 ownerMessage="";
 try{await googleLogin(api,auth)}catch(e){throw authError(e)}
}
export function watchShopping(kind,guest,receive,problem){
 if(!["bag","wishlist"].includes(kind)||!privateReady||demo||adminSurface||!currentUser)return ()=>{};
 const uid=currentUser.uid,ref=api.ref(db,"shopping/"+uid+"/"+kind);
 let active=true,stop;
 const start=async()=>{
  if(guest.length)await api.runTransaction(ref,current=>mergeList(current,guest,kind));
  if(!active||currentUser?.uid!==uid)return;
  stop=api.onValue(ref,snapshot=>{
   if(active&&currentUser?.uid===uid)receive(cleanList(snapshot.val(),kind));
  },problem);
 };
 start().catch(()=>{if(active)problem()});
 return ()=>{active=false;stop?.()};
}
export function saveShopping(kind,items){
 if(!["bag","wishlist"].includes(kind)||!privateReady||demo||adminSurface||!currentUser)return Promise.resolve();
 const list=cleanList(items,kind);
 return api.set(api.ref(db,"shopping/"+currentUser.uid+"/"+kind),list.length?list:null);
}
// An edit from another tab may have reached Firebase before the local
// listener. Compare inside the transaction so newer bag contents survive.
export async function clearOrderedBag(uid,items){
 if(!privateReady||adminSurface||uid!==currentUser?.uid)return;
 const ref=api.ref(db,"shopping/"+uid+"/bag");
 await api.runTransaction(ref,current=>{
  if(uid!==currentUser?.uid)return;
  const bag=cleanList(current,"bag");
  if(bagAfterOrder(false,items,bag)!==bag)return null;
 },{applyLocally:false});
}
export async function publishTeeOptions(next){
 if(!adminSurface||(!demo?role:currentUser?.role)!=="admin")throw Error("Administrator access required.");
 const stale="Tee Lab has changed. Reload the editor before publishing.";
 if(demo){
  const d=readDemo();
  if((d.teeOptions?.revision||0)!==next.revision-1)throw Error(stale);
  d.teeOptions=next;saveDemo(d);return;
 }
 requirePrivateStore();
 const ref=api.ref(db,"teeOptions");
 await api.get(ref);
 const result=await api.runTransaction(ref,old=>((old?.revision||0)===next.revision-1?next:undefined),{applyLocally:false});
 if(!result.committed)throw Error(stale);
}
export async function orderTee(design,f){
 if(!currentUser||adminSurface||currentUser.isAnonymous||role==="admin"||currentUser.role==="admin")throw Error("Sign in as a customer.");
 const {id,...print}=design;
 const t={...print,uid:currentUser.uid,email:currentUser.email,name:f.name.trim(),address:f.address.trim(),phone:f.phone.trim(),pin:f.pin.trim(),createdAt:Date.now()};
 if(!t.name||!t.address||!/^\+?[0-9 ()-]{7,20}$/.test(t.phone)||!/^\d{7,15}$/.test(t.phone.replace(/\D/g,""))||!(/^[1-9]\d{5}$/).test(t.pin))throw Error("Enter your name, delivery address, phone and six-digit PIN.");
 const d=demo?readDemo():remote;
 checkTee(t,teeOptions(d.teeOptions,demo));
 if(Object.keys(d.zones||{}).length)delivery(t.pin,d.zones);
 if(demo){
  if(d.orders[id]?.uid===t.uid)return d.orders[id];
  d.orders[id]=teeRecord(id,t);
  audit(d,"Custom T-shirt ordered",id);saveDemo(d);return d.orders[id];
 }
 requirePrivateStore();
 const dest=api.ref(db,"teeOrders/"+id);
 try{
  const timestamp={".sv":"timestamp"};
  await api.update(api.ref(db),{
   ["teeOrders/"+id]:{...t,createdAt:timestamp},
   ["teeCooldown/"+t.uid]:{id,at:timestamp}
  });
 }catch{
  // A retry after a lost response must never create a second order.
  const existing=await api.get(dest).catch(()=>null);
  if(existing?.val()?.uid===t.uid)return teeRecord(id,existing.val());
  throw Error("Order not confirmed. Check My orders and wait 30 seconds before retrying this design.");
 }
 return teeRecord(id,t);
}
async function updateTee(id,patch){
 requirePrivateStore();
 if(role!=="admin"||!STATUS.includes(patch.status)||!["Paid","Pending","Refunded"].includes(patch.payment))throw Error("Invalid order update.");
 const dest=api.ref(db,"teeOrders/"+id+"/progress");
 const original=remote.teeOrders?.[id];
 if(!original)throw Error("Order not found.");
 const result=await api.runTransaction(dest,progress=>{
  const o=teeRecord(id,{...original,progress});
  if(patch.expectedUpdatedAt!==(o.updatedAt||o.createdAt)||o.status!==patch.expectedStatus)return;
  const history=Object.values(o.history);
  const updatedAt=Math.max(Date.now(),patch.expectedUpdatedAt+1);
  if(o.status!==patch.status){
   if(["Delivered","Cancelled"].includes(o.status))return;
   history.push({status:patch.status,at:updatedAt});
  }
  const {status,payment,paymentRef,carrier,trackingNumber,trackingUrl}=patch;
  return {status,payment,paymentRef,carrier,trackingNumber,trackingUrl,history,updatedAt};
 },{applyLocally:false});
 if(!result.committed)throw Error("Order changed. Reopen it and try again.");
}
export async function signOut(){if(demo)setDemoUser(null);else await api.signOut(auth)}
const call=async(name,data)=>{
 requirePrivateStore();
 try{return (await api.httpsCallable(functions,name,{timeout:30000})(data)).data}
 catch(e){
  if(["functions/internal","functions/unavailable","functions/deadline-exceeded","functions/unknown"].includes(e.code)){
   if(name==="placeOrder"){
    const confirmed=Object.values(remote.orders).find(o=>o.uid===currentUser?.uid&&o.requestId===data.requestId);
    if(confirmed)return confirmed;
    throw Error("Order not confirmed. Check My orders or retry this checkout in the same tab.");
   }
   throw Error("Save not confirmed. Check the latest details after reconnecting before trying again.");
  }
  if(e.code==="functions/not-found")throw Error("This action is currently unavailable.");
  throw e;
 }
};
export async function placeOrder(customer,cart,requestId){if(!currentUser||currentUser.isAnonymous||adminSurface||currentUser.role==="admin"||role==="admin")throw Error("Sign in as a customer first.");if(!demo)return call("placeOrder",{customer,cart,requestId});const d=readDemo();const previous=Object.values(d.orders).find(o=>o.uid===currentUser.uid&&o.requestId===requestId);if(previous)return previous;if(customer.pin!=null)delivery(customer.pin,d.zones);const items=reserveStock(d.products,cart);
const totals=quote(d.products,cart,d.commerce,customer.coupon);
if(customer.expectedTotal!=null&&customer.expectedTotal!==totals.total)throw Error("Price changed. Check your bag again.");
const order={id:getId(),uid:currentUser.uid,customer:{...customer,email:currentUser.email},items,...totals,status:"Placed",payment:"Pending",createdAt:Date.now(),history:[{status:"Placed",at:Date.now()}],emailStatus:"Not sent",requestId};d.orders[order.id]=order;audit(d,"Order placed",order.id);saveDemo(d);return order}
export async function saveProduct(product){product={...product,...productExtras(product)};if(!adminSurface||(demo&&currentUser?.role!=="admin"))throw Error("Administrator access required.");if(!demo)return call("saveProduct",{product});const d=readDemo();const old=d.products[product.id];if(old&&old.updatedAt!==product.expectedUpdatedAt)throw Error("Product or inventory changed. Reopen the editor before saving.");if(!old&&product.expectedUpdatedAt!==null)throw Error("Product no longer exists.");const clean={...product,updatedAt:Math.max(Date.now(),(old?.updatedAt||0)+1),sizeGuide:cleanGuide(product.sizeGuide,product.sizes,product.category)};delete clean.expectedUpdatedAt;d.products[product.id]=clean;audit(d,"Product saved",product.id);saveDemo(d)}
export async function changeOrder(id,patch){if(!adminSurface||(demo&&currentUser?.role!=="admin"))throw Error("Administrator access required.");if(!demo&&id.startsWith("TEE-"))return updateTee(id,patch);if(!demo)return call("updateOrder",{id,patch});if(!STATUS.includes(patch.status)||!["Pending","Paid","Refunded"].includes(patch.payment))throw Error("Invalid order update.");const d=readDemo(),o=d.orders[id];if(!o)throw Error("Order not found");if(patch.expectedStatus&&patch.expectedStatus!==o.status)throw Error("Order changed. Please reopen it.");if(patch.expectedUpdatedAt!==undefined&&patch.expectedUpdatedAt!==(o.updatedAt||o.createdAt||0))throw Error("Order details changed. Please reopen it.");if(patch.status&&patch.status!==o.status){if(o.status==="Cancelled"||o.status==="Delivered")throw Error("Completed orders cannot be reopened.");if(patch.status==="Cancelled"&&!o.tee)restoreStock(d.products,o.items);o.history.push({status:patch.status,at:Date.now()})}Object.assign(o,{updatedAt:Math.max(Date.now(),(o.updatedAt||o.createdAt||0)+1),status:patch.status,payment:patch.payment,paymentRef:String(patch.paymentRef||"").slice(0,120),carrier:String(patch.carrier||"").slice(0,100),trackingNumber:String(patch.trackingNumber||"").slice(0,120),trackingUrl:trackingLink(patch.trackingUrl)});audit(d,"Order updated",id);saveDemo(d)}
export async function publishContent(content,expected){if(!adminSurface||(demo&&currentUser?.role!=="admin"))throw Error("Administrator access required.");if(!demo)return call("publishContent",{content,expected});const d=readDemo();if(d.published.revision!==expected)throw Error("Published content changed. Reload the revision before publishing.");d.published={...validateContent(content,{allowData:true}),revision:expected+1};d.revisions??={};d.revisions[expected+1]=d.published;audit(d,"Website published","Revision "+(expected+1));saveDemo(d);return d.published}
export async function uploadMedia(file,alt){if(!adminSurface||(demo&&currentUser?.role!=="admin"))throw Error("Administrator access required.");if(!file||!/^image\/(jpeg|png|gif|webp)$/.test(file.type)||!file.size||file.size>8*1024*1024)throw Error("Choose a JPG, PNG, GIF or WebP up to 8 MB.");if(demo){if(file.size>500*1024)throw Error("Demo uploads are limited to 500 KB of browser storage. Connect Cloudinary for full uploads.");const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});const d=readDemo();const asset={id:crypto.randomUUID(),url,alt,createdAt:Date.now()};d.media[asset.id]=asset;saveDemo(d);return asset}
if(cfg.cloudinary?.uploadPath){
 requirePrivateStore();
 if(role!=="admin"||!currentUser)throw Error("Sign in with an admin account.");
 const token=await currentUser.getIdToken();
 const form=new FormData();form.set("file",file);
 const response=await fetch(cfg.cloudinary.uploadPath,{method:"POST",headers:{Authorization:"Bearer "+token},body:form,redirect:"error"});
 const item=await response.json().catch(()=>null);
 if(!response.ok||!item)throw Error(item?.error||"The photo could not be uploaded.");
 if(!/^[a-f0-9-]{36}$/.test(item.id)||!item.url?.startsWith("https://res.cloudinary.com/"+cfg.cloudinary.cloudName+"/image/upload/"))throw Error("Unexpected photo response.");
 const record={id:item.id,publicId:item.publicId,url:item.url,alt:String(alt||"Product photo").trim().slice(0,150)||"Product photo",size:item.size,createdAt:item.createdAt};
 try{await api.set(api.ref(db,"store/media/"+item.id),record)}
 catch{throw Error("The photo was uploaded but the library could not save it. Check database permissions.")}
 return record;
}
const s=await call("signUpload",{});const f=new FormData();f.append("file",file);for(const k of ["timestamp","api_key","signature","folder"])f.append(k,s[k]);const r=await fetch("https://api.cloudinary.com/v1_1/"+encodeURIComponent(s.cloudName)+"/image/upload",{method:"POST",body:f});const j=await r.json();if(!r.ok)throw Error(j.error?.message||"Upload failed");return call("registerMedia",{publicId:j.public_id,url:j.secure_url,alt,size:j.bytes})}
export async function sendInvoice(id){if(!adminSurface||(demo&&currentUser?.role!=="admin"))throw Error("Administrator access required.");if(!demo)return call("sendInvoice",{id});throw Error("Demo only: connect Firebase Functions and EmailJS to send a real invoice. Use Print invoice for a local copy.")}
export async function resetDemo(){if(!adminSurface||(demo&&currentUser?.role!=="admin"))throw Error("Administrator access required.");if(!demo)throw Error("Live records cannot be reset here.");localStorage.removeItem(key);notifyDemo(readDemo())}

// Keep existing product and page references intact. Built-in photos need a
// marker because their files are bundled with the shop.
export async function removeMedia(id){
 if(!adminSurface||(demo&&currentUser?.role!=="admin"))throw Error("Administrator access required.");
 if(typeof id!=="string"||!/^[a-zA-Z0-9_-]{2,80}$/.test(id))throw Error("Invalid photo.");
 if(!demo)return call("removeMedia",{id});
 const d=readDemo();
 d.media??={};
 if(["hero","logo","catalog"].includes(id))d.media[id]={id,removed:true};
 else if(Object.hasOwn(d.media,id))delete d.media[id];
 else return;
 audit(d,"Photo removed",id);
 saveDemo(d);
}

// Only the bundled demo catalogue gets example measurements, including
// products already stored in a browser from an earlier demo.
const examples=[
 {size:"S",chest:"34-36",waist:"28-30",hips:"36-38",length:"27"},
 {size:"M",chest:"38-40",waist:"32-34",hips:"40-42",length:"28"},
 {size:"L",chest:"42-44",waist:"36-38",hips:"44-46",length:"29"},
 {size:"XL",chest:"46-48",waist:"40-42",hips:"48-50",length:"30"}
];
export function guideFor(product){
 if(!product)return null;
 if(product.sizeGuide!==undefined)return cleanGuide(product.sizeGuide,product.sizes,product.category);
 if((!demo&&!product.previewOnly)||!(product.id==="zoo-007"||DEMO_PRODUCTS.some(p=>p.id===product.id))||product.category==="Accessories")return null;
 const rows=examples.filter(r=>product.sizes.includes(r.size));
 return cleanGuide({unit:"in",sizes:rows},product.sizes,product.category);
}
export async function saveZones(rows){
 if(!adminSurface||(demo&&currentUser?.role!=="admin"))throw Error("Administrator access required.");
 const zones=zonesData(rows);
 if(!demo)return call("setZones",{zones});
 const d=readDemo();d.zones=zones;saveDemo(d);
}
export async function review(productId,details,image){
 const clean=reviewData(details);
 if(!demo)return call("submitReview",{productId,...clean,image});
 const d=readDemo();
 if(d.products[productId]?.status!=="published")throw Error("Product unavailable.");
 d.reviews[productId]??={};d.reviews[productId][crypto.randomUUID()]={...clean,image};saveDemo(d);
}
export async function business(action,payload){
 if(!currentUser||currentUser.isAnonymous)throw Error("Sign in to continue.");
 if(!demo)return call("business",{action,payload});
 const d=readDemo();
 applyBusiness(d,action,payload,currentUser.uid,adminSurface&&currentUser.role==="admin",Date.now(),true);
 audit(d,({rail:"New collection published",lookbook:"Lookbook saved",combo:"Combo settings saved",receive:"Exchange received",request:"Request received",decide:"Request reviewed",deal:"Promotion saved",pause:"Promotion updated",remove:"Promotion removed",import:"Products imported",shipping:"Shipping saved"})[action],payload.id||(payload.rows?payload.rows.length+" drafts":"Settings"));
 saveDemo(d);
}

export async function resetPassword(email){
 if(demo)return false;
 try{await api.sendPasswordResetEmail(auth,email.trim())}
 catch(e){
  if(e.code==="auth/too-many-requests")throw Error("Please wait before requesting another link.");
  if(e.code!=="auth/user-not-found")throw Error("Couldn’t request a reset link. Check your email and try again.");
 }
 return true;
}
function bookOwner(){
 if(adminSurface||!currentUser||currentUser.isAnonymous||role==="admin")throw Error("Sign in as a customer to manage addresses.");
 return currentUser.uid;
}
export async function addresses(){
 const uid=bookOwner();
 if(demo)return JSON.parse(localStorage.getItem("zoo-book-"+currentUser.email.toLowerCase())||"{}");
 requirePrivateStore();
 return (await api.get(api.ref(db,"addresses/"+uid))).val()||{};
}
export async function editAddress(action,id,fields={}){
 bookOwner();
 if(!demo)return call("editAddress",{action,id,fields});
 const key="zoo-book-"+currentUser.email.toLowerCase();
 const next=changeBook(await addresses(),action,id,fields);
 localStorage.setItem(key,JSON.stringify(next));
 return next;
}
