import {cp,mkdir,readFile,writeFile} from "node:fs/promises";
import {storefrontBuild} from "./storefront-build.mjs";

// Pages publishes web/ at the site root. Keep old repository-root links
// working after a switch from branch publishing to the Actions artifact.
await cp(new URL("../web/",import.meta.url),new URL("../dist/pages/",import.meta.url),{recursive:true});
for(const [name,bytes] of Object.entries(await storefrontBuild())){
 await writeFile(new URL("../dist/pages/"+name,import.meta.url),bytes);
}
await mkdir(new URL("../dist/pages/source/web/",import.meta.url),{recursive:true});
for(const page of ["index","admin"]){
 const target="../../"+page+".html";
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>ZOO Clothing</title><script>location.replace(${JSON.stringify(target)}+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=${target}"></head><body><a href="${target}">Open ZOO Clothing</a></body></html>`;
 await writeFile(new URL(`../dist/pages/source/web/${page}.html`,import.meta.url),html);
}
await writeFile(new URL("../dist/pages/.nojekyll",import.meta.url),"");
for(const file of ["index.html","admin.html","app.js","store.css","admin.js","refine.js","refine.css","owner.mjs","owner-security.js","app-check.js","vitals.js","recommendations.js","tee-art.js","tee-garment.js","tee-fabric.js","tee-lab.js","tee-three.js","tee-options.js","tee-editor.js","tee-render.js","tee-worker.js","tee-view.js"]){
 if(!(await readFile(new URL(`../dist/pages/${file}`,import.meta.url))).length)throw Error(`Missing Pages asset ${file}`);
}
console.log("GitHub Pages storefront and legacy links prepared.");
