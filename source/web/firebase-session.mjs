import {appCheckHosts,appCheckSiteKey} from "./app-check.js";
// Keep the customer and staff sessions independent, even in the same browser.
export function connectFirebase(sdk,config,staff){
 const app=sdk.initializeApp(config.firebase,staff?"zoo-admin":"zoo-store");
 // Register before Auth, RTDB and Functions issue their first requests.
 if(config.firebase.projectId==="zoo-clothing"&&appCheckHosts.includes(globalThis.location?.hostname)){
  sdk.initializeAppCheck(app,{
   provider:new sdk.ReCaptchaEnterpriseProvider(appCheckSiteKey),
   isTokenAutoRefreshEnabled:true
  });
 }
 // Keep Firebase's normal browser persistence order. The storefront only
 // uses popup sign-in, so avoid preloading an auth iframe on every visit.
 const auth=staff?sdk.getAuth(app):sdk.initializeAuth(app,{
  persistence:[sdk.indexedDBLocalPersistence,sdk.browserLocalPersistence,sdk.browserSessionPersistence]
 });
 return {
  auth,db:sdk.getDatabase(app,config.firebase.databaseURL),
  functions:sdk.getFunctions(app,config.functionsRegion||"asia-south1")
 };
}

export async function googleLogin(sdk,auth,hint=""){
 const provider=new sdk.GoogleAuthProvider();
 provider.setCustomParameters(hint?{prompt:"select_account",login_hint:hint}:{prompt:"select_account"});
 return sdk.signInWithPopup(auth,provider,sdk.browserPopupRedirectResolver);
}
export function authError(e){
 const messages={
  "auth/invalid-credential":"Check your email and password, or try Google sign-in.",
  "auth/invalid-login-credentials":"Check your email and password, or try Google sign-in.",
  "auth/wrong-password":"Check your email and password, or try Google sign-in.",
  "auth/user-not-found":"Check your email and password, or try Google sign-in.",
  "auth/email-already-in-use":"This email already has an account. Sign in or reset your password.",
  "auth/account-exists-with-different-credential":"Please sign in with the method you originally used.",
  "auth/invalid-email":"Enter a valid email address.",
  "auth/weak-password":"Use a stronger password with at least six characters.",
  "auth/too-many-requests":"Please wait a few minutes before trying again.",
  "auth/user-disabled":"This account has been disabled. Contact the store.",
  "auth/network-request-failed":"Check your internet connection and try again.",
  "auth/operation-not-allowed":"The shop has not enabled this sign-in method yet.",
  "auth/unauthorized-domain":"Google sign-in is not enabled for this website yet. Try email and password.",
  "auth/popup-blocked":"Allow pop-ups for this shop, then try Google again.",
  "auth/popup-closed-by-user":"Google sign-in was cancelled.",
  "auth/cancelled-popup-request":"Complete sign-in in the Google window.",
  "auth/web-storage-unsupported":"Enable browser storage and try again."
 };
 return new Error(messages[e?.code]||"Could not sign in. Please try again.");
}

export function cleanList(value,kind){
 const list=Array.isArray(value)?value:[];
 const result=new Map();
 for(const item of list){
  if(!item||typeof item.id!=="string"||!/^[a-zA-Z0-9_-]{2,80}$/.test(item.id)||typeof item.size!=="string"||item.size.length>20)continue;
  if(kind==="bag"&&(!item.size||!Number.isInteger(item.qty)||item.qty<1||item.qty>100))continue;
  const {id,size,qty}=item;
  result.set(id+"|"+size,kind==="bag"?{id,size,qty}:{id,size});
 }
 return [...result.values()];
}
export function mergeList(value,local,kind){
 const remote=cleanList(value,kind),pending=cleanList(local,kind);
 return cleanList([...remote,...pending],kind);
}

// Use the SDK on registered hosts so the two sentinel reads carry App Check.
// Require an explicit permission denial plus a successful public rules probe.
export async function checkSdkPrivacy(sdk,db){
 const stops=[];
 let timer;
 const verify=(path,privatePath)=>new Promise(resolve=>{
  stops.push(sdk.onValue(sdk.ref(db,path),
   snap=>resolve(!privatePath&&!snap.exists()),
   error=>resolve(privatePath&&error.code==="PERMISSION_DENIED"),
   {onlyOnce:true}));
 });
 try{
  return await Promise.race([
   Promise.all([verify("shopping/__zoo_policy_check__",true),verify("zooRules/v1",false)]).then(results=>results.every(Boolean)),
   new Promise(resolve=>{timer=setTimeout(()=>resolve(false),10000)})
  ]);
 }catch{return false}
 finally{clearTimeout(timer);for(const stop of stops)stop()}
}
// Look only at empty sentinel paths, with no customer identifiers or tokens.
// The first must be denied. The second is public only in the ZOO ruleset.
export async function checkPrivacy(databaseURL,send=fetch){
 const probe=path=>send(databaseURL.replace(/\/$/,"")+"/"+path+".json?shallow=true",{
  cache:"no-store",credentials:"omit",redirect:"error",signal:AbortSignal.timeout(5000)
 });
 try{
  const denied=await probe("shopping/__zoo_policy_check__");
  if(denied.status!==401&&denied.status!==403)return false;
  if((await denied.json())?.error!=="Permission denied")return false;
  const policy=await probe("zooRules/v1");
  return policy.ok&&(await policy.json())===null;
 }catch{return false}
}
