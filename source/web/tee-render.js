import * as T from "./tee-three.js";
import { makeGarment } from "./tee-garment.js";
import { garmentMotion } from "./tee-fabric.js";

function surface() {
  return typeof document === "undefined" ? new OffscreenCanvas(1, 1) : document.createElement("canvas");
}

// Keep the exact same camera, lights, cloth and print surfaces in worker
// and main-thread mode. No DOM access is needed by the renderer.
export async function createView(canvas, compact, reduced) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.05, 60),
    shirt = new T.Group();
  scene.add(shirt);
  camera.position.z = 8;
  const tex = new T.CanvasTexture(surface());
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const cloth = () =>
    new T.MeshStandardMaterial({ roughness: 0.91, side: T.DoubleSide, bumpMap: tex, bumpScale: 0.002 });
  const trim = cloth(),
    seam = cloth();
  const designs = Array.from({ length: 4 }, () => {
    const mat = cloth();
    mat.map = new T.CanvasTexture(surface());
    mat.map.colorSpace = T.SRGBColorSpace;
    mat.map.anisotropy = 4;
    return { mat };
  });
  makeGarment(shirt, designs, trim, seam, compact);
  const motion = garmentMotion(shirt, reduced);
  scene.add(new T.HemisphereLight(0xfffdf8, 0xafb2b0, 1.65));
  for (const [x, y, z, c, i] of [
    [-4, 5, 3, 0xfff8ef, 2],
    [4, 2, -3, 0xfff9ee, 1.5],
    [4, 1, 3, 0xf5f7ed, 0.62],
    [-3, 2, -4, 0xffffff, 1.8],
  ]) {
    const l = new T.DirectionalLight(c, i);
    l.position.set(x, y, z);
    scene.add(l);
  }
  await renderer.compileAsync?.(scene, camera).catch(() => {});
  const ray = new T.Raycaster();
  let previous = 0,
    lastFabric,
    priorAngle;
  function upload(map, bitmap) {
    const c = map.image;
    if (c.width !== bitmap.width || c.height !== bitmap.height) {
      c.width = bitmap.width;
      c.height = bitmap.height;
    }
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close?.();
    map.needsUpdate = true;
  }
  function configure({ fabric, fit, hex, images }) {
    for (const { index, bitmap } of images) upload(index === 4 ? tex : designs[index].mat.map, bitmap);
    trim.color.set(hex);
    seam.color.copy(trim.color).multiplyScalar(0.73);
    if (lastFabric !== fabric) {
      const linen = /linen|flax|hemp/i.test(fabric),
        mesh = /dry|sport|mesh|poly/i.test(fabric),
        blend = /blend|stretch|lycra/i.test(fabric);
      tex.repeat.set(linen ? 12 : 16, linen ? 16 : 24);
      for (const material of [trim, seam, ...designs.map((d) => d.mat)]) {
        material.roughness = mesh ? 0.56 : blend ? 0.72 : 0.93;
        material.bumpScale = linen ? 0.005 : blend ? 0.002 : 0.003;
      }
      lastFabric = fabric;
    }
    motion.set(fabric, fit);
  }
  function paint({ w, h, fit, zoom, angle, narrow, side }) {
    if (canvas.width !== w || canvas.height !== h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    shirt.scale.setScalar(zoom * Math.min(narrow ? 0.81 : 0.925, camera.aspect * 1.12));
    shirt.scale.x *= fit;
    shirt.rotation.y = angle;
    shirt.position.set(0, narrow ? -0.055 : -0.015, 0);
    if (side > 1) {
      shirt.scale.multiplyScalar(2);
      shirt.position.x = (side === 2 ? -1 : 1) * shirt.scale.x * 1.06;
      shirt.position.y = -0.63 * shirt.scale.y;
    }
    renderer.render(scene, camera);
  }
  function point(side, [x, y]) {
    ray.setFromCamera({ x, y }, camera);
    const uv = ray.intersectObject(designs[side].mesh, false)[0]?.uv;
    return uv && [uv.x * 1024, (1 - uv.y) * 1024];
  }
  return {
    frame(state) {
      configure(state);
      const now = performance.now();
      const settling = motion.step((now - previous) / 1000, state.angle - (priorAngle ?? state.angle));
      previous = now;
      priorAngle = state.angle;
      paint(state);
      return settling;
    },
    drag({ side, from, to }) {
      const a = point(side, from),
        b = point(side, to);
      return a && b ? [b[0] - a[0], b[1] - a[1]] : null;
    },
    capture(state) {
      configure(state);
      motion.settle();
      const previews = [];
      try {
        for (const [side, angle] of state.views) {
          paint({ w: 850, h: 850, side, angle, fit: state.fit, narrow: false, zoom: 1 / 0.925 });
          if (canvas.transferToImageBitmap) previews.push(canvas.transferToImageBitmap());
          else {
            const copy = surface();
            copy.width = copy.height = 850;
            copy.getContext("2d").drawImage(canvas, 0, 0);
            previews.push(copy);
          }
        }
        return previews;
      } finally {
        paint(state);
      }
    },
  };
}
