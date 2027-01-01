import {createServer} from "node:http";
import {demoOwner} from "./demo-owner.mjs";
import worker from "../dist/server/index.js";
const args=process.argv.slice(2);
const flag=name=>args.includes(name)?args[args.indexOf(name)+1]:undefined;
const port=Number(flag("--port")||process.env.PORT||4173);
// Only pass the upload service's server-side settings to the Worker.
const env=Object.fromEntries(["CLOUDINARY_NAME","CLOUDINARY_KEY","CLOUDINARY_SECRET"].map(key=>[key,process.env[key]]));
createServer(async(req,res)=>{
 try{
  const method=req.method,body=["GET","HEAD"].includes(method)?undefined:req;
  const request=new Request("http://"+req.headers.host+req.url,{headers:req.headers,method,body,duplex:"half"});
  const demoPath=args.includes("--demo")&&new URL(request.url).pathname;
  const response=demoPath==="/demo/owner"?await demoOwner(request):demoPath==="/config.js"
   ?new Response("window.ZOO_CONFIG={firebase:null};",{headers:{"Content-Type":"text/javascript","Cache-Control":"no-store"}})
   :await worker.fetch(request,env);
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500).end()}
}).listen(port,flag("--host")||"127.0.0.1",()=>console.log("ZOO preview ready on port",port));
