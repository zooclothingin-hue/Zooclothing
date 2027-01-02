import { createView } from "./tee-render.js";

let view;
self.onmessage = async ({ data: { id, method, state } }) => {
  try {
    if (method === "init") {
      view = await createView(state.canvas, state.compact, state.reduced);
      self.postMessage({ id });
      return;
    }
    const result = view[method](state);
    self.postMessage({ id, result }, method === "capture" ? result : []);
  } catch (error) {
    self.postMessage({ id, error: error.message || "Unable to render T-shirt." });
  }
};
