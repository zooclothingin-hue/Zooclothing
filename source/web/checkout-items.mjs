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
