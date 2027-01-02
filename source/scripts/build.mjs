import {build} from "esbuild";
import {storefrontBuild} from "./storefront-build.mjs";
import {readdir,readFile,mkdir,copyFile,writeFile} from "node:fs/promises";
import {extname,sep} from "node:path";
// Don't overwrite identical bundles while Windows has them open for preview.
for(const entry of ["vitals.js","firebase-web.js"]){
 const outfile="web/"+entry;
 const {outputFiles:[output]}=await build({entryPoints:[entry],outfile,write:false,bundle:true,minify:true,platform:"browser",format:"esm",target:"es2022"});
 const previous=await readFile(outfile).catch(error=>{if(error.code!=="ENOENT")throw error});
 if(!previous?.equals(output.contents))await writeFile(outfile,output.contents);
}
await copyFile("functions/owner.mjs","web/owner.mjs");
await copyFile("functions/inventory.mjs","web/inventory.mjs");
const formats={".woff":"font/woff",".woff2":"font/woff2",".csv":"text/csv; charset=utf-8",".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".txt":"text/plain; charset=utf-8",".webp":"image/webp",".jpg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml"};
const files={};
for(const path of (await readdir("web",{recursive:true})).sort()){
 const type=formats[extname(path)];
 if(!type||path.split(sep).some(s=>s.startsWith(".")))continue;
 const bytes=await readFile("web/"+path);
 files["/"+path.split(sep).join("/")]=[type,bytes.toString("base64")];
}
for(const url of ["/admin.html","/index.html","/config.js","/firebase-web.js","/app.js","/admin.js"])if(!files[url])throw Error("Missing web file "+url);
for(const [name,bytes] of Object.entries(await storefrontBuild())){
 files["/"+name]=[formats[extname(name)],Buffer.from(bytes).toString("base64")];
}
await mkdir("dist/.openai",{recursive:true});
await copyFile(".openai/hosting.json","dist/.openai/hosting.json");
await build({
 entryPoints:["worker/index.js"],outfile:"dist/server/index.js",bundle:true,format:"esm",platform:"browser",target:"es2022",minify:true,
 plugins:[{name:"shop-assets",setup(b){
  b.onResolve({filter:/^shop:files$/},()=>({path:"app",namespace:"assets"}));
  b.onLoad({filter:/.*/,namespace:"assets"},()=>({contents:JSON.stringify(files),loader:"json"}));
 }}]
});
console.log("Packed both ZOO apps and",Object.keys(files).length,"web assets.");
