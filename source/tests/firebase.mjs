import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {connectFirebase,googleLogin,authError,cleanList,mergeList,checkPrivacy} from "../web/firebase-session.mjs";
import {startStoreSession,loadEnterprise} from "../web/app-check.js";
import {loginFields,ownerFields} from "../web/login.js";
import {isOwner,ownerEmail} from "../functions/owner.mjs";
import {photoRequest} from "../worker/photos.js";
import worker from "../dist/server/index.js";
const owner={email:ownerEmail,email_verified:true,admin:true};
const claims={...owner,firebase:{sign_in_provider:"password"}};
assert.ok(isOwner(claims));
for(const patch of [{email:"other@example.invalid"},{email_verified:false},{admin:false},{firebase:{sign_in_provider:"google.com"}},{firebase:{sign_in_provider:"custom"}},{firebase:null}])assert.equal(isOwner({...claims,...patch}),false);
const cloud="test",env={CLOUDINARY_NAME:cloud,CLOUDINARY_KEY:"example-key",CLOUDINARY_SECRET:"example-secret"};
const browserConfig=readFileSync(new URL("../web/config.js",import.meta.url),"utf8");
const configFor=hostname=>{
 const window={};
 runInNewContext(browserConfig,{window,location:{hostname}});
 return window.ZOO_CONFIG;
};
assert.equal(configFor("zooclothingin-hue.github.io").cloudinary.uploadPath,null);
assert.equal(configFor("zoo-clothing-wear-your-vibe.feyrhea131072.chatgpt.site").cloudinary.uploadPath,"/api/photos");
const sdk={
 indexedDBLocalPersistence:"indexedDB",browserLocalPersistence:"local",browserSessionPersistence:"session",
 browserPopupRedirectResolver:"popup",
 initializeAuth(app,options){
  assert.deepEqual(options,{persistence:["indexedDB","local","session"]});
  return this.getAuth(app);
 },
 initializeApp:(c,name)=>({name}),getAuth:app=>app.name,getDatabase:(app,url)=>url,getFunctions:(app,region)=>region,
 GoogleAuthProvider:class{setCustomParameters(params){this.params=params}},
 signInWithPopup:(app,provider,resolver)=>{assert.equal(resolver,"popup");return [app,provider.params]}
};
const cfg={firebase:{databaseURL:"https://example.invalid"},functionsRegion:"asia-south1"};
const shop=connectFirebase(sdk,cfg,false),admin=connectFirebase(sdk,cfg,true);
assert.notEqual(shop.auth,admin.auth);
assert.equal(shop.db,admin.db);
assert.equal(shop.functions,"asia-south1");
// Public landings should not contact reCAPTCHA just to display local content.
// Multiple events from one gesture must never start duplicate subscriptions.
for(const page of ["home","tee-lab"]){
 for(const type of ["pointerdown","touchstart","click","keydown","wheel","scroll","hashchange"]){
  const target=new EventTarget();
  let count=0;
  startStoreSession(()=>count++,{page,protectedHost:true},target);
  assert.equal(count,0);
  target.dispatchEvent(new Event(type));
  target.dispatchEvent(new Event("click"));
  assert.equal(count,1);
 }
}
for(const options of [{page:"shop"},{page:"account"},{page:"checkout"},{page:"home",preview:true},{page:"home",protectedHost:false}]){
 let count=0;
 startStoreSession(()=>count++,{protectedHost:true,...options},new EventTarget());
 assert.equal(count,1);
}
{
 const before=globalThis.location;
 const doc=globalThis.document;
 const captcha=globalThis.grecaptcha;
 let loader;
 try{
  globalThis.document={createElement:()=>({remove(){}}),head:{append(script){loader=script}}};
  globalThis.location=new URL("http://localhost:4225/");
  await loadEnterprise(configFor(location.hostname));
  assert.equal(loader,undefined);
  globalThis.location=new URL("https://zooclothingin-hue.github.io/Zooclothing/");
  const config=configFor(location.hostname);
  const blocked=loadEnterprise(config);
  assert.equal(loader.src,"https://www.recaptcha.net/recaptcha/enterprise.js?render=explicit");
  loader.onerror();
  await assert.rejects(blocked,/verification/);
  const loaded=loadEnterprise(config);
  globalThis.grecaptcha={enterprise:{ready:callback=>callback()}};
  loader.onload();
  await loaded;
  loader=undefined;
  await loadEnterprise(config);
  assert.equal(loader,undefined);
 }finally{
  for(const [name,value] of Object.entries({location:before,document:doc,grecaptcha:captcha})){
   if(value===undefined)delete globalThis[name];else globalThis[name]=value;
  }
 }
}
console.log("PASS: private landing views, single session startup and Enterprise verification on registered hosts.");
{
 const checks=[];
 const client={...sdk,ReCaptchaEnterpriseProvider:class{constructor(key){assert.ok(key)}},
  initializeAppCheck(app,opts){assert.equal(opts.isTokenAutoRefreshEnabled,true);checks.push(app.name)},
  getAuth(app){assert.ok(checks.includes(app.name));return app.name}};
 const previous=globalThis.location;
 try{
  globalThis.location=new URL("https://zooclothingin-hue.github.io/Zooclothing/");
  for(const staff of [false,true])connectFirebase(client,configFor(location.hostname),staff);
  assert.deepEqual(checks,["zoo-store","zoo-admin"]);
  globalThis.location=new URL("http://localhost:4225/");
  connectFirebase(sdk,configFor(location.hostname),false);
 }finally{if(previous)globalThis.location=previous;else delete globalThis.location}
}
assert.deepEqual(await googleLogin(sdk,shop.auth),["zoo-store",{prompt:"select_account"}]);
assert.match(authError({code:"auth/unauthorized-domain"}).message,/Google/);
for(const reg of [true,false])assert.match(loginFields(reg),/type="button"[^>]*data-action="google-login"/);
assert.match(ownerFields(),/name="username"/);
assert.match(ownerFields(),/name="password"/);
assert.doesNotMatch(ownerFields(),/google-login/);
const item={id:"Tee-01",size:"M",qty:3},bag=[item];
assert.deepEqual(cleanList([...bag,null,{...item,qty:-1},{...item,id:"not/elegible"}],"bag"),bag);
assert.deepEqual(mergeList(bag,[{...item,qty:1}],"bag"),[{...item,qty:1}]);
assert.deepEqual(cleanList(bag,"wishlist"),[{id:item.id,size:item.size}]);
const deny=()=>Response.json({error:"Permission denied"},{status:401});
const publicRead=()=>Response.json(null);
assert.equal(await checkPrivacy(shop.db,publicRead),false);
assert.equal(await checkPrivacy(shop.db,deny),false);
assert.equal(await checkPrivacy(shop.db,()=>{throw Error()}),false);
assert.equal(await checkPrivacy(shop.db,path=>path.includes("zooRules")?publicRead():deny()),true);
console.log("PASS: password-only admin sign-in, customer Google chooser, shopping lists and database privacy checks.");
const root="https://example.invalid";
const req=(path,opts)=>new Request(root+path,opts);
for(const p of ["/","/index.html","/admin","/admin.html","/admin/","/client/","/firebase-web.js","/login.js","/firebase-session.mjs","/config.js",
 "/app.js","/store.css","/tee-worker.js","/tee-view.js","/tee-render.js","/tee-garment.js"]){
 const r=await worker.fetch(req(p),env);
 assert.equal(r.status,200,p);
 const content=await r.text();
 assert.ok(content.length>30);
 if(p==="/index.html"){
  assert.match(content,/rel="stylesheet" href="store\.css"/);
  assert.equal(content.match(/rel="stylesheet"/g)?.length,1);
 }
 if(p==="/app.js"){
  assert.match(content,/import\(["']\.\/tee-lab\.js["']\)/);
  assert.match(content,/import\(["']\.\/firebase-web\.js["']\)/);
 }
 for(const secret of [env.CLOUDINARY_KEY,env.CLOUDINARY_SECRET])assert.ok(!content.includes(secret));
}
for(const url of ["/.env","/worker/photos.js","/database.rules.json","/functions/index.js"])
 assert.equal((await worker.fetch(req(url),env)).status,404);
const path="/api/photos",options={method:"POST",headers:{authorization:"Bearer local-test"}};
assert.equal((await worker.fetch(req(path,{method:"POST"}),env)).status,401);
assert.equal((await worker.fetch(req(path,options),env)).status,401);
assert.equal((await photoRequest(req(path,options),env,()=>false)).status,403);
assert.equal((await photoRequest(req(path,{method:"POST",headers:{origin:"https://other.invalid"}}),env,()=>true)).status,403);
assert.equal((await photoRequest(req(path,options),{},()=>true)).status,503);
assert.equal((await photoRequest(req(path,options),env,()=>true)).status,400);
const form=type=>{
 const body=new FormData();body.append("file",new Blob(["image sample"],{type}),"item.webp");
 return req(path,{...options,body});
};
assert.equal((await photoRequest(form("image/svg+xml"),env,()=>true)).status,400);
let signed;
const photo=await photoRequest(form("image/webp"),env,()=>true,(url,{body})=>{
 const public_id=body.get("public_id");
 signed=body.get("signature");
 return Response.json({resource_type:"image",bytes:42,public_id,secure_url:"https://res.cloudinary.com/test/image/upload/v1/"+public_id+".webp"});
});
assert.match(signed,/^[a-f0-9]{64}$/);
assert.equal(photo.status,200);
const record=await photo.json();
assert.equal(record.publicId,"zoo-clothing/public/"+record.id);
assert.deepEqual(Object.keys(record).sort(),["createdAt","id","publicId","size","url"]);
console.log("PASS: built app routes, private files, upload authorization, file validation and simulated signed Cloudinary upload.");
