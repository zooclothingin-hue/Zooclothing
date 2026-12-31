export function focusableElements(root){
 return [...root.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],summary,[tabindex="0"]')]
  .filter(el=>el.getClientRects().length>0&&!el.closest('[hidden],[inert]')&&getComputedStyle(el).visibility!=="hidden");
}
export function labelScrollRegions(root){
 for(const el of root.querySelectorAll('.table-wrap,.compare-scroll')){
  el.tabIndex=0;el.setAttribute('role','region');
  el.setAttribute('aria-label','Scrollable table');
 }
}
