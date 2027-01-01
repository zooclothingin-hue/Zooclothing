// Local sample store only. Never included in the Worker or Pages assets.
import {randomBytes,scryptSync,timingSafeEqual} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
const path=new URL("../.env.demo-owner",import.meta.url);

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const pass=process.env.ZOO_PREVIEW_PASSWORD;
 if(!pass)throw Error("Set ZOO_PREVIEW_PASSWORD in the local shell.");
 const salt=randomBytes(16).toString("hex");
 writeFileSync(path,JSON.stringify({salt,hash:scryptSync(pass,salt,32).toString("hex")}),{mode:0o600});
}
export async function demoOwner(request){
 const reply=status=>Response.json({ok:status===200},{status,headers:{"Cache-Control":"no-store"}});
 const url=new URL(request.url);
 if(!["localhost","127.0.0.1","[::1]"].includes(url.hostname)||request.headers.get("origin")!==url.origin||
  request.method!=="POST"||request.headers.get("content-type")!=="application/json")return reply(403);
 let verifier;
 try{verifier=JSON.parse(readFileSync(path,"utf8"))}catch{return reply(503)}
 const {username,password}=await request.json();
 if(username!=="admin"||typeof password!=="string"||!password||password.length>256)return reply(401);
 const matches=timingSafeEqual(scryptSync(password,verifier.salt,32),Buffer.from(verifier.hash,"hex"));
 return reply(matches?200:401);
}
