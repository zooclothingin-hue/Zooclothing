import {esc} from "./ui.js";

let stripPaused=false;
export function announcementStrip(messages){
 const lines=messages.filter(line=>line.trim());
 if(!lines.length)return "";
 const copy=lines.map(line=>`<span>${esc(line)}</span>`).join("");
 const repeat=lines.length===1?3:lines.length===2?2:1;
 const group=copy+`<div aria-hidden="true" class="ticker-extra">${copy.repeat(repeat-1)}</div>`;
 return `<div class="ticker" data-paused="${stripPaused}">
   <div class="ticker-window">
    <div class="ticker-track">
     <div class="ticker-group">${group}</div>
     <div class="ticker-group" aria-hidden="true">${group}</div>
    </div>
   </div>
   <button type="button" class="ticker-toggle" aria-label="${stripPaused?"Play":"Pause"} announcements">
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
     <path class="ticker-stop" d="M4 2h3v12H4zM10 2h3v12h-3z"/>
     <path class="ticker-go" d="M4 2L14 8L4 14Z"/>
    </svg>
   </button>
 </div>`;
}

export function observeHomepage(main){
 const ticker=main.querySelector(".ticker");
 const toggle=ticker?.querySelector(".ticker-toggle");
 const track=ticker?.querySelector(".ticker-track");
 let resize;
 if(toggle){
  toggle.onclick=()=>{
   stripPaused=!stripPaused;
   ticker.dataset.paused=String(stripPaused);
   toggle.setAttribute("aria-label",(stripPaused?"Play":"Pause")+" announcements");
  };
  if("ResizeObserver" in window){
   resize=new ResizeObserver(([entry])=>{
    // The two halves are identical. Set a steady reading speed regardless of message length.
    if(entry.contentRect.width)track.style.animationDuration=entry.contentRect.width/2/54+"s";
   });
   resize.observe(track);
  }
 }
 if(!("IntersectionObserver" in window)){ticker?.classList.add("ticker-visible");return ()=>resize?.disconnect()}
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.target===ticker){
    ticker.classList.toggle("ticker-visible",entry.isIntersecting);
   }else if(entry.isIntersecting){
    entry.target.classList.add("scroll-in");
    observer.unobserve(entry.target);
   }
  }
 },{rootMargin:"0px 0px -4% 0px"});
 if(ticker)observer.observe(ticker);
 main.querySelectorAll("#categories, #shop-by-fit, .section-heading, #collection-rail, .zoo-lookbook, .promo-copy, .promo > .photo, .fit-strip, .combo-banner, .grid > .product-card").forEach(el=>observer.observe(el));
 return ()=>{observer.disconnect();resize?.disconnect()};
}
