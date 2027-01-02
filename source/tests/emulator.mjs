// Only talks to local emulators. Run with the demo-zoo-shop project.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {initializeApp,deleteApp} from "firebase/app";
import {getAuth,connectAuthEmulator,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithCredential,GoogleAuthProvider,signOut} from "firebase/auth";
import {checkPrivacy,checkSdkPrivacy} from "../web/firebase-session.mjs";
import * as database from "firebase/database";
import {quote} from "../functions/commerce.mjs";
const projectId="demo-zoo-shop",namespace=projectId+"-default-rtdb",databaseURL="https://"+namespace+".firebaseio.com";
const host="127.0.0.1:9007",authHost="127.0.0.1:9099";
const local="http://"+host;
Object.assign(process.env,{FIREBASE_AUTH_EMULATOR_HOST:authHost,FIREBASE_DATABASE_EMULATOR_HOST:host,GCLOUD_PROJECT:projectId,FIREBASE_CONFIG:JSON.stringify({projectId,databaseURL})});
const require=createRequire(new URL("../functions/index.js",import.meta.url));
const fn=require("./index.js"),admin=require("firebase-admin");
const client=initializeApp({projectId,apiKey:"demo-test",databaseURL});
const auth=getAuth(client);
connectAuthEmulator(auth,"http://"+authHost,{disableWarnings:true});
const tag=crypto.randomUUID(),email=tag+"@example.invalid";
const pass=crypto.randomUUID();
const read=(path,token="",body)=>fetch(local+"/"+path+".json?ns="+namespace+(token?"&auth="+encodeURIComponent(token):""),body===undefined?{}:{method:"PUT",body:JSON.stringify(body)});
try{
 const privacy=await checkPrivacy(local,(url,opts)=>fetch(url+"&ns="+namespace,opts));
 assert.equal(privacy,true);
 const clientDb=database.getDatabase(client);
 database.connectDatabaseEmulator(clientDb,"127.0.0.1",9007);
 assert.equal(await checkSdkPrivacy(database,clientDb),true);
 database.goOffline(clientDb);
 const customer=(await createUserWithEmailAndPassword(auth,email,pass)).user;
 const uid=customer.uid;
 await signOut(auth);
 const returning=(await signInWithEmailAndPassword(auth,email,pass)).user;
 assert.equal(returning.uid,uid);
 const cust=await returning.getIdToken();
 await signOut(auth);
 const staff=(await signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub:"user-"+tag,email:"zooclothingin@gmail.com",email_verified:true})))).user;
 const second=await staff.getIdToken();
 console.log("PASS: local email account, sign-out, return login and simulated Google account.");
 const bag="shopping/"+uid+"/bag",wishlist="shopping/"+uid+"/wishlist";
 const productId="tee-"+tag;
 const items=[{id:productId,size:"M",qty:2}];
 assert.equal((await read(bag)).status,401);
 assert.equal((await read(bag,cust,items)).status,200);
 assert.deepEqual(await (await read(bag,cust)).json(),items);
 assert.equal((await read(bag,second)).status,401);
 assert.equal((await read(bag,second,null)).status,401);
 assert.equal((await read(bag,cust,[{...items[0],qty:-3}])).status,401);
 assert.equal((await read(wishlist,cust,[{id:productId,size:"M"}])).status,200);
 assert.equal((await read(bag,cust,null)).status,200);
 assert.equal((await read("store/orders",cust)).status,401);
 assert.equal((await read("store/catalog")).status,200);
 assert.equal((await read("store/catalog/"+productId,cust,{price:1})).status,401);
 assert.equal((await read("addresses/"+uid,second)).status,401);
 assert.equal((await read("store/customerOrders/"+uid,second)).status,401);
 console.log("PASS: private shopping lists, cross-account isolation, private orders, catalogue protection and validation.");
 const otherGoogle=(await signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub:"other-"+tag,email:"other-"+email,email_verified:true})))).user;
 await admin.auth().setCustomUserClaims(otherGoogle.uid,{admin:true});
 assert.equal((await read("store/orders",await otherGoogle.getIdToken(true))).status,401);
 await signOut(auth);
 await admin.auth().setCustomUserClaims(staff.uid,{admin:true});
 const googleOwnerToken=await staff.getIdToken(true);
 assert.equal((await read("store/orders",googleOwnerToken)).status,401);
 const ownerPassword=crypto.randomUUID();
 await admin.auth().updateUser(staff.uid,{password:ownerPassword});
 const ownerLogin=await signInWithEmailAndPassword(auth,"zooclothingin@gmail.com",ownerPassword);
 assert.equal(ownerLogin.user.uid,staff.uid);
 const staffToken=await ownerLogin.user.getIdToken();
 assert.equal((await read("store/orders",staffToken)).status,200);
 console.log("PASS: only the verified owner's password sign-in can use admin access.");
 const options={enabled:true,revision:1,shipping:5000,colors:[["Black","#111111"]],fits:["Slim","Classic"],fabrics:["Cotton","Linen"],prices:[[65000,70000],[75000,0]]};
 assert.equal((await read("teeOptions",cust,options)).status,401);
 assert.equal((await read("teeOptions",googleOwnerToken,options)).status,401);
 assert.equal((await read("teeOptions",staffToken,options)).status,200);
 const teePath="teeOrders/TEE-"+crypto.randomUUID();
 const photo="data:image/jpeg;base64,"+"a".repeat(160);
 const tee={uid,email,createdAt:{".sv":"timestamp"},name:"Test",address:"Demo",pin:"600001",phone:"9999999999",revision:1,shipping:5000,colorIndex:"0",color:"Black",hex:"#111111",fitIndex:"0",fabricIndex:"1",fit:"Slim",fabric:"Linen",price:70000,qty:2,size:"M",front:photo,back:photo};
 const submitTee=(body,path=teePath)=>fetch(local+"/.json?ns="+namespace+"&auth="+encodeURIComponent(cust),{method:"PATCH",body:JSON.stringify({
 [path]:body,["teeCooldown/"+uid]:{id:path.split("/")[1],at:{".sv":"timestamp"}}
 })});
 tee.frontPrint=photo.replace("jpeg","webp");
 assert.equal((await submitTee({...tee,frontPrint:"invalid"})).status,401);
 for(const patch of [{price:1},{price:65000},{progress:{payment:"Paid"}},{revision:0},{fitIndex:"1",fit:"Classic",price:0},{qty:-1},{extra:true},{uid:staff.uid}]){
  assert.equal((await submitTee({...tee,...patch})).status,401);
 }
 assert.equal((await read(teePath,cust,tee)).status,401);
 assert.equal((await submitTee({...tee,leftPrint:tee.frontPrint})).status,401);
 assert.equal((await submitTee({...tee,right:photo})).status,401);
 assert.equal((await submitTee({...tee,embroidery:{front:true}})).status,401);
 assert.equal((await read("teeOptions",staffToken,{...options,revision:2,embroidery:true})).status,200);
 tee.revision=2;
 for(const embroidery of [{left:true},{other:true},{front:false},{front:"yes"},true]){
  assert.equal((await submitTee({...tee,embroidery})).status,401);
 }
 assert.equal((await submitTee({...tee,leftPrint:tee.frontPrint,frontPrint:null,left:photo,embroidery:{left:true}})).status,200);
 assert.equal((await submitTee(tee,"teeOrders/TEE-"+crypto.randomUUID())).status,401);
 assert.equal((await read(teePath,cust,tee)).status,401);
 assert.equal((await read(teePath,cust)).status,200);
 assert.equal((await read(teePath,second)).status,401);
 assert.equal((await read("teeOrders",cust)).status,401);
 const byOwner=token=>fetch(local+'/teeOrders.json?ns='+namespace+'&orderBy=%22uid%22&equalTo=%22'+uid+'%22&auth='+encodeURIComponent(token));
 assert.equal((await byOwner(cust)).status,200);
 assert.equal((await byOwner(second)).status,401);
 assert.equal((await read(teePath+"/progress",cust,{payment:"Paid"})).status,401);
 assert.equal((await read(teePath+"/progress",staffToken,{status:"Confirmed"})).status,200);
 assert.equal((await read(teePath,staffToken)).status,200);
 console.log("PASS: Tee Lab price matrix, private artwork and staff fulfilment.");
 const id=crypto.randomUUID(),publicId="zoo-clothing/public/"+id,url="https://res.cloudinary.com/g69hlfos/image/upload/v1/"+publicId+".webp";
 const asset={id,publicId,url,alt:"Tee",size:512,createdAt:Date.now()},media="store/media/"+id;
 assert.equal((await read(media,cust,asset)).status,401);
 assert.equal((await read(media,staffToken,{...asset,url:"https://example.invalid/photo"})).status,401);
 assert.equal((await read(media,staffToken,asset)).status,200);
 assert.equal((await read(media,staffToken,asset)).status,401);
 assert.equal((await read(media,staffToken)).status,200);
 console.log("PASS: admin-only photo registration, Cloudinary URL validation and overwrite protection.");
 const customerAuth={uid,token:{email,firebase:{sign_in_provider:"password"}}};
 const adminAuth={uid:staff.uid,token:(await ownerLogin.user.getIdTokenResult()).claims};
 await assert.rejects(fn.setZones.run({auth:{uid:staff.uid,token:{admin:true,email:"zooclothingin@gmail.com",email_verified:true,firebase:{sign_in_provider:"google.com"}}},data:{zones:[]}}),/Administrator/);
 const product={id:productId,price:45000,name:"Test shirt",stock:{M:3},sizes:["M"],status:"published",category:"Shirts",image:url,expectedUpdatedAt:null};
 await assert.rejects(fn.saveProduct.run({auth:customerAuth,data:{product}}),/Administrator/);
 await fn.saveProduct.run({auth:adminAuth,data:{product}});
 assert.equal((await (await read("store/catalog/"+productId)).json()).image,url);
 await fn.setZones.run({auth:adminAuth,data:{zones:[{prefix:"641",min:2,max:5}]}});
 const orderRequest={auth:customerAuth,data:{cart:items,requestId:tag,customer:{name:"Test",phone:"0000000000",address:"Fake street",pin:"641001",expectedTotal:quote({[productId]:product},items).total}}};
 const order=await fn.placeOrder.run(orderRequest);
 assert.equal((await fn.placeOrder.run(orderRequest)).id,order.id);
 assert.equal((await (await read("store/catalog/"+productId)).json()).stock.M,1);
 assert.equal((await (await read("store/customerOrders/"+uid+"/"+order.id,cust)).json()).status,"Placed");
 const confirm={status:"Confirmed",payment:"Pending"};
 await assert.rejects(fn.updateOrder.run({auth:adminAuth,data:{id:order.id,patch:confirm}}),e=>e.code==="invalid-argument");
 await fn.updateOrder.run({auth:adminAuth,data:{id:order.id,patch:{...confirm,expectedUpdatedAt:order.createdAt}}});
 assert.equal((await (await read("store/customerOrders/"+uid+"/"+order.id,cust)).json()).status,"Confirmed");
 console.log("PASS: admin publication, customer order, retry-safe inventory and status sync through callable handlers.");
 const one=[{id:productId,size:"M",qty:1}];
 const race=await Promise.allSettled(["first","second"].map(suffix=>fn.placeOrder.run({auth:customerAuth,data:{...orderRequest.data,cart:one,requestId:tag+suffix,customer:{...orderRequest.data.customer,expectedTotal:45000}}})));
 assert.equal(race.filter(r=>r.status==="fulfilled").length,1);
 assert.equal((await (await read("store/catalog/"+productId)).json()).stock.M,0);
 const latest=(await admin.database().ref("store/orders/"+order.id).get()).val();
 const edits=await Promise.allSettled(["one","two"].map(carrier=>fn.updateOrder.run({auth:adminAuth,data:{id:order.id,patch:{status:latest.status,payment:latest.payment,carrier,expectedUpdatedAt:latest.updatedAt}}})));
 assert.equal(edits.filter(r=>r.status==="fulfilled").length,1);
 const current=(await admin.database().ref("store/products/"+productId).get()).val();
 const saves=await Promise.allSettled([46000,47000].map(price=>fn.saveProduct.run({auth:adminAuth,data:{product:{...current,price,expectedUpdatedAt:current.updatedAt}}})));
 assert.equal(saves.filter(r=>r.status==="fulfilled").length,1);
 console.log("PASS: competing customers cannot oversell; stale simultaneous order and product edits are rejected.");
 const stockId="race-"+tag;
 const sku={...product,id:stockId,stock:{M:4}};
 await fn.saveProduct.run({auth:adminAuth,data:{product:sku}});
 const stockRef=admin.database().ref("store/products/"+stockId);
 const visibleRef=admin.database().ref("store/catalog/"+stockId);
 const stock=async expected=>{
  const p=(await stockRef.get()).val();
  assert.equal(p.stock.M,expected);
  assert.deepEqual((await visibleRef.get()).val(),p);
  return p;
 };
 const request=(buyer,key=crypto.randomUUID())=>({
  auth:{...customerAuth,uid:buyer},
  data:{...orderRequest.data,requestId:key,cart:[{id:stockId,size:"M",qty:1}],
   customer:{...orderRequest.data.customer,expectedTotal:45000}}
 });
 const simultaneous=await Promise.allSettled(Array.from({length:10},(_,i)=>fn.placeOrder.run(request("buyer-"+i))));
 const placed=simultaneous.filter(x=>x.status==="fulfilled").map(x=>x.value);
 assert.equal(placed.length,4);
 for(const x of simultaneous.filter(x=>x.status==="rejected"))assert.match(x.reason.message,/Stock changed/);
 const soldOut=await stock(0);
 const cancel=o=>fn.updateOrder.run({auth:adminAuth,data:{id:o.id,patch:{
  status:"Cancelled",payment:"Pending",expectedStatus:"Placed",expectedUpdatedAt:o.createdAt
 }}});
 const cancellations=await Promise.allSettled([cancel(placed[0]),cancel(placed[0])]);
 assert.equal(cancellations.filter(x=>x.status==="fulfilled").length,1);
 assert.equal(cancellations.find(x=>x.status==="rejected").reason.code,"aborted");
 await assert.rejects(fn.saveProduct.run({auth:adminAuth,data:{product:{...soldOut,expectedUpdatedAt:soldOut.updatedAt}}}),e=>e.code==="aborted");
 const restocked=await stock(1);
 const repeat=request("repeat-buyer");
 const repeats=await Promise.all(Array.from({length:5},()=>fn.placeOrder.run(repeat)));
 assert.equal(new Set(repeats.map(o=>o.id)).size,1);
 await stock(0);
 await assert.rejects(fn.placeOrder.run({...repeat,data:{...repeat.data,cart:one}}),e=>e.code==="already-exists");
 console.log("PASS: 10 buyers for 4 units, duplicate cancellation, stale restock and 5 identical checkouts.");
 // Disconnect a real SDK listener, mutate stock elsewhere and verify catch-up.
 database.goOnline(clientDb);
 const inventory=database.ref(clientDb,"store/catalog/"+stockId+"/stock/M");
 const seen=[];
 const stop=database.onValue(inventory,s=>seen.push(s.val()));
 async function waitForStock(n){
  for(let i=0;i<100&&seen.at(-1)!==n;i++)await new Promise(resolve=>setTimeout(resolve,50));
  assert.equal(seen.at(-1),n);
 }
 await waitForStock(0);
 database.goOffline(clientDb);
 await cancel(placed[1]);
 const before=await stock(1);
 assert.ok(before.updatedAt>restocked.updatedAt);
 const edit=fn.saveProduct.run({auth:adminAuth,data:{product:{...before,stock:{M:6},expectedUpdatedAt:before.updatedAt}}});
 const lost=request("interrupted");
 const [save,purchase]=await Promise.allSettled([edit,fn.placeOrder.run(lost)]);
 assert.equal(purchase.status,"fulfilled");
 if(save.status==="rejected")assert.equal(save.reason.code,"aborted");
 const remaining=save.status==="fulfilled"?5:0;
 await stock(remaining);
 assert.equal(seen.at(-1),0);
 // Treat the first acknowledgement as lost and replay the original token.
 assert.equal((await fn.placeOrder.run(lost)).id,purchase.value.id);
 await stock(remaining);
 await cancel(placed[2]);
 database.goOnline(clientDb);
 await waitForStock(remaining+1);
 stop();database.goOffline(clientDb);
 await stock(remaining+1);
 console.log("PASS: checkout racing an admin stock edit, lost acknowledgement replay and offline listener recovery.");
 const history=admin.database().ref("store/customerOrders/"+uid);
 await history.update(Object.fromEntries(Array.from({length:5},(_,i)=>["recent-"+i,{createdAt:Date.now()}])));
 await assert.rejects(fn.placeOrder.run({auth:customerAuth,data:{...orderRequest.data,requestId:crypto.randomUUID()}}),
  e=>e.code==="resource-exhausted");
 assert.equal((await fn.placeOrder.run(orderRequest)).id,order.id);
 console.log("PASS: the normal checkout rate limit preserves retries.");
}finally{
 // RTDB's auth listener schedules a refresh for a signed-in test account.
 await signOut(auth);
 await deleteApp(client);await admin.app().delete();
}
