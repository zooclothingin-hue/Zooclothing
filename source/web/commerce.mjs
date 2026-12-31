import {CATEGORIES,validImage} from "./content-model.mjs";
import {fits} from "./shopping.mjs";
import {waistSizes} from "./measurements.mjs";

export const sizes=["XS","S","M","L","XL","XXL","One size",...waistSizes];
const check=(condition,msg)=>{if(!condition)throw Error(msg)};
const num=(n,max=100000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const validId=id=>typeof id==="string"&&/^[a-zA-Z0-9_-]{2,64}$/.test(id)&&!Object.hasOwn(Object.prototype,id);
export const active=(rule,now=Date.now())=>rule.enabled&&rule.start<=now&&now<rule.end;
export function sale(p,settings={},now=Date.now()){
 const pct=Math.max(0,...Object.values(settings.deals||{}).filter(d=>d.kind==="offer"&&active(d,now)&&(d.target==="All"||d.target===p.category)).map(d=>d.percent));
 return p.price-Math.round(p.price*pct/100);
}
export const upcoming=(p,now=Date.now())=>!!p?.releaseAt&&p.releaseAt>now;
export function comboCount(products,cart){
 return new Set(cart.map(c=>products[c.id]).filter(Boolean).map(p=>p.styleId||p.id)).size;
}
export function quote(products,cart,settings={},code="",now=Date.now()){
 let subtotal=0,discount=0;
 for(const c of cart){
  const p=products[c.id];
  check(p&&p.status==="published"&&num(c.qty,100)&&c.qty>0,"Please review your bag.");
  check(!upcoming(p,now),p.name+" has not launched yet. Remove it or wait for the drop.");
  subtotal+=c.qty*p.price;
  discount+=c.qty*(p.price-sale(p,settings,now));
 }
 const combo=settings.combo;
 const qualifies=combo?.enabled&&comboCount(products,cart)>=combo.minimum;
 const comboDiscount=qualifies?Math.round((subtotal-discount)*combo.percent/100):0;
 const after=subtotal-discount-comboDiscount;
 let couponDiscount=0;
 const coupon=String(code||"").trim().toUpperCase();
 if(coupon){
  const deal=Object.values(settings.deals||{}).find(d=>d.kind==="coupon"&&d.name===coupon&&active(d,now));
  check(deal,"This coupon is invalid, paused or expired.");
  check(after>=deal.minimum,"This coupon needs ₹"+(deal.minimum/100)+" after offers.");
  couponDiscount=Math.round(after*deal.percent/100);
 }
 const net=after-couponDiscount;
 const shipping=cart.length&&!(settings.freeAt>0&&net>=settings.freeAt)?settings.fee||0:0;
 return {subtotal,discount,...(comboDiscount?{comboDiscount,comboPercent:combo.percent}:{}),coupon,couponDiscount,shipping,total:net+shipping};
}
export function applyBusiness(s,action,d,uid,admin,now=Date.now(),allowData=false){
 check(uid,"Sign in first.");
 if(["request","decide","receive"].includes(action)){
  const o=s.orders?.[d.id];
  check(validId(d.id)&&o?.status==="Delivered"&&(admin||o.uid===uid),"Only delivered orders can be reviewed.");
  const item=o.items[d.index];
  check(num(d.index,100)&&item,"Choose an item.");
  o.returns??={};
  const key="line"+d.index;
  const product=s.products?.[item.productId];
  const available=size=>product?.status==="published"&&!upcoming(product,now)&&product.sizes.includes(size)&&size!==item.size&&product.stock[size]>=item.qty;
  if(action==="receive"){
   const r=o.returns[key];
   check(admin&&r?.type==="Exchange"&&r.reserved&&r.status==="Approved"&&!r.receivedAt,"This exchange cannot be updated.");
   check(typeof d.restock==="boolean","Choose how to handle the returned stock.");
   if(d.restock){
    check(product?.sizes.includes(item.size),"Restore the original size in Products before restocking.");
    product.stock[item.size]+=item.qty;
    product.updatedAt=Math.max(now,(product.updatedAt||0)+1);
   }
   r.receivedAt=now;r.restocked=d.restock;
  }else if(action==="request"){
   check(!admin&&!o.returns[key],"A request already exists.");
   check(["Return","Exchange"].includes(d.type)&&typeof d.reason==="string"&&d.reason.trim()&&d.reason.length<=400,"Choose a request type and describe your reason.");
   const size=d.type==="Exchange"?d.size:"";
   if(d.type==="Exchange")check(available(size),"Choose a different size with enough stock.");
   o.returns[key]={type:d.type,index:d.index,reason:d.reason.trim(),size,status:"Pending",at:now};
  }else{
   const r=o.returns[key];
   check(admin&&r?.status==="Pending"&&["Approved","Rejected"].includes(d.decision),"This request cannot be changed.");
   if(r.type==="Exchange"&&d.decision==="Approved"){
    check(available(r.size),"Not enough replacement stock. Update stock or reject the request.");
    product.stock[r.size]-=item.qty;
    product.updatedAt=Math.max(now,(product.updatedAt||0)+1);
    r.reserved=true;
   }
   r.status=d.decision;r.decidedAt=now;r.note=String(d.note||"").slice(0,240);
  }
  return o;
 }
 check(admin,"Administrator access required.");
 const config=s.commerce??={};
 switch(action){
 case "rail": {
  const revision=config.rail?.revision||0;
  check(d.revision===revision,"The collection changed. Discard edits to load the latest rail.");
  check(["manual","auto"].includes(d.mode)&&Array.isArray(d.items)&&d.items.length<=24,"Choose up to 24 pieces.");
  check(d.mode==="manual"||d.items.length===0,"Automatic selection uses featured products.");
  const updates=[],seen=new Set();
  const items=d.items.map(item=>{
   const id=item?.id,p=validId(id)&&s.products?.[id];
   check(p?.status==="published"&&p.image,"Replace or remove unavailable items before publishing.");
   check(!seen.has(id),"Choose each product only once.");
   seen.add(id);
   const row={id};
   for(const key of ["front","side","back"]){
    if(item[key]===undefined)continue;
    check((key!=="front"&&item[key]==="")||validImage(item[key],allowData),"Choose a valid photo.");
    row[key]=item[key];
   }
   if(item.hanger){
    check(["wood","matte","none"].includes(item.hanger),"Choose a hanger style.");
    row.hanger=item.hanger;
   }
   if(item.edit){
    const {name,price,expectedUpdatedAt}=item.edit;
    check((p.updatedAt??null)===expectedUpdatedAt,"A product changed. Discard edits and try again.");
    check(typeof name==="string"&&name.trim()&&name.length<=120,"Enter a product name of up to 120 characters.");
    check(num(price)&&price>=100,"Enter a price from ₹1 to ₹10,00,000.");
    updates.push({...p,name:name.trim(),price,updatedAt:Math.max(now,(p.updatedAt||0)+1)});
   }
   return row;
  });
  for(const product of updates){
   s.products[product.id]=product;
   if(s.catalog)s.catalog[product.id]=product;
  }
  config.rail={mode:d.mode,items,revision:revision+1};
  break;
 }
 case "lookbook": {
  const revision=config.lookbook?.revision||0;
  check(d.revision===revision,"The lookbook changed. Discard your edits to load the latest selection.");
  const {mode,ids}=d;
  check(["auto","manual"].includes(mode)&&Array.isArray(ids)&&ids.length<=4&&new Set(ids).size===ids.length,"Choose up to four different products.");
  check(mode==="manual"||ids.length===0,"Automatic selection uses featured products.");
  for(const id of ids){
   const p=validId(id)&&s.products?.[id];
   check(p?.status==="published"&&p.image,"Choose published products with photos. A selected item may have changed.");
  }
  config.lookbook={mode,ids,revision:revision+1};
  break;
 }
 case "combo":
  check(typeof d.enabled==="boolean"&&num(d.minimum,10)&&d.minimum>=2&&num(d.percent,99)&&d.percent>0,"Use 2–10 different products and 1–99% off.");
  config.combo={enabled:d.enabled,minimum:d.minimum,percent:d.percent};
  break;
 case "shipping":
  check(num(d.fee)&&num(d.freeAt)&&num(d.low,10000),"Check shipping amounts and low-stock limit.");
  Object.assign(config,{fee:d.fee,freeAt:d.freeAt,low:d.low});break;
 case "deal":{
  const {id,kind,start,end,percent,minimum,target}=d;
  check(validId(id)&&["coupon","offer"].includes(kind)&&num(percent,100)&&percent>0&&num(minimum),"Check discount and minimum spend.");
  check(Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&end>start&&end<8640000000000000,"End must be after start.");
  let name=String(d.name||"").trim();
  check(name&&name.length<=60,"Enter a name.");
  config.deals??={};
  if(kind==="coupon"){
   name=name.toUpperCase();
   check(/^[A-Z0-9_-]{2,30}$/.test(name),"Use letters, numbers or dashes for a code.");
   check(!Object.values(config.deals).some(x=>x.id!==id&&x.kind===kind&&x.name===name),"This code already exists.");
  }else check(["All",...CATEGORIES].includes(target),"Choose a category.");
  config.deals[id]={id,kind,name,start,end,percent,minimum,target:kind==="offer"?target:"All",enabled:d.enabled!==false};
  break;
 }
 case "pause":case "remove":{
  const deal=config.deals?.[d.id];
  check(validId(d.id)&&deal,"Promotion unavailable.");
  if(action==="pause")deal.enabled=!deal.enabled;else delete config.deals[d.id];
  break;
 }
 case "import":{
  s.products??={};
  const products=importRows(d.rows,s.products,now);
  for(const p of products)s.products[p.id]=p;
  break;
 }
 default:throw Error("Unknown operation.");
 }
}
export function importRows(rows,products={},now=Date.now()){
 check(Array.isArray(rows)&&rows.length>0&&rows.length<=250,"Import 1–250 product rows at a time.");
 const seen=new Set();
 return rows.map((r,i)=>{
  const line="Row "+(i+2)+" · ";
  const text=k=>String(r[k]??"").trim();
  const id=text("code"),name=text("name"),color=text("colour")||text("color"),category=CATEGORIES.find(c=>c.toLowerCase()===text("category").toLowerCase());
  const fit=fits.find(f=>f.toLowerCase()===(text("fit")||"Regular").toLowerCase());
  const price=Math.round(Number(text("price"))*100);
  check(validId(id)&&!seen.has(id)&&!products[id],line+"Choose a unique product code.");
  seen.add(id);
  check(name&&name.length<=120&&color&&color.length<=80&&category&&fit,line+"Check the name, colour, category and fit.");
  check(num(price)&&price>=100&&/^\d+(\.\d{1,2})?$/.test(text("price")),line+"Enter a price in rupees.");
  const stock={};
  for(const size of sizes){
   const value=text(size.toLowerCase());
   if(!value)continue;
   check(/^\d+$/.test(value)&&num(Number(value),100000),line+"Check stock for "+size+".");
   stock[size]=Number(value);
  }
  check(Object.keys(stock).length,line+"Enter stock for at least one size.");
  return {id,name,styleId:id,color,fit,price,stock,sizes:Object.keys(stock),category,description:text("description").slice(0,2000),status:"draft",featured:false,image:"",tag:"",updatedAt:now};
 });
}
