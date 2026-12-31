import assert from "node:assert/strict";
import {reserveStock} from "../functions/inventory.mjs";
import {readFileSync} from "node:fs";
assert.equal(readFileSync(new URL("../functions/inventory.mjs",import.meta.url),"utf8"),readFileSync(new URL("../web/inventory.mjs",import.meta.url),"utf8"));
const product=()=>({id:"tee",name:"Tee",status:"published",sizes:["M"],stock:{M:3},price:12000,updatedAt:100});
const row=qty=>({id:"tee",size:"M",qty});
for(const bag of [[],null,[null],[row(0)],[row(101)],[row(1.5)],[row(2),row(2)]]) {
 const products={tee:product()},before=structuredClone(products);
 assert.throws(()=>reserveStock(products,bag,100));
 assert.deepEqual(products,before,"Rejected bags must not alter stock");
}
for(const stock of [undefined,NaN,-1,"3",1.5]) {
 const p=product();p.stock.M=stock;
 assert.throws(()=>reserveStock({tee:p},[row(1)],100));
}
const future=product();future.releaseAt=101;
assert.throws(()=>reserveStock({tee:future},[row(1)],100),/launched/);
const products={tee:product()};
const items=reserveStock(products,[row(1),row(2)],100);
assert.equal(products.tee.stock.M,0);
assert.ok(products.tee.updatedAt>100);
assert.equal(items.reduce((sum,item)=>sum+item.qty,0),3);
console.log("PASS: atomic stock reservation, duplicate rows, missing stock, invalid bags and scheduled products.");
