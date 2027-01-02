// Run locally with Application Default Credentials after approving Identity Platform.
// This enables the provider. Each owner must still enrol from Admin Settings.
const {createRequire}=require("node:module");
let local=createRequire(require.resolve("./functions/index.cjs"));
try{local.resolve("firebase-admin/app")}catch{
 local=createRequire(require.resolve("../source/functions/index.js"));
}
async function enable(){
 if(process.argv[2]!=="--enable-for-zoo-clothing"){
  console.log("No changes made. After the Identity Platform upgrade, run with --enable-for-zoo-clothing.");
  return;
 }
 const {initializeApp,applicationDefault}=local("firebase-admin/app");
 const {getAuth}=local("firebase-admin/auth");
 const app=initializeApp({projectId:"zoo-clothing",credential:applicationDefault()});
 const manager=getAuth(app).projectConfigManager();
 const current=(await manager.getProjectConfig()).multiFactorConfig||{};
 const providers=current.providerConfigs||[];
 const enabled=p=>p.totpProviderConfig&&p.state==="ENABLED";
 if(providers.some(enabled))return console.log("Authenticator apps are already enabled.");
 const next=await manager.updateProjectConfig({multiFactorConfig:{
  ...current,state:"ENABLED",providerConfigs:[
   ...providers.filter(p=>!p.totpProviderConfig),
   {state:"ENABLED",totpProviderConfig:{adjacentIntervals:1}}
  ]
 }});
 if(!next.multiFactorConfig?.providerConfigs?.some(enabled))throw Error("Provider not enabled.");
 console.log("Authenticator apps enabled. Sign in and choose Set up authenticator in Admin Settings.");
}
enable().catch(e=>{
 console.error("Check the Identity Platform upgrade and local Firebase admin credentials.",e.code||"");
 process.exitCode=1;
});
