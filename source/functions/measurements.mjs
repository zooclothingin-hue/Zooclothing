export const fieldsByCategory={
 "T-shirts":["chest","shoulder","sleeve","length"],
 Shirts:["collar","chest","shoulder","sleeve","length"],
 Hoodies:["chest","shoulder","sleeve","length"],
 Bottoms:["waist","hips","thigh","inseam","length"],
 Accessories:["circumference","width","length"]
};
export const measurements=["collar","chest","shoulder","sleeve","waist","hips","thigh","inseam","circumference","width","length"];
export const waistSizes=["26","28","30","32","34","36","38","40","42","44"];
export const fieldsFor=category=>fieldsByCategory[category]||measurements;

// Store only the product's offered sizes and populated measurement columns.
export function cleanGuide(guide,sizes,category){
 if(guide==null)return null;
 if(!["cm","in"].includes(guide.unit)||!Array.isArray(guide.sizes)||guide.sizes.length>sizes.length)
  throw Error("Check the measurement unit and sizes.");
 const rows=new Map();
 for(const row of guide.sizes){
  if(!sizes.includes(row?.size)||rows.has(row.size))throw Error("Use each product size once.");
  const clean={size:row.size};
  for(const key of fieldsFor(category)){
   const raw=row[key]??"";
   const invalid=()=>Error("Check "+row.size+" "+key+". Enter a measurement like 38 or a range like 38-40.");
   if(typeof raw!=="string"||raw.length>20)throw invalid();
   const value=raw.trim().replace(/\s*[-–—]\s*/g,"-");
   if(!value)continue;
   const parts=value.split("-");
   if(parts.length>2||parts.some(x=>!/^\d{1,3}(?:\.\d{1,2})?$/.test(x)||Number(x)<=0)||Number(parts[0])>Number(parts[1]))throw invalid();
   clean[key]=value;
  }
  rows.set(row.size,clean);
 }
 const filled=sizes.map(size=>rows.get(size)).filter(r=>r&&Object.keys(r).length>1);
 return filled.length?{unit:guide.unit,sizes:filled}:null;
}
