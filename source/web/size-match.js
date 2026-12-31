import {fieldsFor} from "./measurements.mjs";
import {esc,btn,select} from "./ui.js";

// Only compare measurements that are actually present on the chosen chart.
export const dimensions=(guide,category)=>fieldsFor(category).filter(k=>guide.sizes.some(row=>row[k]));
export function recommend(guide,category,values,unit){
 const entries=dimensions(guide,category).filter(k=>String(values[k]??"").trim()!=="");
 if(!entries.length)throw Error("Enter at least one measurement.");
 const convert=guide.unit===unit?1:unit==="cm"?1/2.54:2.54;
 const input=entries.map(k=>[k,Number(values[k])*convert]);
 if(input.some(([,n])=>!Number.isFinite(n)||n<=0))throw Error("Use positive measurements.");
 const matches=[];
 for(const row of guide.sizes){
  if(!input.every(([k])=>row[k]))continue;
  let gap=0,centre=0,maxGap=0;
  for(const [key,n] of input){
   const [low,high=low]=row[key].split("-").map(Number);
   const delta=Math.max(low-n,n-high,0)/n;
   gap+=delta;
   maxGap=Math.max(maxGap,delta);
   centre+=Math.abs(n-(low+high)/2)/n;
  }
  matches.push({size:row.size,gap:gap<1e-7?0:gap,centre,maxGap});
 }
 if(!matches.length)throw Error("No size lists all those measurements. Try fewer fields or check the chart.");
 const best=matches.sort((a,b)=>a.gap-b.gap||a.centre-b.centre)[0];
 if(best.maxGap>0.1)throw Error("These measurements fall outside the chart. Check your units or compare the size guide.");
 return best;
}
export function finder(p,guide){
 return `<div class="fit-bar">${btn("Back to product","back-product","size-link")}<strong>${esc(p.name)}</strong></div>
 <h2>Find my size</h2><p>Enter one or more measurements. For length and sleeves, measure a garment that fits you well.</p>
 <form id="size-finder" autocomplete="off">
 ${select("Measure in","unit",["in","cm"],guide.unit)}
 <div class="measurements">${dimensions(guide,p.category).map(key=>`<label>${key}<input class="input" type="number" name="${key}" step="any" min="0.01" max="2540" inputmode="decimal"></label>`).join("")}</div>
 <button class="btn">Recommend a size</button>
 <div class="size-result" role="status"></div></form>`;
}
export function matchResult(p,result){
 const available=p.stock[result.size]>0;
 return `<strong>${result.gap?"Closest size":"Recommended size"} · ${esc(result.size)}</strong>
 <p>${result.gap?"Some measurements fall between sizes. Check the chart before ordering.":"Your measurements match this product’s chart."}${available?"":" This size is sold out."}</p>
 ${btn((available?"Select ":"View sold-out size ")+esc(result.size),"use-size","btn small",'data-size="'+esc(result.size)+'"')}`;
}
