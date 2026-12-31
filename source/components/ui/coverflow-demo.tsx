import { CoverFlowCarousel } from "@/components/ui/3-d-coverflow-carousel";

export default function Demo() {
  return (
    <div>
      <CoverFlowCarousel items={["T-shirts","Hoodies","Bottoms","Accessories","Shirts"].map((titleLine1,i)=>({
        titleLine1, img:"assets/catalog.webp", tile:[0,2,3,5,4][i], ctaUrl:"#shop", ctaText:"Shop now"
      }))} />
    </div>
  );
}
