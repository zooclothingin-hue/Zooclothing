// The editor owns the artwork. Only changed texture bitmaps and small
// camera updates cross to the worker. Frames never queue behind one another.
function workerClient() {
  const worker = new Worker(new URL("./tee-worker.js", import.meta.url), { type: "module" });
  let sequence = 0,
    stopped = false;
  const pending = new Map();
  worker.onmessage = ({ data: { id, result, error } }) => {
    const entry = pending.get(id);
    if (!entry) return;
    pending.delete(id);
    if (error) entry.reject(new Error(error));
    else entry.resolve(result);
  };
  function stop() {
    stopped = true;
    worker.terminate();
    for (const entry of pending.values()) entry.reject(new Error("3D worker stopped"));
    pending.clear();
  }
  worker.onerror = stop;
  worker.onmessageerror = stop;
  function send(method, state, transfer = []) {
    return new Promise((resolve, reject) => {
      if (stopped) return reject(new Error("3D worker unavailable"));
      const id = ++sequence;
      const timer = setTimeout(stop, method === "init" ? 20000 : 12000);
      pending.set(id, {
        resolve(result) {
          clearTimeout(timer);
          resolve(result);
        },
        reject(error) {
          clearTimeout(timer);
          reject(error);
        },
      });
      try {
        worker.postMessage({ id, method, state }, transfer);
      } catch (error) {
        clearTimeout(timer);
        pending.delete(id);
        reject(error);
      }
    });
  }
  return { send, stop };
}

export async function openView(stage, compact, reduced, local = false) {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "width:100%;height:100%";
  stage.replaceChildren(canvas);
  if (
    !local &&
    typeof Worker === "function" &&
    canvas.transferControlToOffscreen &&
    typeof createImageBitmap === "function"
  ) {
    let client;
    try {
      client = workerClient();
      const offscreen = canvas.transferControlToOffscreen();
      await client.send("init", { canvas: offscreen, compact, reduced }, [offscreen]);
      return {
        async render(method, state) {
          const images = await Promise.all(
            state.images.map(async ({ index, bitmap }) => ({
              index,
              bitmap: await createImageBitmap(bitmap),
            })),
          );
          return client.send(
            method,
            { ...state, images },
            images.map((image) => image.bitmap),
          );
        },
        drag: (state) => client.send("drag", state),
        stop: client.stop,
        worker: true,
      };
    } catch {
      client?.stop();
      // Transferred canvases cannot be reclaimed by the document.
      return openView(stage, compact, reduced, true);
    }
  }
  const { createView } = await import("./tee-render.js");
  const view = await createView(canvas, compact, reduced);
  return {
    render: async (method, state) => view[method](state),
    drag: async (state) => view.drag(state),
    stop() {},
  };
}
