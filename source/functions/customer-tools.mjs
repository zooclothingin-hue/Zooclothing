const trimmed=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
export function productExtras(p){
 const gsm=Number(p.gsm||0);
 if(!Number.isSafeInteger(gsm)||gsm<0||gsm>3000)throw Error("Enter the fabric weight in GSM, up to 3000.");
 const completeWith=[...new Set(p.completeWith||[])];
 if(completeWith.length>3||completeWith.some(id=>typeof id!=="string"||!/^[a-zA-Z0-9_-]{2,80}$/.test(id)||id===p.id))
  throw Error("Select up to three other products.");
 return {fabric:trimmed(p.fabric,160),gsm,care:trimmed(p.care,800),completeWith};
}
const normal=s=>String(s).toLowerCase().replace(/t[\s-]*shirts?/g,"tshirt").replace(/[^a-z0-9]+/g," ").trim();
export function searchProducts(products,query){
 const q=normal(query);
 if(!q)return products;
 const words=q.split(" ");
 function rank(p){
  const title=normal(p.name),text=normal([p.name,p.category,p.color,p.fit,p.fabric,p.id].join(" "));
  if(!words.every(word=>text.includes(word)))return 0;
  return title===q?5:title.startsWith(q)?4:title.includes(q)?3:normal(p.category).startsWith(q)?2:1;
 }
 return products.map(p=>[p,rank(p)]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]).map(([p])=>p);
}
export function outfit(p,products,now=Date.now()){
 const style=x=>x.styleId||x.id;
 const options=products.filter(x=>x.status==="published"&&style(x)!==style(p)&&!(x.releaseAt>now)&&x.sizes.some(s=>x.stock?.[s]>0));
 const custom=(p.completeWith||[]).map(id=>options.find(x=>x.id===id)).filter(Boolean);
 if(custom.length)return custom;
 const order=p.category==="Bottoms"||p.category==="Accessories"?["T-shirts","Shirts","Bottoms","Accessories","Hoodies"]:["Bottoms",p.category==="T-shirts"?"Shirts":"T-shirts","Accessories","Hoodies"];
 return order.filter(cat=>cat!==p.category).map(cat=>options.find(x=>x.category===cat)).filter(Boolean).slice(0,3);
}
export function trackingLink(value){
 if(!value)return "";
 let url;
 try{url=new URL(String(value).trim())}catch{}
 if(!url||url.protocol!=="https:"||url.username||url.password||url.href.length>1200||!url.hostname.includes("."))
  throw Error("Paste the courier’s full tracking link starting with https://");
 return url.href;
}
export function changeBook(book,action,id,fields){
 const entries={...book};
 if(typeof id!=="string"||!/^[a-f0-9-]{36}$/.test(id))throw Error("Invalid address.");
 if(action!=="add"&&!Object.hasOwn(entries,id))throw Error("Address no longer saved.");
 if(action==="remove")delete entries[id];
 else if(action==="add"||action==="edit"){
  if(action==="add"&&(entries[id]||Object.keys(entries).length>=12))throw Error("You can keep up to 12 addresses.");
  const row={};
  for(const [k,max] of Object.entries({label:40,name:100,phone:20,address:400,pin:6})){
   row[k]=trimmed(fields?.[k],max);
   if(!row[k]||fields[k].trim()!==row[k])throw Error("Complete all delivery address fields.");
  }
  if(!/^[0-9+ ()-]{7,20}$/.test(row.phone)||row.phone.replace(/\D/g,"").length<7)throw Error("Check your phone number.");
  if(!/^[1-9]\d{5}$/.test(row.pin))throw Error("Enter a six-digit PIN code.");
  entries[id]={...row,preferred:!!entries[id]?.preferred};
 }else if(action!=="default")throw Error("Unknown address action.");
 const preferred=action==="default"||action!=="remove"&&fields?.preferred===true?id:Object.keys(entries).find(k=>entries[k].preferred)||Object.keys(entries)[0];
 return Object.fromEntries(Object.entries(entries).map(([k,v])=>[k,{...v,preferred:k===preferred}]));
}
