// Run locally as the Firebase project owner. Never deploy this script as a function.
let localRequire=require("node:module").createRequire(require.resolve("./functions/index.cjs"));
try{localRequire.resolve("firebase-admin/app")}catch{
 localRequire=require("node:module").createRequire(require.resolve("../source/functions/index.js"));
}
const ownerEmail="zooclothingin@gmail.com";
const {initializeApp,applicationDefault}=localRequire("firebase-admin/app");
const {getAuth}=localRequire("firebase-admin/auth");
const {createInterface}=require("node:readline/promises");
const prompt=createInterface({input:process.stdin,output:process.stdout});
async function assign(){
 const auth=getAuth(initializeApp({projectId:"zoo-clothing",credential:applicationDefault()}));
 const account=await auth.getUserByEmail(ownerEmail);
 const uid=account.uid;
 if(account.disabled||account.email!==ownerEmail||!account.emailVerified||
    !account.providerData.some(p=>p.providerId==="google.com"&&p.email===ownerEmail)){
  throw Error("Sign in with the verified owner Google account first.");
 }
 const password=process.env.ZOO_OWNER_PASSWORD;
 if(password&&password.length<6)throw Error("Choose a Firebase password with at least six characters.");
 console.log("Verified Google owner",account.email,uid);
 console.log(password?"Set the Firebase password and owner role.":"Set the owner role and keep the current Firebase password.");
 const check=await prompt.question("Enter the owner email to confirm, or press Enter to cancel: ");
 if(check.trim()!==ownerEmail)return console.log("No changes made.");
 if(password)await auth.updateUser(uid,{password});
 if(account.customClaims?.admin!==true)await auth.setCustomUserClaims(uid,{...account.customClaims,admin:true});
 if((await auth.getUser(uid)).customClaims?.admin!==true)throw Error("Unable to verify the admin role.");
 console.log("Administrator access verified. Sign out and back in at /admin.html.");
}
assign().catch(e=>{console.error("Admin setup stopped.",e.code||"Check the verified Google owner, password requirements and local credentials.");process.exitCode=1}).finally(()=>prompt.close());
