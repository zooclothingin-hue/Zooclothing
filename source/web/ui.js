export const $=s=>document.querySelector(s);
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const safe=v=>{v=String(v||"");return /^https:\/\/[^\s"'()<>]+$/i.test(v)||/^assets\/[a-z0-9_.-]+$/i.test(v)||/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(v)?v:"assets/catalog.webp"};
export const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2,minimumFractionDigits:Number(n)%100?2:0}).format((Number(n)||0)/100);
export const date=n=>new Date(n||Date.now()).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
export const icons={
 hanger:'<path d="M9 6a3 3 0 1 1 3 3v2L2.7 17a1.2 1.2 0 0 0 .7 2.2h17.2a1.2 1.2 0 0 0 .7-2.2L12 11"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
 eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',
 truck:'<path d="M2 17V5h12v12H9m5-9h4l4 5v4h-2m-6 0h2M2 17h2"/><circle cx="6.5" cy="17" r="2.3"/><circle cx="18" cy="17" r="2.3"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',heart:'<path d="M20.8 8.6c0-4.2-5.2-6-8.8-1.8-3.6-4.2-8.8-2.4-8.8 1.8 0 6 8.8 11.5 8.8 11.5s8.8-5.5 8.8-11.5Z"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',bag:'<path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',dashboard:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',box:'<path d="M3 7l9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10"/>',image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m3 17 5-4 4 3 4-5 5 6"/>',edit:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/>',receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6M9 16h4"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3"/>',logout:'<path d="M10 3H4v18h6M9 12h12m-4-4 4 4-4 4"/>',chart:'<path d="M3 3v18h18M7 16l5-6 4 3 5-7"/>'};
export const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[n]||icons.box)+'</svg>';
export const btn=(label,action,cls="btn",extra="")=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+extra+'>'+label+'</button>';
export const iconBtn=(n,label,action,extra="")=>'<button type="button" class="icon-btn '+(action==="menu"?"mobile-menu":action==="admin-menu"?"admin-mobile":action==="close"?"close":"")+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" data-action="'+action+'" '+extra+'>'+icon(n)+'</button>';
export function get(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
export function put(key,v){localStorage.setItem(key,JSON.stringify(v))}
export function photo(p,cls=""){return '<div role="img" aria-label="'+esc(p.name||p.alt||"Clothing")+'" class="photo '+(p.tile!=null&&p.image==="assets/catalog.webp"?"sheet tile-"+p.tile:"")+' '+cls+'" style="background-image:url(&quot;'+esc(safe(p.image||p.url))+'&quot;)"></div>'}
export function heroImg(content){return '<div class="hero-image" style="background-image:url(&quot;'+esc(safe(content.heroImage))+'&quot;)"></div>'}
export function status(v){return '<span class="pill '+(["Delivered","Paid","published"].includes(v)?"green":v==="Cancelled"?"red":["Placed","Pending","Packed"].includes(v)?"orange":"")+'">'+esc(v)+'</span>'}
export const field=(label,name,value="",type="text",required=false,extra="")=>'<div class="field"><label for="'+name+'">'+esc(label)+'</label><input id="'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(required?"required":"")+' '+extra+'></div>';
export const textarea=(label,name,value="")=>'<div class="field"><label for="'+name+'">'+esc(label)+'</label><textarea id="'+name+'" name="'+name+'">'+esc(value)+'</textarea></div>';
export const select=(label,name,opts,value)=>'<div class="field"><label for="'+name+'">'+esc(label)+'</label><select id="'+name+'" name="'+name+'">'+opts.map(v=>'<option '+(v===value?"selected":"")+' value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select></div>';
