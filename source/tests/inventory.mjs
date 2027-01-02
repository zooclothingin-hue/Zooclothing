import assert from "node:assert/strict";
import {reserveStock,restoreStock} from "../functions/inventory.mjs";
import {checkoutAttempt} from "../web/checkout-items.mjs";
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
assert.throws(()=>restoreStock(products,[...items,{...items[0],size:"XL"}]),/Restore/);
assert.equal(products.tee.stock.M,0);
restoreStock(products,items,101);
assert.equal(products.tee.stock.M,3);
const storage=new Map();
globalThis.sessionStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)};
const attempt=checkoutAttempt("buyer",false,[row(1)]);
const reloaded=await import("../web/checkout-items.mjs?reload");
const retry=reloaded.checkoutAttempt("buyer",false,[row(1)]);
assert.equal(retry.id,attempt.id);
assert.notEqual(reloaded.checkoutAttempt("other",false,[row(1)]).id,retry.id);
assert.notEqual(reloaded.checkoutAttempt("buyer",true,[row(1)]).id,retry.id);
assert.notEqual(reloaded.checkoutAttempt("buyer",false,[row(2)]).id,retry.id);
retry.complete();
assert.notEqual(reloaded.checkoutAttempt("buyer",false,[row(1)]).id,retry.id);
console.log("PASS: cancellation rollback, retry identity across reloads, purchases and accounts.");
console.log("PASS: atomic stock reservation, duplicate rows, missing stock, invalid bags and scheduled products.");
