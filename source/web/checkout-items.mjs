// A direct purchase is a single variant. An expired selection cannot fall back to the bag.
export function directPurchase(p,size,qty){
 if(!p||p.status!=="published"||!p.sizes.includes(size)||!Number.isInteger(qty)||qty<1||qty>100||!(p.stock[size]>=qty))return [];
 return [{id:p.id,size,qty}];
}
export function checkoutItems(buy,direct,bag){
 return buy?direct:bag;
}
export function bagAfterOrder(buy,ordered,bag){
 if(buy||JSON.stringify(bag)!==JSON.stringify(ordered))return bag;
 return [];
}

// Keep an uncertain submission recoverable across reloads in the same tab.
// No addresses, phone numbers or payment details belong in browser storage.
const attempts=new Map();
export function checkoutAttempt(uid,buy,items,create=true){
 const key="zoo-checkout-v1:"+JSON.stringify([uid,buy,items.map(x=>[x.id,x.size,x.qty])]);
 let id=attempts.get(key);
 try{id??=sessionStorage.getItem(key)}catch{}
 if(!id||!/^[a-f0-9-]{36}$/.test(id)){
  if(!create)return null;
  id=crypto.randomUUID();
 }
 attempts.set(key,id);
 try{sessionStorage.setItem(key,id)}catch{}
 return {id,complete(){
  if(attempts.get(key)===id)attempts.delete(key);
  try{if(sessionStorage.getItem(key)===id)sessionStorage.removeItem(key)}catch{}
 }};
}
