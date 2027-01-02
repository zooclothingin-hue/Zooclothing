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
 let account;
 try{account=await auth.getUserByEmail(ownerEmail)}
 catch(e){if(e.code!=="auth/user-not-found")throw e}
 if(account&&(account.disabled||account.email!==ownerEmail||!account.emailVerified))
  throw Error("The owner account must have a verified email and must not be disabled.");
 const password=process.env.ZOO_OWNER_PASSWORD;
 if(!password||password.length<16)throw Error("Set ZOO_OWNER_PASSWORD to a Firebase password with at least sixteen characters.");
 console.log(account?"Verified existing owner account:":"Create owner account:",ownerEmail);
 console.log("Set the Firebase password and owner role. Google sign-in will not grant admin access.");
 const check=await prompt.question("Enter the owner email to confirm, or press Enter to cancel: ");
 if(check.trim()!==ownerEmail)return console.log("No changes made.");
 if(account)await auth.updateUser(account.uid,{password});
 else account=await auth.createUser({email:ownerEmail,password,emailVerified:true});
 const uid=account.uid;
 if(account.customClaims?.admin!==true)await auth.setCustomUserClaims(uid,{...account.customClaims,admin:true});
 if((await auth.getUser(uid)).customClaims?.admin!==true)throw Error("Unable to verify the admin role.");
 console.log("Administrator access verified. Sign out and back in at /admin.html.");
}
assign().catch(e=>{console.error("Admin setup stopped.",e.code||"Check the verified owner account, password requirements and local credentials.");process.exitCode=1}).finally(()=>prompt.close());
