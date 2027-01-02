import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {changeBook,searchProducts,outfit,productExtras,trackingLink} from "../web/customer-tools.mjs";
import {comparison,carePanel,productLink,shareProduct,suggestions,resetForm,savedAddresses} from "../web/customer-ui.js";
import {directPurchase,checkoutItems,bagAfterOrder} from "../web/checkout-items.mjs";
import {shopperOrder} from "../web/order-controls.js";
import {quote} from "../web/commerce.mjs";
import {money} from "../web/ui.js";
import {collections,recentViews} from "../web/recommendations.js";
import {garmentMotion,lettering} from "../web/tee-fabric.js";
import {artworkHistory,drawPhoto,newLayer,position} from "../web/tee-art.js";
import {torso,sleeveUV,sleevePoint} from "../web/tee-garment.js";
import {teePreview,checkTee,teeOptions} from "../web/tee-options.js";
{
 const calls=[];
 const ctx={translate(){},rotate(){},scale(){},beginPath(){},arc(){},clip(){calls.push("clip")},drawImage(...args){calls.push(args)}};
 const side={photo:newLayer(),type:newLayer(),img:{width:900,height:500},aspect:1.5};
 const history=artworkHistory();
 history.record(side);
 Object.assign(side.photo,{mask:"Circle",crop:200,focusX:100,focusY:0,opacity:65,flipX:true});
 drawPhoto(ctx,side);
 assert.equal(ctx.globalAlpha,.65);
 assert.equal(calls[0],"clip");
 assert.deepEqual(calls[1].slice(1,5),[650,0,250,250]);
 history.record(side,"drag");
 side.photo.x=25;
 history.record(side,"drag");
 side.photo.x=10;
 history.restore(side,false);
 assert.equal(side.photo.x,50);
 assert.equal(side.photo.mask,"Circle");
 history.restore(side,false);
 assert.equal(side.photo.mask,"Original");
 history.restore(side,true);
 assert.equal(side.photo.flipX,true);
 history.record(side);
 assert.equal(history.canRedo,false);
 for(const aspect of [1,1.5])for(const rotation of [-180,-90,-45,0,45,90,180]){
   const pose={...newLayer(),x:100,y:0,size:125,rotation};
   position(ctx,pose,550,550,aspect);
   assert.ok(pose.box.dx>0 && pose.box.dy>0);
   assert.ok(pose.box.x<=919 && pose.box.y>=140);
 }
 for (const face of [-1,1])for(let i=0;i<=100;i++){
   const p=torso(i/100,0,face);
   assert.ok(p.every(Number.isFinite));
   assert.ok(p[1]>torso(i/100,1,face)[1]);
 }
 for(const sign of [-1,1]){
   const uv=(u,v)=>{
     const [x,y]=sleevePoint(sign,1,u,v);
     return sleeveUV(x,y,sign);
   };
   // The artwork must fit between the four edges of each sleeve.
   for(let i=0;i<=100;i++){
     for(const [u,v] of [[0,i/100],[1,i/100],[i/100,0],[i/100,1]]){
       const [x,y]=uv(u,v);
       assert.ok(x<.10||x>.90||y<.08||y>.87);
     }
   }
   // The square print sheet projects at equal scale on both axes, with
   // positive orientation so lettering reads correctly on either arm.
   const [x,y]=sleevePoint(sign,1,.4,.6);
   const [u0,v0]=sleeveUV(x,y,sign);
   const [ux,vx]=sleeveUV(x+.1,y,sign);
   const [uy,vy]=sleeveUV(x,y+.1,sign);
   assert.ok(Math.abs(u0-.5)<.05&&Math.abs(v0-.5)<.05);
   assert.ok((ux-u0)*(vy-v0)-(uy-u0)*(vx-v0)>0);
   assert.ok(Math.abs(Math.hypot(ux-u0,vx-v0)-Math.hypot(uy-u0,vy-v0))<1e-8);
 }
 for(const y of [0,100]){
   const pose={...newLayer(y),rotation:45,size:125};
   const scales=[];
   position({...ctx,scale:(x,y)=>scales.push([x,y])},pose,550,550,1.5);
   const half=550*Math.SQRT2*scales[0][1]/2;
   assert.ok(pose.box.y-half>=174-1e-8&&pose.box.y+half<=940+1e-8);
 }
 console.log("PASS: garment contours, sleeve orientation, collar clearance, photo cropping, rotated bounds, undo, redo and drag grouping.");
}
{
 const points={array:new Float32Array([0,1.3,0, .9,-1.42,.1])};
 const shirt={children:[{geometry:{getAttribute:()=>points,computeVertexNormals(){}}}]};
 const motion=garmentMotion(shirt,false);
 motion.set("Linen",1);
 const rest=points.array.slice();
 assert.ok(motion.step(.03,.16));
 assert.notEqual(points.array[3],rest[3]);
 assert.deepEqual(points.array.slice(0,3),rest.slice(0,3));
 for(let i=0;i<180;i++)motion.step(.016,0);
 assert.deepEqual(points.array,rest);
 assert.equal(garmentMotion(shirt,true).step(.03,.25),false);
 const letters=[],ctx={save(){},restore(){},translate(){},rotate(){},scale(){},measureText:()=>({width:90}),fillText:c=>letters.push(c)};
 lettering(ctx,"ZOO",85).paint();
 assert.deepEqual(letters,["Z","O","O"]);
 const order={front:"data:image/jpeg;base64,AAAA",frontPrint:"data:image/webp;base64,AAAA",embroidery:{front:true},price:89900};
 assert.match(teePreview(order,true),/front-embroidery.webp/);
 assert.doesNotMatch(teePreview(order),/download=/);
 assert.throws(()=>checkTee(order,{...teeOptions(null,true),embroidery:false}),/embroidery/);
 console.log("PASS: fabric movement and settling, reduced motion, curved lettering and embroidery fulfilment.");
}
import {cardSource,cardImages} from "../web/storefront.js";
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
globalThis.localStorage=memory();globalThis.sessionStorage=memory();
globalThis.window={ZOO_CONFIG:{firebase:null},ZOO_ADMIN:false,addEventListener(){}};
globalThis.location=new URL("https://test.invalid/index.html?preview=1#shop");
const store=await import("../web/data.js?customer-tests");
let state;
await store.init(s=>state=s,()=>{});
const catalog=Object.values(state.products),tee=state.products["zoo-001"],bone=state.products["zoo-002"],olive=state.products["zoo-007"];
{
 const viewed=recentViews("alice",tee.id);
 assert.deepEqual(recentViews("bob"),[]);
 assert.deepEqual(recentViews("alice",tee.id),viewed);
 assert.deepEqual(recentViews("alice",null),[]);
 const copy=(id,fields)=>({...tee,id,styleId:id,...fields});
 const options=[tee,olive,copy("sold",{stock:{}}),copy("hidden",{status:"draft"}),
  copy("future",{releaseAt:Date.now()+60000}),copy("duplicate",{styleId:olive.styleId})];
 assert.deepEqual(collections(options,{}),{history:[],picks:[]});
 const {picks,history}=collections(options,{recent:viewed});
 assert.deepEqual(history,[tee]);
 assert.equal(picks.length,1);
 assert.equal(picks[0].styleId,olive.styleId);
 assert.deepEqual(collections([tee,olive],{bag:[tee],wishes:[olive]}).picks,[]);
 assert.deepEqual(collections([tee,olive],{orders:[{items:[{productId:tee.id}]}]}).picks,[olive]);
 const url="https://res.cloudinary.com/sample/image/upload/v123/catalog/tee.webp";
 assert.match(cardSource(url),/srcset=.*w_320.*w_960/);
 assert.doesNotMatch(cardSource(url+"?signed=1"),/srcset/);
 assert.match(cardImages({image:tee.image,photos:{Back:url}}),/alt-view.*data-src=/);
 console.log("PASS: private recent views, in-stock recommendations, responsive images and deferred hover photos.");
}
assert.equal(searchProducts(catalog,"Black T shirt")[0].id,tee.id);
assert.equal(searchProducts(catalog,"olive oversize")[0].id,olive.id);
assert.deepEqual(searchProducts(catalog,"no such item"),[]);
const results=suggestions([tee],p=>money(p.price));
assert.match(results,/₹799/);
assert.match(results,/background-image/);
assert.match(results,/role="option"/);
assert.equal(productLink(olive),"https://test.invalid/index.html#product/zoo-007");
assert.match(shareProduct(olive),/https:\/\/wa.me\/\?text=.*%23product%2Fzoo-007/);
const looks=outfit(tee,catalog);
assert.deepEqual(looks.map(x=>x.category),["Bottoms","Shirts","Accessories"]);
assert.ok(!outfit(tee,catalog.map(x=>x.category==="Shirts"?{...x,stock:{}}:x)).some(x=>x.category==="Shirts"));
assert.ok(!outfit(tee,catalog.map(x=>x.category==="Bottoms"?{...x,releaseAt:Date.now()+100000}:x)).some(x=>x.category==="Bottoms"));
assert.throws(()=>productExtras({gsm:-1}),/GSM/);
assert.throws(()=>productExtras({id:tee.id,completeWith:[tee.id]}),/other products/);
assert.throws(()=>productExtras({completeWith:catalog.slice(-4).map(x=>x.id)}),/three/);
assert.doesNotMatch(carePanel({care:"<b>Wash</b>"}),/<b>Wash/);
const compare=comparison([tee,bone],store.guideFor,p=>money(p.price),{[tee.id]:"M",[bone.id]:"S"});
for(const s of ["₹799","₹699","Oversized","Regular","240 GSM","200 GSM","38-40 in","34-36 in"])assert.ok(compare.includes(s),s);
console.log("PASS: smart suggestions, product links, WhatsApp destination, outfits, size comparison and fabric information.");
const home=crypto.randomUUID(),work=crypto.randomUUID(),fields={name:"Test shopper",label:"Home",pin:"600001",address:"Example street",phone:"0000000000"};
await assert.rejects(store.addresses(),/customer/);
assert.equal(await store.resetPassword("sample@example.invalid"),false);
assert.match(resetForm(false,""),/Send reset link/);
assert.doesNotMatch(resetForm(true,""),/Send reset link/);
await store.signIn("shopper@example.invalid","","Test shopper",true);
let book=await store.editAddress("add",home,fields);
assert.equal(book[home].preferred,true);
book=await store.editAddress("add",work,{...fields,label:"Work",pin:"641001"});
assert.equal(Object.keys(book).length,2);
assert.equal(book[work].preferred,false);
book=await store.editAddress("default",work);
assert.equal(book[home].preferred,false);
assert.equal(book[work].preferred,true);
assert.ok(savedAddresses(book).indexOf("Work")<savedAddresses(book).indexOf("Home"));
book=await store.editAddress("edit",work,{...fields,label:"Studio"});
assert.equal(book[work].preferred,true);
assert.throws(()=>changeBook(book,"edit",work,{...fields,pin:"000000"}),/PIN/);
await store.signOut();await store.signIn("second@example.invalid","","Another shopper");
assert.deepEqual(await store.addresses(),{});
await store.signOut();await store.signIn("shopper@example.invalid","","Test shopper");
book=await store.editAddress("remove",work);
assert.equal(book[home].preferred,true);
assert.equal(book[work],undefined);
const rules=JSON.parse(await readFile("database.rules.json","utf8")).rules;
assert.match(rules.addresses.$uid[".read"],/auth.uid === \$uid/);
assert.equal(rules[".write"],false);
assert.equal(await readFile("functions/customer-tools.mjs","utf8"),await readFile("web/customer-tools.mjs","utf8"));
console.log("PASS: address isolation, defaults, editing, deletion and validation, demo recovery and shared Firebase code.");
const bag=[{id:tee.id,size:"M",qty:2}],direct=directPurchase(bone,"M",1);
assert.equal(checkoutItems(false,direct,bag),bag);
assert.deepEqual(checkoutItems(true,[],bag),[]);
assert.deepEqual(directPurchase(olive,"M",1),[]);
assert.deepEqual(directPurchase(tee,"M",999),[]);
const items=checkoutItems(true,direct,bag);
const expectedTotal=quote(state.products,items,state.commerce).total;
assert.equal(expectedTotal,bone.price);
const buyer={...fields,expectedTotal,email:"shopper@example.invalid"};
const order=await store.placeOrder(buyer,items,"test-order");
assert.equal(order.items.length,1);
assert.equal(order.items[0].productId,bone.id);
assert.equal(order.total,bone.price);
assert.equal(state.products[bone.id].stock.M,bone.stock.M-1);
assert.equal(state.products[tee.id].stock.M,tee.stock.M);
assert.equal(bagAfterOrder(true,items,bag),bag);
assert.equal(bagAfterOrder(true,items,items),items);
assert.deepEqual(bagAfterOrder(false,bag,bag),[]);
assert.equal((await store.placeOrder(buyer,items,"test-order")).id,order.id);
console.log("PASS: one-item Buy Now order, stock and total, duplicate prevention, preserved bag and ordinary bag checkout.");
window.ZOO_ADMIN=true;window.location={hostname:"localhost"};
const admin=await import("../web/data.js?admin-tests");
await admin.init(()=>{},()=>{});const originalFetch=globalThis.fetch;
globalThis.fetch=async()=>Response.json({ok:true});
await admin.signIn("admin",crypto.randomUUID());
globalThis.fetch=originalFetch;
await assert.rejects(admin.addresses(),/customer/);
const parent=admin.readDemo().products[tee.id];
await admin.saveProduct({...parent,expectedUpdatedAt:parent.updatedAt,updatedAt:Date.now(),completeWith:["zoo-006"],fabric:"Demo linen",care:"Dry flat",gsm:185,sizeGuide:store.guideFor(parent)});
const updated=store.readDemo().products[tee.id];
assert.match(carePanel(updated),/185 GSM/);
assert.match(carePanel(updated),/Dry flat/);
assert.deepEqual(outfit(updated,catalog).map(x=>x.id),["zoo-006"]);
for(const unsafe of ["http://example.invalid/x","javascript:alert(1)","https://user@shop.invalid/x"])assert.throws(()=>trackingLink(unsafe));
const patch={payment:"Pending",status:"Shipped",trackingNumber:"SAMPLE",carrier:"Example",trackingUrl:"https://carrier.invalid/track/SAMPLE"};
await admin.changeOrder(order.id,patch);
const shipped=store.readDemo().orders[order.id];
assert.match(shopperOrder(shipped,"tracking"),/href="https:\/\/carrier.invalid\/track\/SAMPLE"/);
assert.doesNotMatch(shopperOrder({...shipped,status:"Cancelled"},"tracking"),/Track with courier/);
console.log("PASS: linked product and outfit edits, courier links, cancellation and unsafe link handling.");
