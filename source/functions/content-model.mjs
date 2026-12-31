export const CATEGORIES=["T-shirts","Hoodies","Bottoms","Accessories","Shirts"];
export const SECTIONS=["ticker","categories","featured","promo","fits"];
export const FIT_KINDS={"tees":"T-shirts","shirts":"Shirts"};
export const FIT_CUTS=["Oversized","Regular","Slim","Relaxed","Boxy"];
const guideCopy={
 tees:[
  ["Wide sleeves, dropped shoulders and a loose drape through the body.","Dropped shoulder","Longer hem",70,39,40,86],
  ["A straight cut with a natural shoulder and room to move.","Classic shoulder","Hip length",67,34,44,81],
  ["Short sleeves and a tapered waist follow the shape of your body.","Close sleeve","Tapered waist",72,43,39,73],
  ["A little extra room through the chest with an easy, loose sleeve.","Soft shoulder","Roomy body",69,36,38,78],
  ["A wide, square shape with a shorter hem that sits at the waistband.","Wide sleeve","Short hem",73,50,42,73]
 ],
 shirts:[
  ["Extra room across the shoulders and a longer hem for layering.","Dropped shoulder","Longer hem",70,37,42,89],
  ["A clean shoulder line and a straight cut through the waist.","Natural shoulder","Straight cut",67,35,35,74],
  ["A closer fit through the chest with a shaped waist and narrow sleeves.","Fitted shoulder","Shaped waist",66,34,35,72],
  ["Room through the chest and sleeves for easy layering.","Soft shoulder","Easy drape",69,38,39,87],
  ["A broad shoulder and a shorter, square hem that sits at the waist.","Wide shoulder","Short hem",71,37,41,72]
 ]
};
export const DEFAULT_FITS={heading:"Shop by fit"};
for(const kind of Object.keys(FIT_KINDS)){
 DEFAULT_FITS[kind]={
  start:kind==="tees"?"Oversized":"Relaxed",
  items:FIT_CUTS.map((cut,i)=>{
   const [description,top,bottom,x,y,u,v]=guideCopy[kind][i];
   return {cut,label:cut,description,button:"",visible:true,product:"",
    image:"assets/fit-"+kind+"-"+cut.toLowerCase()+".webp",
    points:[{label:top,x,y},{label:bottom,x:u,y:v}]};
  })
 };
}

function validateFits(gallery,allowData){
 function clean(value,max,optional=false){
  if(typeof value!=="string"||value.length>max||(!optional&&!value.trim()))
   throw Error("Check the names and descriptions in Shop by fit. Fill in the required fields and keep them within their limits.");
  return value.trim();
 }
 const out={heading:clean(gallery?.heading,30)};
 for(const kind of Object.keys(FIT_KINDS)){
  const group=gallery[kind];
  if(!FIT_CUTS.includes(group?.start)||!Array.isArray(group.items)||group.items.length!==FIT_CUTS.length||new Set(group.items.map(t=>t.cut)).size!==FIT_CUTS.length)
   throw Error("Each clothing type needs five different fits.");
  out[kind]={start:group.start,items:group.items.map(item=>{
   if(!FIT_CUTS.includes(item.cut)||!validImage(item.image,allowData))throw Error("Choose a valid photo for each fit.");
   if(typeof item.product!=="string"||!/^([a-zA-Z0-9_-]{2,64})?$/.test(item.product))throw Error("Choose a valid product for this fit.");
   if(!Array.isArray(item.points)||item.points.length!==2)throw Error("Check the photo labels.");
   const points=item.points.map(({label,x,y})=>{
    if(![x,y].every(n=>Number.isFinite(n)&&n>=3&&n<=97))throw Error("Keep both labels inside the photo.");
    return {label:clean(label,24,true),x,y};
   });
   return {cut:item.cut,label:clean(item.label,16),description:clean(item.description,125),button:clean(item.button,28,true),
    visible:item.visible!==false,image:item.image,product:item.product,points};
  })};
 }
 return out;
}

export const DEFAULT_CONTENT={
 fitGallery:DEFAULT_FITS,
 revision:1,brandName:"ZOO Clothing",logo:"assets/logo.webp",tagline:"Wear your vibe.",
 seoTitle:"ZOO Clothing — Wear Your Vibe",seoDescription:"Explore ZOO Clothing's streetwear collection. Wear your vibe. Shop apparel, manage orders and discover your own style.",
 announcement:"ZOO CLOTHING · WEAR YOUR VIBE",announcementVisible:true,
 heroEyebrow:"ZOO Clothing / Collection",heroTitle:"WEAR YOUR|VIBE.",heroSub:"Streetwear made for the way you move. Discover fresh silhouettes, everyday essentials and a style that's entirely yours.",heroButton:"Shop collection",heroTarget:"All",heroImage:"assets/hero.webp",
 ticker:["Everyday essentials","Streetwear","Own your style"],
 navItems:[{category:"All",label:"Shop all",visible:true},...CATEGORIES.map(c=>({category:c,label:c,visible:c!=="Shirts"}))],
 categoryTitle:"Shop by category",categoryText:"",categoryAutoplay:true,categoryButton:"Shop all",
 categoryCards:CATEGORIES.map((c,i)=>({category:c,label:c,image:"assets/catalog.webp",tile:[0,2,3,5,4][i],visible:c!=="Shirts"})),
 featuredTitle:"The latest drop.",featuredEyebrow:"New collection",featuredButton:"View all",featuredLimit:8,
 promoEyebrow:"ZOO Clothing",promoTitle:"STREET.\nYOUR WAY.",promoText:"Make the everyday your own. Explore easy layers, relaxed fits and versatile essentials.",promoButton:"Explore essentials",promoTarget:"T-shirts",promoImage:"assets/hero.webp",
 shopTitle:"The collection",shopText:"Find the pieces that feel like you.",wishlistTitle:"Your wishlist",wishlistText:"Keep the pieces you love close.",
 footerShop:"Shop",footerAccount:"Account",footerInfo:"Information",footerAdminLink:true,
 aboutText:"ZOO Clothing — Wear Your Vibe.",contactEmail:"",contactPhone:"",instagram:"",shippingPolicy:"Shipping details will be confirmed before launch.",returnPolicy:"Return and exchange terms will be confirmed before launch.",privacyPolicy:"Customer delivery information is used to fulfil placed orders.",
 checkoutText:"Offline payment / cash on delivery request. No money is collected online.",checkoutNote:"Shipping and taxes are not configured; amounts are catalogue totals.",
 accent:"#c8d0a3",sections:SECTIONS,enabled:{ticker:true,categories:true,featured:true,promo:true,fits:true}
};
export const TEXT_LIMITS={brandName:60,tagline:120,seoTitle:100,seoDescription:300,announcement:160,heroEyebrow:80,heroTitle:100,heroSub:500,heroButton:60,categoryTitle:100,categoryText:300,categoryButton:60,featuredTitle:100,featuredEyebrow:80,featuredButton:60,promoEyebrow:80,promoTitle:100,promoText:500,promoButton:60,shopTitle:100,shopText:300,wishlistTitle:100,wishlistText:300,footerShop:50,footerAccount:50,footerInfo:50,aboutText:1200,contactEmail:150,contactPhone:50,instagram:250,shippingPolicy:2000,returnPolicy:2000,privacyPolicy:2000,checkoutText:500,checkoutNote:500};
export const IMAGES=["logo","heroImage","promoImage"];
export const validImage=(x,allowData=false)=>typeof x==="string"&&(/^https:\/\/res\.cloudinary\.com\/[^\s"'()<>]+$/.test(x)||/^assets\/[a-z0-9_.-]+$/i.test(x)||(allowData&&/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(x)&&x.length<750000));
const clone=x=>JSON.parse(JSON.stringify(x));
export function normalizeContent(input={}){
 const c={...clone(DEFAULT_CONTENT),...(input||{})};
 if(input?.categoryAutoplay===undefined && c.categoryTitle==="Find your fit."){
  c.categoryTitle=DEFAULT_CONTENT.categoryTitle;
  if(c.categoryText==="Explore the collection by category.")c.categoryText="";
 }
 c.enabled={...DEFAULT_CONTENT.enabled,...(input?.enabled||{})};
 c.fitGallery=clone(input?.fitGallery??DEFAULT_FITS);
 const order=Array.isArray(input?.sections)?input.sections.filter(s=>SECTIONS.includes(s)):[];
 c.sections=[...new Set([...(!order.includes("ticker")?["ticker"]:[]),...order,...SECTIONS])];
 for(const k of ["navItems","categoryCards","ticker"])if(!Array.isArray(c[k]))c[k]=clone(DEFAULT_CONTENT[k]);
 return c;
}
export function validateContent(input,{allowData=false}={}){
 const c=normalizeContent(input),out={revision:c.revision};
 for(const [k,n] of Object.entries(TEXT_LIMITS)){if(typeof c[k]!=="string"||c[k].length>n)throw Error("Invalid or too long: "+k);out[k]=c[k].trim()}
 for(const k of ["brandName","seoTitle","heroTitle","heroButton","categoryTitle","featuredTitle","promoTitle","shopTitle"])if(!out[k])throw Error("Required field: "+k);
 for(const k of IMAGES){if(!validImage(c[k],allowData))throw Error("Choose a valid uploaded image for "+k);out[k]=c[k]}
 if(!/^#[0-9a-f]{6}$/i.test(c.accent))throw Error("Choose a valid accent color.");out.accent=c.accent;
 for(const k of ["heroTarget","promoTarget"]){if(!["All",...CATEGORIES].includes(c[k]))throw Error("Invalid collection target");out[k]=c[k]}
 out.announcementVisible=c.announcementVisible!==false;out.footerAdminLink=c.footerAdminLink!==false;
 if(out.contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.contactEmail))throw Error("Enter a valid contact email.");
 if(out.contactPhone&&!/^[+0-9 ()-]{5,50}$/.test(out.contactPhone))throw Error("Enter a valid contact phone.");
 if(out.instagram&&!/^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9_.]+\/?$/.test(out.instagram))throw Error("Enter a valid Instagram profile URL.");
 if(!Number.isInteger(c.featuredLimit)||c.featuredLimit<1||c.featuredLimit>24)throw Error("Featured count must be between 1 and 24.");out.featuredLimit=c.featuredLimit;
 if(!Array.isArray(c.ticker)||c.ticker.length>5||c.ticker.some(x=>typeof x!=="string"||x.length>70))throw Error("Ticker accepts up to five short messages.");out.ticker=c.ticker.map(x=>x.trim()).filter(Boolean);
 const nav=["All",...CATEGORIES];if(c.navItems.length!==nav.length||new Set(c.navItems.map(x=>x.category)).size!==nav.length)throw Error("Invalid navigation.");
 out.navItems=c.navItems.map(x=>{if(!nav.includes(x.category)||typeof x.label!=="string"||!x.label.trim()||x.label.length>40)throw Error("Invalid navigation label.");return {category:x.category,label:x.label.trim(),visible:x.visible!==false}});
 if(c.categoryCards.length!==CATEGORIES.length||new Set(c.categoryCards.map(x=>x.category)).size!==CATEGORIES.length)throw Error("Invalid category cards.");
 out.categoryAutoplay=c.categoryAutoplay!==false;
 out.categoryCards=c.categoryCards.map(x=>{
  if(typeof (x.caption??"")!=="string"||(x.caption||"").length>80||typeof (x.button??"")!=="string"||(x.button||"").length>24)throw Error("Use up to 80 characters for the slide description and 24 for the button.");
  if(!CATEGORIES.includes(x.category)||typeof x.label!=="string"||!x.label.trim()||x.label.length>40||!validImage(x.image,allowData))throw Error("Invalid category card.");return {category:x.category,label:x.label.trim(),caption:(x.caption||"").trim(),button:(x.button||"").trim(),image:x.image,tile:x.image==="assets/catalog.webp"&&Number.isInteger(x.tile)&&x.tile>=0&&x.tile<=5?x.tile:null,visible:x.visible!==false}});
 out.fitGallery=validateFits(c.fitGallery,allowData);
 out.sections=c.sections.slice();out.enabled=Object.fromEntries(SECTIONS.map(k=>[k,c.enabled[k]!==false]));return out;
}
