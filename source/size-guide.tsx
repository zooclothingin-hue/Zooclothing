import { createRoot } from "react-dom/client";
import { Ecommerce11, type SizeRow } from "@/components/ui/ecommerce11";

export function mountGuide(node:HTMLElement, guide:{unit:"in"|"cm",sizes:SizeRow[]}) {
  const root=createRoot(node);
  root.render(<Ecommerce11 heading="Size Guide" unit={guide.unit} sizes={guide.sizes}
    description={`Measurements are in ${guide.unit==="cm"?"centimetres":"inches"}. For the best fit, measure yourself and compare with the chart below.`}
    className="py-4 md:py-6" />);
  return ()=>root.unmount();
}

import DepotOrderButton from "@/components/ui/depot-order-button";
export function mountOrderButton(node:HTMLElement,label:string){
  const root=createRoot(node);
  let finish:(()=>void)|undefined;
  const draw=(checkout:"ready"|"pending"|"confirmed")=>
    root.render(<DepotOrderButton label={label} checkout={checkout}
      doneLabel="Order placed" doneMessage="Order placed." onComplete={finish}/>);
  draw("ready");
  return {
    pending:()=>draw("pending"),
    reset:()=>draw("ready"),
    confirmed:()=>new Promise<void>(resolve=>{finish=resolve;draw("confirmed")}),
    dispose:()=>{finish?.();root.unmount()}
  };
}

export { mountLookbook } from "./lookbook";
export {mountRail} from "./rail";
export {mountCoverflow} from "./coverflow";
