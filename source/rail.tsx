import {createRoot} from "react-dom/client";
import ClothingRailHero, {type RailGarment} from "@/components/ui/product-rail-gallery";

export function mountRail(node:HTMLElement, items:RailGarment[], shop:(id:string)=>void){
  const root=createRoot(node);
  root.render(<ClothingRailHero items={items} autoplay interval={3600}
    aria-label="New collection" caption="Slide the hangers or select a piece to explore."
    onShop={id=>requestAnimationFrame(()=>shop(id))}/>);
  return ()=>root.unmount();
}
