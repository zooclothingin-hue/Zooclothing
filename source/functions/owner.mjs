// Called only after Firebase has verified the ID token.
export const ownerEmail="zooclothingin@gmail.com";
export function isOwner(claims){
 return claims?.admin===true&&claims.email===ownerEmail&&claims.email_verified===true&&
  ["password","google.com"].includes(claims.firebase?.sign_in_provider);
}
