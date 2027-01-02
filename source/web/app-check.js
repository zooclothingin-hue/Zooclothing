// Public reCAPTCHA Enterprise site identifier, restricted to the store domains.
export const appCheckSiteKey = "6LfMKlYuAAAAALhmbAODD9pfFsL2Lp3TBQgzYDqX";
export const appCheckHosts = ["zooclothingin-hue.github.io","zoo-clothing.web.app","zoo-clothing.firebaseapp.com","zoo-clothing-wear-your-vibe.feyrhea131072.chatgpt.site"];
// Only the two public landing views have a local, usable first render.
// All other routes need the protected session immediately.
export function startStoreSession(start,{page,preview,protectedHost},target=window){
 if(!protectedHost||preview||!["home","tee-lab"].includes(page)||
    target.navigator?.userActivation?.hasBeenActive||target.scrollY>0){
  start();
  return;
 }
 const controller=new AbortController();
 const connect=()=>{
  controller.abort();
  start();
 };
 for(const type of ["pointerdown","touchstart","click","keydown","wheel","scroll","hashchange"]){
  target.addEventListener(type,connect,{passive:true,signal:controller.signal});
 }
}

export function usesAppCheck(config){
 return config?.firebase?.projectId==="zoo-clothing"&&appCheckHosts.includes(globalThis.location?.hostname);
}

// Use Google's dedicated domain so a verification request doesn't carry
// cookies from a shopper's other Google services. Firebase reuses the
// explicit Enterprise loader when it registers the App Check provider.
export function loadEnterprise(config){
 if(!usesAppCheck(config)||globalThis.grecaptcha?.enterprise?.ready)return;
 return new Promise((resolve,reject)=>{
  const script=document.createElement("script");
  const fail=()=>{
   clearTimeout(timer);
   script.remove();
   reject(new Error("Store verification could not load. Check your connection and retry."));
  };
  const timer=setTimeout(fail,10000);
  script.src="https://www.recaptcha.net/recaptcha/enterprise.js?render=explicit";
  script.referrerPolicy="no-referrer";
  script.onerror=fail;
  script.onload=()=>{
   if(!globalThis.grecaptcha?.enterprise?.ready)return fail();
   clearTimeout(timer);
   resolve();
  };
  document.head.append(script);
 });
}
