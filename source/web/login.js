import {btn,field} from "./ui.js";

export function ownerFields(demo=false){
 return `${field("Username","username","","text",true,'autocomplete="username" autocapitalize="none" spellcheck="false"')}
 ${field("Password","password","","password",true,'autocomplete="current-password"')}
 <p class="auth-message" role="alert" hidden></p>
 <button class="btn primary-login" type="submit">Sign in</button>
 ${demo?"":'<div class="auth-separator">or</div>'+btn('<span class="google-mark" aria-hidden="true">G</span>Continue with Google',"google-login","btn google-login")}`;
}
export function loginFields(register=false){
 return `<div class="auth-options">
 ${btn('<span class="google-mark" aria-hidden="true">G</span>Continue with Google',"google-login","btn google-login")}
 <div class="auth-separator">or use email</div></div>
 ${register?field("Name","name","","text",true,'autocomplete="name" maxlength="100"'):""}
 ${field("Email","email","","email",true,'autocomplete="username" autocapitalize="none"')}
 ${field("Password","password","","password",true,register?'autocomplete="new-password" minlength="6" placeholder="At least 6 characters"':'autocomplete="current-password"')}
 <p class="auth-message" role="alert" hidden></p>
 <button class="btn primary-login" type="submit">${register?"Create account":"Sign in"}</button>`;
}
export async function performLogin(action){
 const form=document.querySelector("#auth-form");
 if(!form||form.hasAttribute("aria-busy"))return;
 const message=form.querySelector(".auth-message");
 if(message)message.hidden=true;
 const buttons=[...form.querySelectorAll("button")];
 buttons.forEach(el=>el.disabled=true);form.setAttribute("aria-busy","true");
 try{await action()}
 catch(e){
  if(!message?.isConnected)throw e;
  message.textContent=e.message;message.hidden=false;
 }finally{buttons.forEach(el=>el.disabled=false);form.removeAttribute("aria-busy")}
}
