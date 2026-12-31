import files from "shop:files";
import {photoRequest} from "./photos.js";
const aliases={"/":"/index.html","/index":"/index.html","/admin":"/admin.html","/admin/":"/admin/index.html","/client":"/client/index.html","/client/":"/client/index.html"};
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path==="/api/photos")return photoRequest(request,env);
  if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405});
  const file=files[aliases[path]||path];
  if(!file)return new Response("Page not found",{status:404});
  const [type,bytes]=file;
  const data=request.method==="HEAD"?null:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
  return new Response(data,{headers:{
   "Content-Type":type,"X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer",
   "X-Frame-Options":"SAMEORIGIN","Content-Security-Policy":"base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
   "Permissions-Policy":"camera=(), microphone=(), geolocation=()",
   "Cache-Control":type.startsWith("image/")?"private, max-age=86400":type.startsWith("text/html")?"no-store":"no-cache"
  }});
 }
};
