// Opt-in single-page measurements. Never persist or transmit visitor data.
import { onCLS, onINP, onLCP } from "web-vitals";
const panel = document.createElement("aside");
panel.setAttribute("aria-label", "Core Web Vitals for this page load");
panel.style.cssText =
  "position:fixed;z-index:2147483647;top:env(safe-area-inset-top,0px);right:0;max-width:100%;font:12px/1.5 system-ui;background:#141414;color:white;padding:6px 10px;border-radius:0 0 0 8px";
panel.innerHTML =
  '<details open><summary style="cursor:pointer">Page measurements</summary><div>Interact, then switch tabs to finalize.</div><div aria-live="polite"></div><button style="color:white;text-decoration:underline;background:none;border:none">Dismiss</button></details>';
panel.querySelector("button").onclick = () => panel.remove();
document.body.append(panel);
const values = { LCP: "waiting", INP: "waiting", CLS: "waiting" };
const display = panel.querySelector("[aria-live]");
function render() {
  display.replaceChildren(
    ...Object.entries(values).map(([name, value]) => {
      const row = document.createElement("div");
      row.textContent = name + "  " + value;
      return row;
    }),
  );
}
render();
function report({ name, value, rating }) {
  values[name] = (name === "CLS" ? value.toFixed(3) : Math.round(value) + " ms") + " · " + rating;
  render();
}
for (const observe of [onCLS, onINP, onLCP]) observe(report, { reportAllChanges: true });
