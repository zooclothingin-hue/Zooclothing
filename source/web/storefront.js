import {icon,esc,safe,money,btn} from "./ui.js";
import {angles} from "./shopping.mjs";

export function deliveryMeter(q,settings){
 if(q.subtotal==null)return "";
 const net=q.total-q.shipping;
 const goal=settings.fee>0?settings.freeAt||0:0;
 if(settings.fee>0&&!goal)return "";
 const remaining=Math.max(0,goal-net);
 const completed=remaining===0;
 const message=completed?(goal?"You qualify for free delivery":"Free delivery on all orders"):"Add "+money(remaining)+" more for free delivery";
 const fraction=goal?Math.min(net/goal,1):1;
 return `<div class="delivery-meter ${completed?"qualified":""}" role="status">
 <div>${icon(completed?"check":"truck")}<strong>${message}</strong></div>
 <div class="delivery-track" role="progressbar" aria-label="Free delivery" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(fraction*100)}" aria-valuetext="${message}">
 <div style="--progress:${fraction}"></div></div></div>`;
}

export function mobileTabs(page,hasAlerts){
 const links=[["home","Home","home"],["shop","Shop","dashboard"],["wishlist","Wishlist","heart"],["orders","Orders","box"],["account","Profile","user"]];
 return '<nav class="bottom-tabs" aria-label="Mobile navigation">'+links.map(([path,label,symbol])=>
  btn(icon(symbol)+label,path==="shop"?"category":path,"tab-link"+(path==="wishlist"&&hasAlerts?" has-alert":""),
   (path===page?'aria-current="page" ':"")+(path==="shop"?'data-cat="All"':""))
 ).join("")+"</nav>";
}

// Transform only plain, versioned Cloudinary uploads. Leave signed URLs intact.
export function cardSource(url,hover=false){
 const original=safe(url),attr=hover?"data-src":"src";
 const match=original.match(/^(https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/)(v\d+\/[\w./-]+)$/);
 if(!match)return attr+'="'+esc(original)+'"';
 const at=w=>match[1]+"c_limit,f_auto,q_auto,w_"+w+"/"+match[2];
 const variants=[320,480,720,960].map(w=>at(w)+" "+w+"w").join(", ");
 return 'data-original="'+esc(original)+'" sizes="(max-width: 740px) 50vw, (max-width: 1100px) 33vw, 25vw" '+attr+'set="'+esc(variants)+'" '+attr+'="'+esc(at(720))+'"';
}

export function cardImages(p){
 const alt=angles.map(k=>p.photos?.[k]).find(src=>src&&src!==p.image);
 const tile=p.image==="assets/catalog.webp"&&Number.isInteger(p.tile)?p.tile:null;
 const crop=tile===null?"":` style="width:300%;height:200%;left:-${tile%3*100}%;top:-${Math.floor(tile/3)*100}%;object-fit:fill"`;
 return `<span class="card-frame">
 <img class="card-photo" decoding="async" loading="lazy" ${cardSource(p.image)} alt="${esc(p.name)}"${crop}>
 ${alt?`<img class="card-photo alt-view" decoding="async" loading="lazy" ${cardSource(alt,true)} alt="">`:""}
 </span>`;
}

export function skeleton(){
 return '<main id="main" class="catalogue-loading" aria-busy="true" aria-label="Loading products"><div class="placeholder-header"></div><section class="section"><div class="placeholder-title"></div><div class="grid">'+
 '<div aria-hidden="true"><div class="product-media"></div><div class="placeholder-label"></div><div class="placeholder-price"></div></div>'.repeat(6)+'</div></section></main>';
}
