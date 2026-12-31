// Run locally as the Firebase project owner. Never deploy this script as a function.
const localRequire=require("node:module").createRequire(require.resolve("./functions/index.cjs"));
const {initializeApp,applicationDefault}=localRequire("firebase-admin/app");
const {getAuth}=localRequire("firebase-admin/auth");
const {createInterface}=require("node:readline/promises");
const prompt=createInterface({input:process.stdin,output:process.stdout});
async function assign(){
 const uid=(await prompt.question("Firebase UID of the verified ZOO owner: ")).trim();
 if(!uid||uid.length>128)throw Error("Invalid UID.");
 const auth=getAuth(initializeApp({projectId:"zoo-clothing",credential:applicationDefault()}));
 const account=await auth.getUser(uid);
 if(!account.email||account.disabled)throw Error("Choose an active account with an email.");
 console.log("Target for store administrator access",account.email,account.uid);
 if(account.customClaims?.admin===true)return console.log("Already a store administrator.");
 const check=await prompt.question("Type the account email to confirm administrator access, or press Enter to cancel: ");
 if(check.trim()!==account.email)return console.log("No changes made.");
 await auth.setCustomUserClaims(uid,{...account.customClaims,admin:true});
 if((await auth.getUser(uid)).customClaims?.admin!==true)throw Error("Unable to verify the admin role.");
 console.log("Administrator access verified. Sign out and back in at /admin.html.");
}
assign().catch(e=>{console.error("Admin setup stopped.",e.code||"Check the project, UID and local credentials.");process.exitCode=1}).finally(()=>prompt.close());
