import {safe} from "./ui.js";

export function carouselProps(content,open,selectedCategory){
 const items=content.categoryCards.filter(card=>card.visible!==false).map(card=>({
  category:card.category, titleLine1:card.label||card.category, img:safe(card.image),
  tile:card.tile, desc:card.caption, ctaText:card.button||"Shop now"
 }));
 return {
  items,sectionLabel:content.categoryTitle,subtitle:content.categoryText,allLabel:content.categoryButton,
  initialIndex:Math.max(0,items.findIndex(item=>item.category===selectedCategory)),
  autoplay:!selectedCategory&&content.categoryAutoplay!==false,
  onCtaClick:item=>open(item.category),onShopAll:()=>open("All")
 };
}

export function mergeCarousel(published,draft){
 const merged={...published,enabled:{...published.enabled,categories:draft.enabled.categories}};
 for(const key of ["categoryCards","categoryTitle","categoryText","categoryButton","categoryAutoplay"]){
  merged[key]=draft[key];
 }
 return merged;
}

export function drawCarousel(host){
 let mounted,disposed=false,last;
 import("./size-guide.js").then(({mountCoverflow})=>{
  if(!disposed&&host.isConnected){
   mounted=mountCoverflow(host);
   if(last)mounted.update(...last);
  }
 }).catch(()=>{if(!disposed)host.classList.add("cf-fallback")});
 return {
  update(props,key="shop"){last=[props,key];mounted?.update(...last)},
  dispose(){disposed=true;mounted?.dispose()}
 };
}
