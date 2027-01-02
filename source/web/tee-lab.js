import * as T from "./tee-three.js";
import { garmentMotion, lettering, stitch } from "./tee-fabric.js";
// Keep one editor while the store redraws after a catalogue or navigation update.
import { teeSizes } from "./tee-options.js";
import { money } from "./ui.js";
let editor, configure;
export function mountTeeLab(host, options, onOrder) {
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
#order {
  width: 100%;
  background: #101010;
  color: #fff;
  font-size: 16px;
  min-height: 52px;
  justify-content: space-between;
  padding: 0 20px;
}
#order span {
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

.palette{flex-wrap:wrap}
section{align-self:start;position:sticky;top:72px;height:clamp(540px,78svh,770px);min-height:0}
.pairs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pairs label{display:grid;gap:6px;min-width:0;font-weight:bold}
select,input[type=number]{width:100%;min-width:0;border:1px solid #deded8;background:white;padding:10px;font-size:16px;color:#101010}
#order:disabled{background:#e7e9df;color:#555;cursor:default}
#upload-error{color:#8a401f}
#stage.moving{touch-action:none;cursor:move}
#stage.moving:active{cursor:move}
#move[aria-pressed=true]{background:#101010;color:white}
#move{min-height:36px;padding-inline:12px}
#ink{width:44px;height:38px;border:1px solid #deded8;background:white}
#word{flex:1;min-width:0}
@media(max-width:740px){section{height:clamp(272px,min(106vw,45svh),480px);top:64px}.tools{gap:4px}.tools button{min-height:36px;width:36px}.tools span{display:none}.brand small{display:none}.title{font-size:25px}}
@media(max-height:560px){section{position:relative;top:0}}
</style><div class="layout"><section><div class=ring></div><div id=stage tabindex=0 role=group aria-label="3D T-shirt. Drag or use arrow keys to turn."></div>
<div class=brand><small>ZOO / CUSTOM T-SHIRTS</small><h2 class="title">TEE <span>LAB</span></h2></div><small class=badge id=status>Live 3D</small>
<div class=tools><button id=spin aria-label="Auto rotate" aria-pressed=false>⟳</button><span id=hint>Drag to turn</span><button id=move style="width:auto;border-radius:4px;font-size:13px" aria-pressed=false>Move print</button><button id=minus aria-label="Zoom out">−</button><button id=plus aria-label="Zoom in">+</button><button id=reset aria-label="Reset view">⤾</button></div></section>
<aside><div class=row><h3>Design your tee</h3><strong id=price></strong></div><hr>
<div class=row><b>T-shirt colour</b><output id=name></output></div><div class=palette></div>
<div class=pairs><label>Fit<select id=fit></select></label><label>Fabric<select id=fabric></select></label>
<label>Size<select id=variant></select></label><label>Quantity<input id=qty type=number value=1 min=1 max=20 required></label></div><hr>
<b>Print side</b><div class=tabs><button id=front>Front</button><button id=back>Back</button></div><div class=tabs><button id=left>Left sleeve</button><button id=right>Right sleeve</button></div><hr>
<div id=finish><b>Finish for this side</b><div class=tabs><button id=print>Print</button><button id=embroider>Embroidery</button></div>
<p id=thread-note hidden>Stitch preview only. Fine details and colours may vary in production.</p></div>
<div class=row><b>Artwork</b><button id=clear style="min-height:28px;background:none;border:0;color:#101010;text-decoration:underline;text-underline-offset:4px">Clear</button></div>
<div role="alert" id="upload-error"></div><div class=row><input id=ink type=color value="#141414" aria-label="Text colour"><input id=word aria-label="Custom text" type=text maxlength=24 placeholder="Enter your text"></div>
<label>Typeface<select id=font></select></label>
<div class=row style="margin-top:14px"><label for=curve>Text curve</label><output id=bend for=curve></output><button id=straight class=flat style="min-height:34px;padding:0 10px">Straighten</button></div>
<input type=range id=curve min=-110 max=110 step=5 value=0>
<div class=tabs><button id=graphic>✦ &nbsp; ZOO print</button><label class=upload>↑ &nbsp; Upload<input type=file accept="image/png,image/jpeg,image/webp" id=file aria-label="Upload artwork"></label></div>
<div class=tabs><button id=photo>Photo</button><button id=text>Text</button><button id=remove>Remove</button></div>
<div class=row><label for=size>Layer size</label><output id=percent></output></div><input id=size type=range min=10 max=125>
<div class=pairs><label>Left / right<input id=x type=range min=0 max=100></label><label>Up / down<input id=y type=range min=0 max=100></label></div>
<output id=fee style="display:block;margin-bottom:10px"></output><button id=order>Order this tee</button></aside></div>`;
    configure = setup(root, options, onOrder);
    editor = element;
  }
  host.replaceChildren(editor);
  configure(options);
}
function setup(root, options, onOrder) {
  const $ = (id) => root.getElementById(id),
    stage = $("stage"),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.05, 60),
    shirt = new T.Group();
  scene.add(shirt);
  camera.position.z = 8;
  let palette = options.colors;
  let color = 0,
    side = 0,
    angle = -0.29,
    target = angle,
    zoom = 1,
    spin = false,
    visible = false,
    pendingFrame = 0,
    followRotation = false,
    renderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    stage.append(renderer.domElement);
  } catch {
    $("status").textContent = "2D mode";
    $("hint").textContent = "WebGL unavailable";
  }
  const { sin, cos, abs, PI, sqrt, pow } = Math;
  const fabric = document.createElement("canvas");
  fabric.width = fabric.height = 128;
  const tex = new T.CanvasTexture(fabric);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  let textureName;
  function weave(name) {
    if (name === textureName) return;
    textureName = name;
    const linen = /linen|flax|hemp/i.test(name);
    const mesh = /dry|sport|mesh|poly/i.test(name);
    const blend = /blend|stretch|lycra/i.test(name);
    const ctx = fabric.getContext("2d"),
      pixels = ctx.createImageData(128, 128);
    const wave = (x) => cos((PI * x) / 4);
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 128; x++) {
        // Alternating warp and weft, sports mesh, or interlocking jersey loops.
        const thread = linen
          ? wave(x) * sin((PI * y) / 8) + wave(y) * cos((PI * x) / 8)
          : mesh
            ? wave(x + 4 * Math.floor(y / 8)) + wave(y)
            : wave(x + (2 * Math.abs((y % 8) - 4)) / 4) + 0.6 * wave(y);
        const value = 128 + 54 * thread + 11 * sin(x * 31 + y * 53);
        const i = (y * 128 + x) * 4;
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
        pixels.data[i + 3] = 255;
      }
    ctx.putImageData(pixels, 0, 0);
    tex.repeat.set(linen ? 3 : 4, linen ? 4 : 6);
    tex.needsUpdate = true;
    for (const material of [trim, seam, ...designs.map((d) => d.mat)]) {
      material.roughness = mesh ? 0.56 : blend ? 0.72 : 0.93;
      material.bumpScale = linen ? 0.009 : blend ? 0.003 : 0.006;
    }
  }
  const cloth = () =>
    new T.MeshStandardMaterial({ roughness: 0.91, side: T.DoubleSide, bumpMap: tex, bumpScale: 0.002 });
  const trim = cloth(),
    seam = cloth();
  const sides = ["front", "back", "left", "right"];
  const angles = [0, PI, -0.36, 0.36];
  const fonts = {
    Sport: "italic 900 155px Arial, sans-serif",
    Block: '900 155px Impact, "Arial Black", sans-serif',
    Classic: "bold 155px Georgia, serif",
    Studio: 'bold 155px "Courier New", monospace',
    Script: 'italic 155px "Brush Script MT", cursive',
    Minimal: "155px Arial, sans-serif",
  };
  choices("font", Object.keys(fonts));
  const designs = sides.map((_, i) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = i > 1 ? 512 : 1024;
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const mat = cloth();
    mat.map = map;
    return {
      canvas,
      mat,
      aspect: i > 1 ? 1 : 1.5,
      text: i ? "" : "ZOO",
      graphic: !i,
      font: "Sport",
      curve: 0,
      embroidered: false,
      img: null,
      layer: "text",
      ink: null,
      photo: { x: 50, y: 43, size: 85 },
      type: { x: 50, y: i ? 50 : 22, size: 85 },
    };
  });
  function surface(fn, mat, n = 84, m = 64, reverse = false, sleeve = false) {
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
        if (sleeve) uv.push(reverse ? 1 - u : u, 1 - v);
        else uv.push(reverse ? 0.5 - x / 2 : 0.5 + x / 2, (y + 1.5) / 3);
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
    const mesh = new T.Mesh(geo, mat);
    shirt.add(mesh);
    const d = designs.find((d) => d.mat === mat);
    if (d) d.mesh = mesh;
  }
  function line(fn, r, mat = seam) {
    const points = Array.from({ length: 81 }, (_, i) => new T.Vector3(...fn(i / 80)));
    shirt.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 60, r, 6, false), mat));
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
    surface(body, designs[f === 1 ? 0 : 1].mat, 96, 64, f < 0);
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
      surface(sleeve, f === 1 ? designs[k ? 2 : 3].mat : trim, 44, 24, k === 1, true);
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
  const motion =
    renderer && garmentMotion(shirt, matchMedia("(prefers-reduced-motion: reduce)").matches);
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
  function contrast(hex) {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16));
    return r * 0.299 + g * 0.587 + b * 0.114 > 145 ? "#121119" : "#ffffff";
  }
  function position(ctx, l, w, h, aspect) {
    const k = l.size / 100;
    w *= k;
    h *= k / aspect;
    const dx = (814 - w) / 2,
      dy = (800 - h) / 2;
    l.box = { x: 512 + ((l.x - 50) * dx) / 50, y: 540 + ((l.y - 50) * dy) / 50, dx, dy };
    ctx.translate(l.box.x, l.box.y);
    ctx.scale(k, k / aspect);
  }
  function draw(d, print = null) {
    if (!print) {
      const key = JSON.stringify([
        color,
        palette[color][1],
        textureName,
        d.text,
        d.font,
        d.curve,
        d.embroidered,
        d.graphic,
        d.ink,
        ...[d.photo, d.type].flatMap((l) => [l.x, l.y, l.size]),
      ]);
      if (key === d.key && d.lastImage === d.img) return;
      d.key = key;
      d.lastImage = d.img;
    }
    const ctx = (print || d.canvas).getContext("2d"),
      ink = contrast(palette[color][1]),
      accent = color === 0 ? "#6938ff" : "#ceff68";
    if (print) ctx.scale(1, d.aspect);
    else {
      const scale = d.canvas.width / 1024;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, 1024, 1024);
    }
    ctx.save();

    if (d.img) {
      const ratio = 550 / Math.max(d.img.width, d.img.height);
      position(ctx, d.photo, d.img.width * ratio, d.img.height * ratio, d.aspect);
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
        position(ctx, d.photo, 530, 460, d.aspect);
        ctx.save();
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
        ctx.fillText("FUTURE  /  FORM     01", 0, 215);
      }
    }
    ctx.restore();
    ctx.save();
    ctx.font = fonts[d.font];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = d.ink || ink;
    const label = lettering(ctx, d.text, d.curve);
    position(ctx, d.type, label.width, label.height, d.aspect);
    label.paint();
    ctx.restore();
    if (print) return;
    if (d.embroidered) stitch(ctx);
    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = palette[color][1];
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.restore();
    // Keep the weave in the preview only, including over ink.
    ctx.save();
    ctx.globalAlpha = 0.125;
    ctx.fillStyle = ctx.createPattern(fabric, "repeat");
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.restore();
    d.mat.map.needsUpdate = true;
    invalidate();
  }
  function update() {
    const d = designs[side];
    $("word").value = d.text;
    syncLayer();
    pricing();
    $("name").value = palette[color][0];
    sides.map($).forEach((b, i) => b.setAttribute("aria-pressed", side === i));
    root
      .querySelectorAll(".palette button")
      .forEach((b, i) => b.setAttribute("aria-pressed", color === i));
    trim.color.set(palette[color][1]);
    seam.color.copy(trim.color).multiplyScalar(0.73);
  }
  function swatches() {
    root.querySelector(".palette").replaceChildren();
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
  }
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
    followRotation = false;
    target = angles[i] + Math.round((angle - angles[i]) / (2 * PI)) * 2 * PI;
    update();
  }
  sides.forEach((id, i) => ($(id).onclick = () => turn(i)));
  // Keep edits on the chosen print side even if the shopper started auto-rotation.
  root.querySelector("aside").addEventListener("focusin", stop);
  root.querySelector("aside").addEventListener("pointerdown", stop);
  $("spin").onclick = () => {
    spin = !spin;
    followRotation = spin;
    invalidate();
    $("spin").setAttribute("aria-pressed", spin);
  };
  $("reset").onclick = () => {
    zoom = 1;
    turn(side);
    invalidate();
  };
  for (const i of [-1, 1])
    $(i < 0 ? "minus" : "plus").onclick = () => {
      zoom = T.MathUtils.clamp(zoom + i * 0.15, 0.7, 1.6);
      invalidate();
    };
  const layer = (d) => (d.layer === "text" ? d.type : d.photo);
  function syncLayer() {
    const d = designs[side],
      l = layer(d);
    for (const k of ["x", "y", "size"]) $(k).value = l[k];
    $("percent").value = l.size + "%";
    $("font").value = d.font;
    $("curve").value = d.curve;
    $("bend").value = d.curve ? Math.abs(d.curve) + "° " + (d.curve > 0 ? "up" : "down") : "Flat";
    $("curve").setAttribute("aria-valuetext", $("bend").value);
    $("print").setAttribute("aria-pressed", !d.embroidered);
    $("embroider").setAttribute("aria-pressed", d.embroidered);
    $("thread-note").hidden = !d.embroidered;
    $("ink").value = d.ink || contrast(palette[color][1]);
    for (const k of ["photo", "text"]) $(k).setAttribute("aria-pressed", d.layer === k);
  }
  for (const k of ["photo", "text"])
    $(k).onclick = () => {
      designs[side].layer = k;
      syncLayer();
    };
  for (const k of ["x", "y", "size"])
    $(k).oninput = () => {
      const d = designs[side];
      layer(d)[k] = +$(k).value;
      draw(d);
      syncLayer();
    };
  $("curve").oninput = () => {
    const d = designs[side];
    d.curve = Number($("curve").value);
    d.layer = "text";
    syncLayer();
    draw(d);
  };
  $("straight").onclick = () => {
    $("curve").value = 0;
    $("curve").oninput();
  };
  for (const id of ["print", "embroider"])
    $(id).onclick = () => {
      designs[side].embroidered = id === "embroider";
      syncLayer();
      draw(designs[side]);
    };
  $("word").oninput = () => {
    const d = designs[side];
    d.text = $("word").value;
    d.layer = "text";
    syncLayer();
    draw(d);
  };
  $("font").onchange = () => {
    const d = designs[side];
    d.font = $("font").value;
    d.layer = "text";
    syncLayer();
    draw(d);
  };
  $("ink").oninput = () => {
    const d = designs[side];
    d.ink = $("ink").value;
    d.layer = "text";
    syncLayer();
    draw(d);
  };
  $("graphic").onclick = () => {
    Object.assign(designs[side], { graphic: true, img: null, layer: "photo" });
    update();
  };
  $("remove").onclick = () => {
    const d = designs[side];
    if (d.layer === "text") d.text = "";
    else {
      d.img = null;
      d.graphic = false;
    }
    update();
  };
  $("clear").onclick = () => {
    Object.assign(designs[side], { graphic: false, text: "", img: null, curve: 0, embroidered: false });
    update();
  };
  let pendingUpload = false;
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
    pendingUpload = true;
    $("file").disabled = true;
    img.src = URL.createObjectURL(file);
    try {
      await img.decode();
      error.textContent = "";
      // Keep only the pixels needed for the print, even for large phone photos.
      const artwork = document.createElement("canvas");
      const scale = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
      artwork.width = Math.max(1, Math.round(img.naturalWidth * scale));
      artwork.height = Math.max(1, Math.round(img.naturalHeight * scale));
      artwork.getContext("2d").drawImage(img, 0, 0, artwork.width, artwork.height);
      Object.assign(d, { layer: "photo", img: artwork, graphic: false });
      update();
    } catch {
      error.textContent = "Unable to open this image. Try another file.";
    } finally {
      URL.revokeObjectURL(img.src);
      pendingUpload = false;
      $("file").disabled = false;
    }
  };
  let start,
    moving = false;
  const ray = new T.Raycaster();
  function point(e) {
    const rect = stage.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - rect.left)) / rect.width - 1,
        y: 1 - (2 * (e.clientY - rect.top)) / rect.height,
      },
      camera,
    );
    const uv = ray.intersectObject(designs[side].mesh, false)[0]?.uv;
    return uv && [uv.x * 1024, (1 - uv.y) * 1024];
  }
  $("move").onclick = () => {
    moving = !moving;
    turn(side);
    stage.classList.toggle("moving", moving);
    $("move").setAttribute("aria-pressed", moving);
    $("move").textContent = moving ? "Rotate tee" : "Move print";
    $("hint").textContent = moving ? "Drag on tee" : "Drag to turn";
  };
  if (!renderer) $("move").style.display = "none";
  stage.onpointerdown = (e) => {
    stop();
    start = moving ? point(e) : [e.clientX, angle];
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (moving && start) {
      const pos = point(e),
        d = designs[side],
        l = layer(d);
      if (!pos || !l.box) return;
      l.x = T.MathUtils.clamp(l.x + ((pos[0] - start[0]) * 50) / l.box.dx, 0, 100);
      l.y = T.MathUtils.clamp(l.y + ((pos[1] - start[1]) * 50) / l.box.dy, 0, 100);
      start = pos;
      draw(d);
      syncLayer();
      return;
    }
    if (start) {
      target = start[1] + (e.clientX - start[0]) * 0.014;
      followRotation = true;
      invalidate();
    }
  };
  stage.onlostpointercapture = () => (start = null);
  stage.onkeydown = (e) => {
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
      stop();
      followRotation = true;
      invalidate();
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
    invalidate();
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  let last = performance.now();
  function invalidate() {
    if (visible && !pendingFrame) pendingFrame = requestAnimationFrame(frame);
  }
  function frame() {
    pendingFrame = 0;
    if (!visible) return;
    const now = performance.now(),
      dt = Math.min(0.13, (now - last) / 1000);
    last = now;
    if (spin) target += dt * 0.78;
    const previousAngle = angle;
    if (Math.abs(angle - target) > 0.0001) {
      angle += (target - angle) * (1 - Math.exp(-12 * dt));
      const facing = cos(angle) < 0 ? 1 : 0;
      if (followRotation && facing !== side && Math.abs(angle - target) < 0.6) {
        side = facing;
        update();
      }
    }
    const settling = motion?.step(dt, angle - previousAngle);
    {
      const narrow = stage.clientWidth < 600 || innerWidth <= 740;
      shirt.scale.setScalar(zoom * Math.min(narrow ? 0.81 : 0.925, camera.aspect * 1.12));
      shirt.scale.x *= fitWidth();
      shirt.rotation.y = angle;
      shirt.position.set(0, narrow ? -0.055 : -0.015, 0);
      if (side > 1 && !followRotation) {
        shirt.scale.multiplyScalar(2);
        shirt.position.x = (side === 2 ? -1 : 1) * shirt.scale.x * 1.06;
        shirt.position.y = -0.63 * shirt.scale.y;
      }
      if (renderer) renderer.render(scene, camera);
      else {
        const c = designs[side].canvas;
        c.style.cssText =
          side > 1
            ? "width:auto;max-width:85%;height:58%;margin:18% auto"
            : "width:46%;height:60%;margin:20% auto;clip-path:polygon(36% 0,50% 8%,64% 0,84% 9%,100% 32%,82% 42%,79% 33%,79% 100%,21% 100%,21% 33%,18% 42%,0 32%,16% 9%)";
        stage.replaceChildren(c);
      }
    }
    if (spin || settling || Math.abs(angle - target) > 0.0001) invalidate();
  }
  const visibility = new IntersectionObserver(([entry]) => {
    const wasVisible = visible;
    visible = entry.isIntersecting;
    if (visible && !wasVisible) {
      resize();
    }
  });
  visibility.observe(stage);
  function fitWidth() {
    return (
      new Map([
        ["regular", 0.91],
        ["slim", 0.83],
        ["relaxed", 0.96],
        ["boxy", 1.04],
      ]).get($("fit").value.toLowerCase()) || 1
    );
  }
  function choices(id, values) {
    const old = $(id).value;
    $(id).replaceChildren(...values.map((v) => new Option(v, v)));
    if (values.includes(old)) $(id).value = old;
  }
  function pricing() {
    weave($("fabric").value);
    motion?.set($("fabric").value, fitWidth());
    designs.forEach((design) => draw(design));
    const fitIndex = $("fit").selectedIndex,
      fabricIndex = $("fabric").selectedIndex;
    const price = options.prices?.[fitIndex]?.[fabricIndex] || 0,
      qty = +$("qty").value;
    $("price").textContent = price ? money(price) + " each" : "";
    $("fee").textContent = price
      ? options.shipping
        ? money(options.shipping) + " delivery included in total"
        : "Free delivery"
      : "";
    $("order").disabled = !options.enabled || !price || !$("qty").validity.valid;
    $("order").textContent = !options.enabled
      ? "Orders paused"
      : !price
        ? "Combination unavailable"
        : !$("qty").validity.valid
          ? "Choose 1–20 tees"
          : "Order this tee · " + money(qty * price + options.shipping);
    invalidate();
    return {
      price,
      qty,
      shipping: options.shipping,
      revision: options.revision,
      fitIndex: String(fitIndex),
      fabricIndex: String(fabricIndex),
      colorIndex: String(color),
      color: palette[color][0],
      hex: palette[color][1],
      fit: $("fit").value,
      fabric: $("fabric").value,
      size: $("variant").value,
    };
  }
  for (const id of ["fit", "fabric", "qty"]) $(id).oninput = pricing;
  function snapshot(i) {
    const pic = document.createElement("canvas");
    pic.width = pic.height = 850;
    const ctx = pic.getContext("2d");
    ctx.fillStyle = "#e7e9df";
    ctx.fillRect(0, 0, 850, 850);
    if (!renderer) ctx.drawImage(designs[i].canvas, 125, i > 1 ? 125 : 0, 600, i > 1 ? 600 : 850);
    else {
      const oldSize = renderer.getSize(new T.Vector2()),
        oldRatio = renderer.getPixelRatio(),
        oldScale = shirt.scale.clone(),
        oldPosition = shirt.position.clone(),
        oldAngle = shirt.rotation.y,
        aspect = camera.aspect;
      try {
        renderer.setPixelRatio(1);
        renderer.setSize(850, 850, false);
        camera.aspect = 1;
        camera.updateProjectionMatrix();
        shirt.scale.set(fitWidth(), 1, 1);
        shirt.position.set(0, 0, 0);
        if (i > 1) {
          shirt.scale.multiplyScalar(2);
          shirt.position.set((i === 2 ? -1 : 1) * shirt.scale.x * 1.06, -0.63 * shirt.scale.y, 0);
        }
        shirt.rotation.y = angles[i];
        renderer.render(scene, camera);
        ctx.drawImage(renderer.domElement, 0, 0);
      } finally {
        renderer.setPixelRatio(oldRatio);
        renderer.setSize(oldSize.x, oldSize.y);
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        shirt.scale.copy(oldScale);
        shirt.position.copy(oldPosition);
        shirt.rotation.y = oldAngle;
        invalidate();
      }
    }
    for (const quality of [0.88, 0.76, 0.62]) {
      const url = pic.toDataURL("image/jpeg", quality);
      if (url.length <= 380000) return url;
    }
    throw Error("The preview is too large. Try a simpler image.");
  }
  function artwork(d) {
    const sheet = document.createElement("canvas");
    sheet.width = 1024;
    sheet.height = sheet.width * d.aspect;
    draw(d, sheet);
    for (const quality of [0.96, 0.86, 0.72]) {
      const url = sheet.toDataURL("image/webp", quality);
      if (url.length <= 550000) return url;
    }
    throw Error("Artwork is too large. Reduce its size or use a smaller photo.");
  }
  $("order").onclick = () => {
    if (pendingUpload) {
      $("upload-error").textContent = "Wait for your photo to load.";
      return;
    }
    stop();
    if (!designs.some((d) => d.img || d.graphic || d.text.trim())) {
      $("upload-error").textContent = "Add artwork or text before ordering.";
      return;
    }
    $("upload-error").textContent = "";
    try {
      motion?.settle();
      const order = { ...pricing(), front: snapshot(0), back: snapshot(1) };
      for (const [i, d] of designs.entries()) {
        if (d.img || d.graphic || d.text.trim()) {
          if (i > 1) order[sides[i]] = snapshot(i);
          order[sides[i] + "Print"] = artwork(d);
          if (d.embroidered) (order.embroidery ??= {})[sides[i]] = true;
        }
      }
      onOrder(order);
    } catch (e) {
      $("upload-error").textContent = e.message;
    }
  };
  choices("variant", teeSizes);
  $("variant").value = "M";
  let lastOptions;
  return (next) => {
    const key = JSON.stringify(next);
    if (key === lastOptions) {
      resize();
      return;
    }
    lastOptions = key;
    const previous = palette[color][0];
    options = next;
    $("finish").hidden = !options.embroidery;
    if (!options.embroidery) for (const d of designs) d.embroidered = false;
    palette = options.colors;
    color = Math.max(
      0,
      palette.findIndex((c) => c[0] === previous),
    );
    choices("fit", options.fits);
    choices("fabric", options.fabrics);
    swatches();
    update();
  };
}
