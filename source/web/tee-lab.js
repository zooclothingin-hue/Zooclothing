import * as T from "./tee-three.js";
// Keep one editor while the store redraws after a catalogue or navigation update.
let editor;
export function mountTeeLab(host) {
  if (!editor) {
    const element = document.createElement("div");
    const root = element.attachShadow({ mode: "open" });
    root.innerHTML = `<style>* {
  box-sizing: border-box;
}
:host {
  display: block;
  font:
    15px Arial,
    sans-serif;
}
.layout {
  background: #f7f7f3;
  color: #101010;
  display: grid;
  grid-template-columns: 1fr min(36%, 430px);
  max-width: 1600px;
  margin: auto;
  padding: 0 5%;
}
section {
  position: relative;
  isolation: isolate;
  min-height: 650px;
  overflow: hidden;
  background: linear-gradient(145deg, #f0f1e9, #e7e9df);
  border: 1px solid #dedfd5;
  border-radius: 5px 0 0 5px;
}
#stage {
  position: absolute;
  inset: 0;
  touch-action: pan-y;
  cursor: grab;
}
canvas {
  display: block;
}
#stage:active {
  cursor: grabbing;
}
.ring {
  position: absolute;
  bottom: 15%;
  width: 58%;
  height: 8%;
  left: 21%;
  border-radius: 100%;
  background: radial-gradient(ellipse, #292d2040, transparent 69%);
  filter: blur(7px);
}
#stage canvas {
  filter: drop-shadow(6px 14px 12px #24271926);
}
.brand {
  position: absolute;
  top: 5%;
  left: 7%;
  pointer-events: none;
}
.title {
  font: 700 clamp(2rem, 4vw, 3.4rem) / 1.03 Arial;
  letter-spacing: -0.045em;
  margin: 12px 0;
}
small {
  font: 700 11px Arial;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #505348;
}
.badge {
  position: absolute;
  top: 5%;
  right: 6%;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #151710;
  background: var(--olive, #c8d0a3);
  padding: 7px 10px;
  letter-spacing: 0.1em;
}
button,
label.upload {
  border: 1px solid #deded8;
  color: inherit;
  background: #fff;
  letter-spacing: 0.045em;
  min-height: 44px;
  font: 600 14px Arial;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
}
button:hover,
label.upload:hover {
  border-color: #657645;
}
button:focus-visible,
input:focus-visible,
label:focus-within {
  outline: 2px solid #657645;
  outline-offset: 3px;
}
.tools,
.row,
.tabs,
.palette {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tools {
  position: absolute;
  bottom: 4%;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
}
.tools button {
  width: 44px;
  border-radius: 50%;
  background: #fff;
  font-size: 20px;
}
.tools span {
  margin: 0 10px;
  color: #505348;
  font-size: 13px;
}
.row {
  justify-content: space-between;
}
aside {
  background: #fff;
  border: 1px solid #deded8;
  border-radius: 0 5px 5px 0;
  padding: clamp(18px, 2.3vw, 38px);
  display: flex;
  flex-direction: column;
  justify-content: center;
}
h3 {
  margin: 0;
  font-size: 26px;
  letter-spacing: -1px;
}
aside small {
  color: #66695e;
}
hr {
  border: none;
  border-top: 1px solid #deded8;
  margin: 21px 0;
}
.palette {
  margin: 15px 0 23px;
  gap: 14px;
}
.palette button {
  background: var(--c);
  width: 34px;
  min-height: 34px;
  border-radius: 50%;
  border: 2px solid white;
  outline: 1px solid #deded8;
}
.palette button[aria-pressed="true"] {
  outline: 2px solid #101010;
  outline-offset: 2px;
}
.tabs {
  margin: 12px 0;
}
.tabs > * {
  flex: 1;
}
#spin[aria-pressed="true"],
.tabs button[aria-pressed="true"] {
  background: #101010;
  border-color: #101010;
  color: white;
}
input[type="text"] {
  width: 100%;
  background: #fff;
  border: 1px solid #deded8;
  padding: 14px;
  color: #101010;
  font: 400 16px Arial;
  border-radius: 0;
  margin: 12px 0;
}
input[type="range"] {
  width: 100%;
  accent-color: #151610;
  margin: 12px 0 20px;
}
.upload {
  position: relative;
  overflow: hidden;
}
.upload input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  cursor: pointer;
}
.hint,
output {
  color: #66695e;
  font-size: 13px;
}
#save {
  width: 100%;
  background: #101010;
  color: #fff;
  font-size: 16px;
  min-height: 52px;
  justify-content: space-between;
  padding: 0 20px;
}
#save span {
  font-size: 22px;
}
@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr 320px;
    padding-inline: 4%;
  }
  .tools {
    gap: 5px;
  }
  .tools span {
    margin: 0 3px;
  }
  .palette {
    gap: 10px;
  }
}
@media (max-width: 740px) {
  .layout {
    display: block;
    padding: 0 4% 16px;
  }
  section {
    border-radius: 5px 5px 0 0;
    position: sticky;
    top: 68px;
    z-index: 2;
    min-height: 0;
    height: clamp(310px, min(116vw, 51svh), 570px);
  }
  aside {
    margin: 0;
    padding: 20px;
    border-radius: 0 0 5px 5px;
  }
  .tools {
    bottom: 3%;
  }
  .tools button {
    width: 40px;
    min-height: 40px;
  }
  .tools span {
    font-size: 12px;
  }
  .brand {
    left: 5%;
    top: 4%;
  }
  .badge {
    right: 5%;
    top: 5%;
  }
  .ring {
    bottom: 16%;
    width: 78%;
    left: 11%;
  }
  small {
    font-size: 10px;
  }
  h3 {
    font-size: 23px;
  }
  hr {
    margin: 16px 0;
  }
  .palette {
    margin-bottom: 18px;
  }
}
@media (max-width: 740px) and (max-height: 630px) {
  section {
    position: relative;
  }
}
@media (max-width: 370px) {
  .palette {
    gap: 6px;
  }
  .palette button {
    width: 30px;
    min-height: 30px;
  }
  .tools {
    gap: 3px;
  }
  button,
  label.upload {
    font-size: 12px;
  }
  .badge {
    font-size: 9px;
    padding: 5px;
  }
  .brand small {
    letter-spacing: 0.1em;
  }
}
@media (min-width: 741px) and (max-width: 900px) {
  section {
    min-width: 0;
  }
}
</style><div class="layout"><section><div class=ring></div><div id=stage tabindex=0 role=group aria-label="3D T-shirt. Drag or use arrow keys to turn."></div>
<div class=brand><small>ZOO / CUSTOM T-SHIRTS</small><h2 class="title">TEE <span>LAB</span></h2></div><small class=badge id=status>Live 3D</small>
<div class=tools><button id=spin aria-label="Auto rotate" aria-pressed=false>⟳</button><span id=hint>Drag to rotate</span><button id=minus aria-label="Zoom out">−</button><button id=plus aria-label="Zoom in">+</button><button id=reset aria-label="Reset view">⤾</button></div></section>
<aside><div class=row><h3>Design your tee</h3><small>OVERSIZED</small></div><hr>
<div class=row><b>T-shirt colour</b><output id=name></output></div><div class=palette></div>
<b>Print side</b><div class=tabs><button id=front>Front</button><button id=back>Back</button></div><hr>
<div class=row><b>Artwork</b><button id=clear style="min-height:28px;background:none;border:0;color:#101010;text-decoration:underline;text-underline-offset:4px">Clear</button></div>
<div role="alert" id="upload-error"></div><input id=word aria-label="Custom text" type=text maxlength=24 placeholder="Enter your text">
<div class=tabs style="margin-top:0"><button id=graphic>✦ &nbsp; ZOO print</button><label class=upload>↑ &nbsp; Upload<input type=file accept="image/png,image/jpeg,image/webp" id=file aria-label="Upload artwork"></label></div>
<div class=row style="margin-top:21px"><label for=size>Print size</label><output id=percent></output></div><input id=size type=range min=35 max=125>
<button id=save>Save preview <span>↓</span></button></aside></div>`;
    setup(root);
    editor = element;
  }
  host.replaceChildren(editor);
}
function setup(root) {
  const $ = (id) => root.getElementById(id),
    stage = $("stage"),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.05, 60),
    shirt = new T.Group();
  scene.add(shirt);
  camera.position.z = 8;
  const palette = [
    ["Chalk", "#eceae5"],
    ["Carbon", "#282831"],
    ["Iris", "#9b83ee"],
    ["Sage", "#a8b88c"],
    ["Cobalt", "#344bd7"],
    ["Cherry", "#ba2942"],
  ];
  let color = 0,
    side = 0,
    angle = -0.29,
    target = angle,
    zoom = 1,
    spin = false,
    dirty = true,
    renderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    stage.append(renderer.domElement);
  } catch {
    $("status").textContent = "2D mode";
    $("hint").textContent = "WebGL unavailable";
  }
  const { sin, cos, abs, PI, sqrt, pow } = Math;
  const fabric = document.createElement("canvas");
  fabric.width = fabric.height = 256;
  const fc = fabric.getContext("2d");
  for (let i = 0; i < 65536; i++) {
    fc.fillStyle = "hsl(0,0%," + (30 + Math.random() * 40) + "%)";
    fc.fillRect(i % 256, i >> 8, 1, 1);
  }
  const tex = new T.CanvasTexture(fabric);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(4, 5);
  const cloth = () =>
    new T.MeshStandardMaterial({ roughness: 0.91, side: T.DoubleSide, bumpMap: tex, bumpScale: 0.002 });
  const trim = cloth(),
    seam = cloth();
  const designs = [0, 1].map((_, i) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const mat = cloth();
    mat.map = map;
    return { canvas, mat, text: i ? "" : "ZOO", graphic: !i, size: 94, img: null };
  });
  function surface(fn, mat, n = 84, m = 64, reverse = false) {
    const p = [],
      uv = [],
      idx = [],
      geo = new T.BufferGeometry();
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m,
          [x, y, z] = fn(u, v);
        p.push(x, y, z);
        uv.push(reverse ? 0.5 - x / 2 : 0.5 + x / 2, (y + 1.5) / 3);
        if (i < n && j < m) {
          const a = j * (n + 1) + i,
            b = a + n + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    shirt.add(new T.Mesh(geo, mat));
  }
  function line(fn, r, mat = seam) {
    const points = Array.from({ length: 81 }, (_, i) => new T.Vector3(...fn(i / 80)));
    shirt.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 90, r, 6, false), mat));
  }
  function panel(u, v, f) {
    const t = 2 * u - 1,
      a = abs(t),
      x = t * (0.99 - 0.065 * sin(v * PI) + 0.018 * sin(v * 9 + t));
    const neck = a < 0.36 ? sqrt(1 - (a / 0.36) ** 2) : 0;
    const top = 1.39 - 0.37 * Math.max(0, a - 0.36) - (f > 0 ? 0.24 : 0.055) * neck;
    const y = top * (1 - v) + (-1.42 + 0.026 * sin(7 * t) + 0.016 * cos(13 * t)) * v;
    const fold =
      (0.043 * sin(13 * t + v * 3) + 0.023 * cos(24 * t - v * 4) + 0.02 * sin(t * 33 + v * 5)) *
      (0.15 + v + 0.46 * a);
    const depth = (0.32 + 0.09 * sin(PI * v) + fold) * sqrt(1 - t * t * 0.76);
    const end = 0.16 * Math.max(0, 1 - v / 0.35) ** 0.4;
    const edge = ((0.32 + 0.09 * sin(PI * v) + fold) * sqrt(0.24) - end) * pow(a, 14);
    return [x, y, f * (depth - edge + 0.035 * neck * (1 - v)) + 0.03 * sin(v * 5 + t)];
  }
  for (const f of [1, -1]) {
    const body = (u, v) => panel(u, v, f);
    surface(body, designs[f === 1 ? 0 : 1].mat, 150, 100, f < 0);
    line((u) => body(u, 0.979), 0.004);
    line((u) => body(u, 0.989), 0.003);
    line((u) => body(0.32 + 0.36 * u, 0), 0.033, trim);
    line((u) => body(0.32 + 0.36 * u, 0.02), 0.005);
    for (const k of [0, 1]) {
      const sign = k * 2 - 1;
      const sleeve = (u, v) => {
        const [x, y, z] = body(k, u * 0.35);
        return [
          x + sign * v * (0.69 - 0.29 * u),
          y + v * (-0.81 + 0.28 * u),
          z * (1 - v) +
            v * (f * 0.246 * pow(Math.max(0, sin(PI * u)), 0.51) + 0.02) +
            f * 0.045 * sin(PI * v) * sin(u * 10 + v),
        ];
      };
      surface(sleeve, trim, 60, 32);
      line((u) => sleeve(u, 0), 0.008);
      line((u) => sleeve(u, 0.953), 0.005);
      line((u) => sleeve(u, 0.969), 0.004);
      for (const edge of [0, 1])
        surface(
          (u, v) => {
            const [x, y, z] = sleeve(edge, u);
            return [x, y + (edge ? -1 : 1) * 0.045 * sin(v * PI), z * (1 - v) + v * 0.02];
          },
          trim,
          30,
          12,
        );
      surface(
        (u, v) => {
          const [x, y, z] = body(k, 0.35 + 0.65 * u);
          return [
            x + 0.012 * sign * sin(PI * v),
            y,
            z * (1 - v) + v * 0.03 * sin((0.35 + 0.65 * u) * 5 + sign),
          ];
        },
        trim,
        40,
        6,
      );
      surface(
        (u, v) => {
          const [x, y, z] = body(k ? 0.68 + 0.32 * u : 0.32 * u, 0);
          return [
            x,
            y + 0.035 * sin(PI * v),
            z * (1 - v) + v * 0.03 * sin(2 * (k ? 0.68 + 0.32 * u : 0.32 * u) - 1),
          ];
        },
        trim,
        40,
        8,
      );
    }
  }
  for (const u of [0.32, 0.68])
    line(
      (v) => {
        let [x, y, z] = panel(u, 0, 1);
        return [x, y + 0.03 * sin(PI * v), z + (panel(u, 0, -1)[2] - z) * v];
      },
      0.032,
      trim,
    );
  scene.add(new T.HemisphereLight(0xfffdf8, 0x929388, 1.45));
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
  function draw(d) {
    const ctx = d.canvas.getContext("2d"),
      ink = [0, 2, 3].includes(color) ? "#121119" : "#fff",
      accent = color === 0 ? "#6938ff" : "#ceff68";
    ctx.fillStyle = palette[color][1];
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.save();
    ctx.translate(512, 414);
    ctx.scale(d.size / 100, d.size / 150);
    if (d.img) {
      const ratio = 550 / Math.max(d.img.width, d.img.height);
      ctx.drawImage(
        d.img,
        (-d.img.width * ratio) / 2,
        (-d.img.height * ratio) / 2,
        d.img.width * ratio,
        d.img.height * ratio,
      );
    } else {
      ctx.textAlign = "center";
      ctx.fillStyle = ink;
      if (d.graphic) {
        ctx.save();
        ctx.translate(0, 106);
        ctx.rotate(-0.35);
        ctx.lineWidth = 12;
        for (let i = 0; i < 10; i++) {
          ctx.rotate(0.19);
          ctx.strokeStyle = i % 3 === 0 ? accent : ink;
          ctx.beginPath();
          ctx.ellipse(0, 0, 174, 55, 0, 0, PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(181, -99);
        for (let i = 1; i <= 8; i++) {
          const radius = i % 2 ? 20 : 86;
          ctx.lineTo(181 + sin((i * PI) / 4) * radius, -13 - cos((i * PI) / 4) * radius);
        }
        ctx.fill();
        ctx.fillStyle = ink;
        ctx.font = "bold 24px monospace";
        ctx.fillText("FUTURE  /  FORM     01", 0, 323);
      }
      ctx.font = "italic 1000 206px Arial";
      ctx.scale(1, 0.94);
      ctx.fillText(d.text, 0, d.graphic ? -95 : 60, 585);
    }
    ctx.restore();
    d.mat.map.needsUpdate = true;
    dirty = true;
  }
  function update() {
    const d = designs[side];
    $("word").value = d.text;
    $("size").value = d.size;
    $("percent").value = d.size + "%";
    $("name").value = palette[color][0];
    [$("front"), $("back")].forEach((b, i) => b.setAttribute("aria-pressed", side === i));
    root
      .querySelectorAll(".palette button")
      .forEach((b, i) => b.setAttribute("aria-pressed", color === i));
    trim.color.set(palette[color][1]);
    seam.color.copy(trim.color).multiplyScalar(0.73);
    designs.forEach(draw);
  }
  palette.forEach(([name, c], i) => {
    const b = document.createElement("button");
    b.style.setProperty("--c", c);
    b.setAttribute("aria-label", name);
    b.onclick = () => {
      color = i;
      update();
    };
    root.querySelector(".palette").append(b);
  });
  if (!renderer) {
    for (const id of ["spin", "plus", "minus", "reset"]) $(id).style.display = "none";
    stage.style.pointerEvents = "none";
  }
  function stop() {
    spin = false;
    $("spin").setAttribute("aria-pressed", false);
  }
  function turn(i) {
    stop();
    side = i;
    target = i * PI + Math.round((angle - i * PI) / (2 * PI)) * 2 * PI;
    update();
  }
  $("front").onclick = () => turn(0);
  $("back").onclick = () => turn(1);
  // Keep edits on the chosen print side even if the shopper started auto-rotation.
  root.querySelector("aside").addEventListener("focusin", stop);
  root.querySelector("aside").addEventListener("pointerdown", stop);
  $("spin").onclick = () => {
    spin = !spin;
    $("spin").setAttribute("aria-pressed", spin);
  };
  $("reset").onclick = () => {
    zoom = 1;
    turn(side);
    dirty = true;
  };
  for (const i of [-1, 1])
    $(i < 0 ? "minus" : "plus").onclick = () => {
      zoom = T.MathUtils.clamp(zoom + i * 0.15, 0.7, 1.6);
      dirty = true;
    };
  $("word").oninput = (e) => {
    const d = designs[side];
    d.img = null;
    d.text = e.target.value;
    draw(d);
  };
  $("graphic").onclick = () => {
    Object.assign(designs[side], { graphic: true, text: "ZOO", img: null });
    update();
  };
  $("clear").onclick = () => {
    Object.assign(designs[side], { graphic: false, text: "", img: null });
    update();
  };
  $("size").oninput = (e) => {
    designs[side].size = +e.target.value;
    update();
  };
  $("file").onchange = async (e) => {
    const file = e.target.files[0],
      d = designs[side];
    e.target.value = "";
    if (!file) return;
    const error = $("upload-error");
    error.textContent = "";
    if (file.size > 8388608 || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      error.textContent = "Choose a PNG, JPG or WebP up to 8 MB.";
      return;
    }
    const img = new Image();
    img.src = URL.createObjectURL(file);
    try {
      await img.decode();
      Object.assign(d, { text: "", img, graphic: false });
      update();
    } catch {
      error.textContent = "Unable to open this image. Try another file.";
    } finally {
      URL.revokeObjectURL(img.src);
    }
  };
  let start;
  stage.onpointerdown = (e) => {
    stop();
    start = [e.clientX, angle];
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (start) target = start[1] + (e.clientX - start[0]) * 0.014;
  };
  stage.onlostpointercapture = () => (start = null);
  stage.onkeydown = (e) => {
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
      stop();
      target += e.key === "ArrowRight" ? 0.3 : -0.3;
      e.preventDefault();
    }
  };
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer?.setSize(w, h);
    dirty = true;
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  update();
  let last = performance.now(),
    visible = false;
  function frame() {
    if (!visible) return;
    const now = performance.now(),
      dt = Math.min(0.13, (now - last) / 1000);
    last = now;
    if (spin) target += dt * 0.78;
    if (Math.abs(angle - target) > 0.0001) {
      angle += (target - angle) * (1 - Math.exp(-12 * dt));
      dirty = true;
      const visible = cos(angle) < 0 ? 1 : 0;
      if (visible !== side && Math.abs(angle - target) < 0.6) {
        side = visible;
        update();
      }
    }
    if (dirty) {
      const narrow = stage.clientWidth < 600 || innerWidth <= 740;
      shirt.scale.setScalar(zoom * Math.min(narrow ? 0.81 : 0.925, camera.aspect * 1.12));
      shirt.rotation.y = angle;
      shirt.position.y = narrow ? -0.055 : -0.015;
      if (renderer) renderer.render(scene, camera);
      else {
        const c = designs[side].canvas;
        c.style.cssText =
          "width:46%;height:60%;margin:20% auto;clip-path:polygon(36% 0,50% 8%,64% 0,84% 9%,100% 32%,82% 42%,79% 33%,79% 100%,21% 100%,21% 33%,18% 42%,0 32%,16% 9%)";
        stage.replaceChildren(c);
      }
      dirty = false;
    }
    requestAnimationFrame(frame);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    const wasVisible = visible;
    visible = entry.isIntersecting;
    if (visible && !wasVisible) {
      resize();
      requestAnimationFrame(frame);
    }
  });
  visibility.observe(stage);
  $("save").onclick = () => {
    const link = document.createElement("a");
    link.download = "ZOO-tee-" + (side ? "back" : "front") + ".png";
    const pic = document.createElement("canvas"),
      src = stage.querySelector("canvas");
    pic.width = src.width;
    pic.height = src.height;
    const ctx = pic.getContext("2d");
    ctx.fillStyle = "#e7e9df";
    ctx.fillRect(0, 0, pic.width, pic.height);
    ctx.drawImage(src, 0, 0);
    link.href = pic.toDataURL();
    link.click();
  };
}
