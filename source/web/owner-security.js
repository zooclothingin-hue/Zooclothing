// Secrets are confined to this dialog. Never render an OTP or enrolment key in a URL.
function verifyCode(verify, key) {
  return new Promise((resolve, reject) => {
    const dialog = document.createElement("dialog");
    dialog.className = "owner-dialog";
    dialog.innerHTML = `<form><h2>Authenticator verification</h2>
  <p>${key ? "Add ZOO Clothing to your authenticator app using this setup key. Keep the key private." : "Enter the six-digit code from your authenticator app."}</p>
  <code></code><label>Verification code<input required autofocus inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6"></label>
  <p role="alert"></p><div class="toolbar"><button class="btn">Verify</button><button class="btn outline" type="button">Cancel</button></div></form>`;
    const form = dialog.querySelector("form"),
      code = form.querySelector("input");
    dialog.querySelector("code").textContent = key || "";
    let success = false;
    dialog.onclose = () => {
      dialog.replaceChildren();
      dialog.remove();
      if (success) resolve();
      else reject(Error("Verification cancelled."));
    };
    form.querySelector('[type="button"]').onclick = () => dialog.close();
    form.onsubmit = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (code.disabled) return;
      const value = code.value;
      code.value = "";
      code.disabled = true;
      dialog.oncancel = (event) => event.preventDefault();
      for (const b of form.querySelectorAll("button")) b.disabled = true;
      try {
        await verify(value);
        success = true;
        dialog.close();
      } catch (error) {
        form.querySelector("[role=alert]").textContent =
          error.code === "auth/invalid-verification-code"
            ? "Check the code and try again."
            : "Verification failed. Cancel and sign in again.";
        code.disabled = false;
        code.focus();
        dialog.oncancel = null;
        for (const b of form.querySelectorAll("button")) b.disabled = false;
      }
    };
    document.body.append(dialog);
    dialog.showModal();
  });
}
export async function finishLogin(api, auth, error) {
  const resolver = api.getMultiFactorResolver(auth, error);
  const factor = resolver.hints.find((h) => h.factorId === api.TotpMultiFactorGenerator.FACTOR_ID);
  if (!factor) throw Error("This account needs a supported authenticator app.");
  await verifyCode((code) =>
    resolver.resolveSignIn(api.TotpMultiFactorGenerator.assertionForSignIn(factor.uid, code)),
  );
}
export async function enroll(api, auth, user) {
  const mfa = api.multiFactor(user);
  if (mfa.enrolledFactors.length) throw Error("Two-step sign-in is already set up.");
  let secret;
  try {
    secret = await api.TotpMultiFactorGenerator.generateSecret(await mfa.getSession());
  } catch (error) {
    if (error.code === "auth/requires-recent-login")
      throw Error("Sign out, sign back in and try again.");
    throw Error(
      "Check that authenticator apps are enabled in Firebase Identity Platform, then sign in again.",
    );
  }
  await verifyCode(
    (code) => mfa.enroll(api.TotpMultiFactorGenerator.assertionForEnrollment(secret, code), "ZOO owner"),
    secret.secretKey,
  );
  await api.signOut(auth);
}
