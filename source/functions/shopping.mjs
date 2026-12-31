export const fits=["Regular","Oversized","Relaxed","Slim","Boxy","Wide leg","One size"],angles=["Back","Side","Fabric"];
export function delivery(pin,zones){
 if(!/^[1-9]\d{5}$/.test(pin))throw Error("Enter a valid 6-digit PIN.");
 const zone=Object.values(zones||{}).filter(z=>String(pin).startsWith(z.prefix)).sort((a,b)=>b.prefix.length-a.prefix.length)[0];
 if(!zone)throw Error("Delivery unavailable for this PIN.");
 return zone;
}
export function matches(p,f){
 const sizes=f.size?[f.size]:p.sizes;
 return (!f.color||p.color===f.color)&&(!f.fit||p.fit===f.fit)&&(!f.min||p.price>=Number(f.min)*100)&&(!f.max||p.price<=Number(f.max)*100)
 &&sizes.every(s=>p.sizes.includes(s))&&(!f.available||(f.available==="In stock"?sizes.some(s=>p.stock[s]>0):sizes.every(s=>!p.stock[s])));
}
export function reviewData(d){
 if(!Number.isInteger(d.rating)||d.rating<1||d.rating>5||typeof d.name!=="string"||!d.name.trim()||d.name.length>48||typeof d.comment!=="string"||!d.comment.trim()||d.comment.length>600)throw Error("Enter a name, rating and review.");
 return {name:d.name.trim(),comment:d.comment.trim(),rating:d.rating,createdAt:Date.now()};
}
export function zonesData(z){
 if(!Array.isArray(z)||z.length>100||new Set(z.map(x=>x.prefix)).size!==z.length||z.some(x=>!/^[1-9]\d{0,5}$/.test(x.prefix)||!Number.isInteger(x.min)||!Number.isInteger(x.max)||x.min<1||x.max<x.min||x.max>90))throw Error("Use unique PIN prefixes and a delivery range of 1–90 days.");
 return z;
}
