import {isOwner} from "../functions/owner.mjs";
import {createRemoteJWKSet,jwtVerify} from "jose";
const keys=createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const project="zoo-clothing",limit=8*1024*1024;
const reply=(status,data)=>Response.json(data,{status,headers:{"cache-control":"no-store"}});
export async function verifiedAdmin(token){
 const {payload}=await jwtVerify(token,keys,{algorithms:["RS256"],issuer:"https://securetoken.google.com/"+project,audience:project,requiredClaims:["sub","iat","exp","auth_time"]});
 const now=Math.floor(Date.now()/1000);
 return isOwner(payload)&&typeof payload.sub==="string"&&payload.sub.length>0&&payload.sub.length<=128&&payload.iat<=now&&payload.auth_time<=now&&payload.firebase?.sign_in_provider!=="anonymous";
}
export async function photoRequest(request,env,verify=verifiedAdmin,send=fetch){
 if(request.method!=="POST")return reply(405,{error:"Upload a photo with POST."});
 const origin=request.headers.get("origin");
 if(origin&&origin!==new URL(request.url).origin)return reply(403,{error:"Use the admin photo editor."});
 const token=request.headers.get("authorization")?.match(/^Bearer ([^ ]+)$/)?.[1];
 if(!token)return reply(401,{error:"Sign in to upload photos."});
 try{if(!await verify(token))return reply(403,{error:"An admin account is required."})}
 catch{return reply(401,{error:"Please sign in again to upload photos."})}
 const {CLOUDINARY_NAME:cloud,CLOUDINARY_KEY:key,CLOUDINARY_SECRET:secret}=env;
 if(!cloud||!key||!secret)return reply(503,{error:"Photo storage is not configured."});
 if(Number(request.headers.get("content-length"))>limit+32768)return reply(413,{error:"Choose an image up to 8 MB."});
 let form;
 try{form=await request.formData()}catch{return reply(400,{error:"Select an image file."})}
 const file=form.get("file");
 if(!file||typeof file==="string"||!file.size||file.size>limit||!/^image\/(jpeg|png|gif|webp)$/.test(file.type))return reply(400,{error:"Choose a JPG, PNG, WebP or GIF up to 8 MB."});
 const id=crypto.randomUUID(),params={allowed_formats:"jpg,jpeg,png,webp,gif",overwrite:"false",public_id:"zoo-clothing/public/"+id,timestamp:String(Math.floor(Date.now()/1000))};
 const message=Object.keys(params).sort().map(k=>k+"="+params[k]).join("&")+secret;
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(message));
 const signature=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");
 const upload=new FormData();
 for(const [k,v] of Object.entries({...params,api_key:key,signature}))upload.set(k,v);
 upload.set("file",file,"product");
 try{
  const result=await send("https://api.cloudinary.com/v1_1/"+encodeURIComponent(cloud)+"/image/upload",{method:"POST",body:upload,redirect:"error"});
  if(!result.ok)return reply(502,{error:"Cloudinary could not save this image. Check the file and photo storage settings."});
  const item=await result.json();
  if(item.public_id!==params.public_id||item.resource_type!=="image"||!item.secure_url?.startsWith("https://res.cloudinary.com/"+cloud+"/image/upload/")||!(item.bytes>0&&item.bytes<=limit))throw Error();
  return reply(200,{id,publicId:item.public_id,url:item.secure_url,size:item.bytes,createdAt:Date.now()});
 }catch{return reply(502,{error:"Photo storage is unavailable. Please try again."})}
}
