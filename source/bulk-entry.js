import Papa from 'papaparse';
import {readSheet} from 'read-excel-file/universal-single-thread';
export async function parseProducts(file){
 if(!file?.size||file.size>3*1024*1024)throw Error("Select a CSV or XLSX file under 3 MB.");
 let data;
 if(/\.xlsx$/i.test(file.name))data=await readSheet(await file.arrayBuffer());
 else if(/\.csv$/i.test(file.name)){
  const results=Papa.parse(await file.text(),{skipEmptyLines:"greedy"});
  if(results.errors.length)throw Error("Check your CSV columns and quotation marks.");
  data=results.data;
 }else throw Error("Use .xlsx or .csv format.");
 if(!data.length)throw Error("The file is empty.");
 const keys=data.shift().map(x=>String(x??"").trim().toLowerCase());
 if(keys.some((k,i)=>!k||keys.indexOf(k)!==i))throw Error("Use one unique heading per column.");
 return data.filter(row=>row.some(v=>v!=null&&String(v).trim())).map((row,i)=>{
  if(row.length>keys.length)throw Error("Extra columns on row "+(i+2));
  return Object.fromEntries(keys.map((k,j)=>[k,row[j]??""]));
 });
}
