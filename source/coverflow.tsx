import { createRoot } from "react-dom/client";
import { CoverFlowCarousel, type CoverFlowCarouselProps } from "@/components/ui/3-d-coverflow-carousel";

export function mountCoverflow(node:HTMLElement){
  const root=createRoot(node);
  return {
    update: (props:CoverFlowCarouselProps, key:string) =>
      root.render(<CoverFlowCarousel key={key} {...props} />),
    dispose: ()=>root.unmount()
  };
}
