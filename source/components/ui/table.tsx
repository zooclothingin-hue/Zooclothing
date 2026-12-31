import type { ComponentProps } from "react";
import {cn} from "@/lib/utils";

export function Table({className,...props}:ComponentProps<"table">){
  return <table className={cn("w-full text-sm",className)} {...props} />
}
export function TableHeader(props:ComponentProps<"thead">){return <thead {...props}/>}
export function TableBody(props:ComponentProps<"tbody">){return <tbody {...props}/>}
export function TableRow(props:ComponentProps<"tr">){return <tr {...props}/>}
export function TableHead(props:ComponentProps<"th">){return <th scope="col" {...props}/>}
export function TableCell(props:ComponentProps<"td">){return <td {...props}/>}
