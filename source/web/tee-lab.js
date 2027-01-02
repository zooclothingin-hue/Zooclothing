import { openView } from "./tee-view.js";
import { newLayer, layerState, artworkHistory, drawPhoto, position } from "./tee-art.js";
import { lettering, stitch } from "./tee-fabric.js";
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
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
[hidden] { display: none !important; }
section.close-up .brand, section.close-up .ring { visibility:hidden; }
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
.history{display:flex;gap:5px;margin-left:auto}
.history button{min-height:38px;width:38px;font-size:21px}
aside button:disabled{opacity:.5;cursor:default}
#transform{margin:4px 0 18px;border-block:1px solid #deded8;padding:14px 0}
summary{font-weight:bold;cursor:pointer}
#transform[open] summary,#cropping select{margin-bottom:16px}
#cropping select{margin-top:8px}
#transform button{padding-inline:4px;white-space:normal}
#stack{width:100%}
@media(min-width:741px) and (max-width:1050px){
 .layout{padding-inline:2%;grid-template-columns:minmax(0,1fr) 320px}
 .tools{gap:5px}
 .tools span{display:none}
 .brand small{display:none}
 .title{font-size:30px}
}
@media(max-width:740px){
 aside :is(button, input, select, summary){scroll-margin-top:calc(76px + clamp(272px,min(106vw,45svh),480px));scroll-margin-bottom:86px}
 #stage canvas{filter:none}
 .tools button{width:42px;min-height:42px}
 input[type=range]{min-height:30px;margin:4px 0 14px;touch-action:pan-y}
 button,select,summary{touch-action:manipulation}
 .tabs button,.upload,select,input[type=number]{min-height:44px}
 .history button{width:42px;min-height:42px}
 #word{font-size:16px}
}
@media(max-width:359px){.tools button{width:38px}.tools{gap:3px}#move{padding-inline:8px}}
@media(max-height:560px){aside :is(button,input,select,summary){scroll-margin-top:72px}}
</style><div class="layout"><section><div class=ring></div><div id=stage tabindex=0 role=group aria-label="3D T-shirt. Drag or use arrow keys to turn."></div>
<div class=brand><small>ZOO / CUSTOM T-SHIRTS</small><h2 class="title">TEE <span>LAB</span></h2></div><small class=badge id=status>Loading 3D</small>
<div class=tools><button id=spin aria-label="Auto rotate" aria-pressed=false>⟳</button><span id=hint>Drag to turn</span><button id=move style="width:auto;border-radius:4px;font-size:13px" aria-pressed=false>Move print</button><button id=minus aria-label="Zoom out">−</button><button id=plus aria-label="Zoom in">+</button><button id=reset aria-label="Reset view">⤾</button></div></section>
<aside><div class=row><h3>Design your tee</h3><strong id=price></strong></div><hr>
<div class=row><b>T-shirt colour</b><output id=name></output></div><div class=palette></div>
<div class=pairs><label>Fit<select id=fit></select></label><label>Fabric<select id=fabric></select></label>
<label>Size<select id=variant></select></label><label>Quantity<input id=qty type=number value=1 min=1 max=20 required></label></div><hr>
<b>Print side</b><div class=tabs><button id=front>Front</button><button id=back>Back</button></div><div class=tabs><button id=left>Left sleeve</button><button id=right>Right sleeve</button></div><hr>
<div id=finish><b>Finish for this side</b><div class=tabs><button id=print>Print</button><button id=embroider>Embroidery</button></div>
<p id=thread-note hidden>Stitch preview only. Fine details and colours may vary in production.</p></div>
<div class=row><b>Artwork</b><div class=history><button id=undo aria-label="Undo on this side" title="Undo">↶</button><button id=redo aria-label="Redo on this side" title="Redo">↷</button></div><button id=clear style="min-height:28px;background:none;border:0;color:#101010;text-decoration:underline;text-underline-offset:4px">Clear</button></div>
<div role="alert" id="upload-error"></div><div class=row><input id=ink type=color value="#141414" aria-label="Text colour"><input id=word aria-label="Custom text" type=text maxlength=24 placeholder="Enter your text"></div>
<label>Typeface<select id=font></select></label>
<div class=row style="margin-top:14px"><label for=curve>Text curve</label><output id=bend for=curve></output><button id=straight class=flat style="min-height:34px;padding:0 10px">Straighten</button></div>
<input type=range id=curve min=-110 max=110 step=5 value=0>
<div class=tabs><button id=graphic>✦ &nbsp; ZOO print</button><label class=upload>↑ &nbsp; Upload<input type=file accept="image/png,image/jpeg,image/webp" id=file aria-label="Upload artwork"></label></div>
<div class=tabs><button id=photo>Photo</button><button id=text>Text</button><button id=remove>Remove</button></div>
<div class=row><label for=size>Layer size</label><output id=percent></output></div><input id=size type=range min=10 max=125>
<div class=pairs><label>Left / right<input id=x type=range min=0 max=100></label><label>Up / down<input id=y type=range min=0 max=100></label></div>
<details id=transform>
<summary>Advanced artwork</summary>
<div class=row><label for=rotation>Rotation</label><output for=rotation id=degrees></output></div>
<input id=rotation type=range min=-180 max=180>
<div class=row><label for=opacity>Opacity</label><output for=opacity id=strength></output></div>
<input id=opacity type=range min=10 max=100>
<div class=tabs><button id=flipX>Flip horizontal</button><button id=flipY>Flip vertical</button></div>
<div id=cropping hidden>
<label>Photo shape<select id=mask><option>Original</option><option>Square</option><option>Circle</option></select></label>
<div class=row><label for=crop>Crop zoom</label><output for=crop id=cropValue></output></div>
<input id=crop type=range min=100 max=300>
<div class=pairs><label>Crop left / right<input id=focusX type=range min=0 max=100></label><label>Crop up / down<input id=focusY type=range min=0 max=100></label></div>
</div>
<div class=tabs><button id=center>Centre</button><button id=restore>Reset layer</button></div>
<button id=stack></button>
</details>
<output id=fee style="display:block;margin-bottom:10px"></output><button id=order>Order this tee</button></aside></div>`;
    configure = setup(root, options, onOrder);
    editor = element;
  }
  host.replaceChildren(editor);
  configure(options);
}
function setup(root, options, onOrder) {
  const $ = (id) => root.getElementById(id),
    stage = $("stage");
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
    renderer,
    loading = true,
    ordering = false,
    rendering = false,
    dirty = false;
  const changed = new Set();
  const { sin, cos, PI } = Math;
  const fabric = document.createElement("canvas");
  const tileSize = 64;
  fabric.width = fabric.height = tileSize;
  let textureName;
  function weave(name) {
    if (name === textureName) return;
    textureName = name;
    const linen = /linen|flax|hemp/i.test(name);
    const mesh = /dry|sport|mesh|poly/i.test(name);

    const ctx = fabric.getContext("2d"),
      pixels = ctx.createImageData(tileSize, tileSize);
    const wave = (x) => cos((PI * x) / 4);
    for (let y = 0; y < tileSize; y++)
      for (let x = 0; x < tileSize; x++) {
        // Alternating warp and weft, sports mesh, or interlocking jersey loops.
        const thread = linen
          ? wave(x) * sin((PI * y) / 8) + wave(y) * cos((PI * x) / 8)
          : mesh
            ? wave(x + 4 * Math.floor(y / 8)) + wave(y)
            : wave(x + (2 * Math.abs((y % 8) - 4)) / 4) + 0.6 * wave(y);
        const yarn = sin(x * 83.17 + y * 41.93) * 17623.34;
        const value = 128 + 23 * thread + 105 * (yarn - Math.floor(yarn) - 0.5);
        const i = (y * tileSize + x) * 4;
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
        pixels.data[i + 3] = 255;
      }
    ctx.putImageData(pixels, 0, 0);
    changed.add(4);
  }
  const sides = ["front", "back", "left", "right"];
  const angles = [0, PI, -0.14, 0.14];
  const fonts = {
    Sport: "italic 900 155px Arial, sans-serif",
    Block: '900 155px Impact, "Arial Black", sans-serif',
    Classic: "bold 155px Georgia, serif",
    Studio: 'bold 155px "Courier New", monospace',
    Script: 'italic 155px "Brush Script MT", cursive',
    Minimal: "155px Arial, sans-serif",
  };
  choices("font", Object.keys(fonts));
  // Only the live preview uses a lighter mesh and smaller textures on phones.
  // Fulfilment always renders from the original layers on a fresh print sheet.
  const compact = matchMedia("(max-width: 740px)").matches;
  const designs = sides.map((_, i) => {
    const canvas = document.createElement("canvas");
    return {
      canvas,
      index: i,
      aspect: i > 1 ? 1 : 1.5,
      text: i ? "" : "ZOO",
      graphic: !i,
      font: "Sport",
      curve: 0,
      embroidered: false,
      img: null,
      layer: "text",
      ink: null,
      photo: newLayer(43),
      type: newLayer(i ? 50 : 22),
      photoOnTop: false,
      history: artworkHistory(),
    };
  });
  function contrast(hex) {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16));
    return r * 0.299 + g * 0.587 + b * 0.114 > 145 ? "#121119" : "#ffffff";
  }
  // A rapid slider drag can produce several events before the next paint.
  // Rasterize only the latest state. Ordering also flushes this queue.
  const dirtyArtwork = new Set();
  function redraw(d) {
    dirtyArtwork.add(d);
    invalidate();
  }
  function flushArtwork() {
    for (const design of dirtyArtwork) draw(design);
    dirtyArtwork.clear();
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
        d.photoOnTop,
        layerState(d.photo),
        layerState(d.type),
      ]);
      if (key === d.key && d.lastImage === d.img) return;
      d.key = key;
      d.lastImage = d.img;
      // Empty panels only carry a repeating textile pattern.
      const px = !(d.graphic || d.img || d.text) ? 128 : d.index > 1 ? 512 : compact ? 640 : 1024;
      if (d.canvas.width !== px) d.canvas.width = d.canvas.height = px;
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
    function paintPhoto() {
      ctx.save();
      if (d.img) drawPhoto(ctx, d);
      else {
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
    }
    function paintText() {
      ctx.save();
      ctx.font = fonts[d.font];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = d.ink || ink;
      const label = lettering(ctx, d.text, d.curve);
      position(ctx, d.type, label.width, label.height, d.aspect);
      label.paint();
      ctx.restore();
    }
    if (d.photoOnTop) {
      paintText();
      paintPhoto();
    } else {
      paintPhoto();
      paintText();
    }
    if (print) return;
    if (d.embroidered && (d.img || d.graphic || d.text)) stitch(ctx);
    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = palette[color][1];
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.restore();
    // Keep the weave in the preview only, including over ink.
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = ctx.createPattern(fabric, "repeat");
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.restore();
    changed.add(d.index);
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
  function flatView() {
    renderer = null;
    stop();
    $("status").textContent = "2D mode";
    $("hint").textContent = "WebGL unavailable";
    for (const id of ["spin", "plus", "minus", "reset", "move"]) $(id).hidden = true;
    stage.style.pointerEvents = "none";
    stage.removeAttribute("tabindex");
    stage.setAttribute("aria-label", "Flat artwork preview");
  }
  async function startView(local = false) {
    loading = true;
    $("status").textContent = "Loading 3D";
    $("move").disabled = true;
    try {
      renderer = await openView(
        stage,
        compact,
        matchMedia("(prefers-reduced-motion: reduce)").matches,
        local,
      );
      for (let i = 0; i <= 4; i++) changed.add(i);
    } catch {
      flatView();
    } finally {
      loading = false;
      invalidate();
    }
  }
  function stop() {
    spin = false;
    $("spin").setAttribute("aria-pressed", false);
  }
  function turn(i) {
    designs[side].history.end();
    stop();
    stroke = null;
    side = i;
    followRotation = false;
    target = angles[i] + Math.round((angle - angles[i]) / (2 * PI)) * 2 * PI;
    $("word").value = designs[side].text;
    syncLayer();
    sides.map($).forEach((button, index) => button.setAttribute("aria-pressed", index === side));
    invalidate();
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
      zoom = clamp(zoom + i * 0.15, 0.7, 1.6);
      invalidate();
    };
  const layer = (d) => (d.layer === "text" ? d.type : d.photo);
  const sliders = ["x", "y", "size", "rotation", "opacity", "crop", "focusX", "focusY"];
  function syncLayer() {
    const d = designs[side],
      l = layer(d);
    for (const k of sliders) if (+$(k).value !== l[k]) $(k).value = l[k];
    $("percent").value = l.size + "%";
    $("degrees").value = l.rotation + "°";
    $("strength").value = l.opacity + "%";
    $("cropValue").value = l.crop + "%";
    $("mask").value = l.mask;
    $("cropping").hidden = d.layer !== "photo" || !d.img;
    const square = l.mask !== "Original";
    $("focusX").disabled = l.crop === 100 && (!square || d.img?.width <= d.img?.height);
    $("focusY").disabled = l.crop === 100 && (!square || d.img?.height <= d.img?.width);
    for (const id of ["flipX", "flipY"]) $(id).setAttribute("aria-pressed", l[id]);
    $("stack").disabled = !d.text.trim() || !(d.graphic || d.img);
    $("stack").textContent = d.photoOnTop ? "Bring text to front" : "Bring image to front";
    $("undo").disabled = !d.history.canUndo;
    $("redo").disabled = !d.history.canRedo;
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

  function edit(action) {
    const d = designs[side];
    d.history.record(d);
    action(d, layer(d));
    update();
  }
  for (const id of ["undo", "redo"])
    $(id).onclick = () => {
      const d = designs[side];
      d.history.restore(d, id === "redo");
      // History omits drag bounds. Recompute them even on a no-op edit.
      d.key = null;
      if (!options.embroidery) d.embroidered = false;
      update();
    };
  root.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.target === $("word") || e.key.toLowerCase() !== "z") return;
    e.preventDefault();
    $(e.shiftKey ? "redo" : "undo").click();
  });
  for (const id of ["flipX", "flipY"])
    $(id).onclick = () =>
      edit((d, l) => {
        l[id] = !l[id];
      });
  $("mask").onchange = () =>
    edit((d, l) => {
      l.mask = $("mask").value;
    });
  $("center").onclick = () =>
    edit((d, l) => {
      l.x = l.y = 50;
    });
  $("restore").onclick = () => edit((d, l) => Object.assign(l, newLayer()));
  $("stack").onclick = () =>
    edit((d) => {
      d.photoOnTop = !d.photoOnTop;
    });
  root.addEventListener("change", () => designs[side].history.end());
  for (const k of ["photo", "text"])
    $(k).onclick = () => {
      designs[side].history.end();
      designs[side].layer = k;
      syncLayer();
    };
  for (const k of sliders)
    $(k).oninput = () => {
      const d = designs[side];
      d.history.record(d, k);
      layer(d)[k] = +$(k).value;
      redraw(d);
      syncLayer();
    };
  $("curve").oninput = () => {
    const d = designs[side];
    d.history.record(d, "curve");
    d.curve = Number($("curve").value);
    d.layer = "text";
    syncLayer();
    redraw(d);
  };
  $("straight").onclick = () => {
    designs[side].history.end();
    $("curve").value = 0;
    $("curve").oninput();
  };
  for (const id of ["print", "embroider"])
    $(id).onclick = () => {
      designs[side].history.record(designs[side]);
      designs[side].embroidered = id === "embroider";
      syncLayer();
      redraw(designs[side]);
    };
  $("word").oninput = () => {
    const d = designs[side];
    d.history.record(d, "word");
    d.text = $("word").value;
    d.layer = "text";
    syncLayer();
    redraw(d);
  };
  $("font").onchange = () => {
    const d = designs[side];
    d.history.record(d, "font");
    d.font = $("font").value;
    d.layer = "text";
    syncLayer();
    redraw(d);
  };
  $("ink").oninput = () => {
    const d = designs[side];
    d.history.record(d, "ink");
    d.ink = $("ink").value;
    d.layer = "text";
    syncLayer();
    redraw(d);
  };
  $("graphic").onclick = () =>
    edit((d) => Object.assign(d, { graphic: true, img: null, layer: "photo" }));
  $("remove").onclick = () =>
    edit((d) => {
      if (d.layer === "text") d.text = "";
      else {
        d.img = null;
        d.graphic = false;
      }
    });
  $("clear").onclick = () =>
    edit((d) =>
      Object.assign(d, {
        graphic: false,
        text: "",
        img: null,
        curve: 0,
        embroidered: false,
        ink: null,
        font: "Sport",
        photo: newLayer(),
        type: newLayer(),
        photoOnTop: false,
      }),
    );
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
      d.history.record(d);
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
  function point(e) {
    const rect = stage.getBoundingClientRect();
    return [
      (2 * (e.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (e.clientY - rect.top)) / rect.height,
    ];
  }
  // Coalesce pointer events while the renderer projects the last pair of
  // points onto the selected garment surface. A stroke is one undo step.
  let stroke, dragging;
  async function drag(s) {
    while (s.next && stroke === s && renderer) {
      const to = s.next;
      s.next = null;
      const delta = await renderer.drag({ side: s.side, from: s.from, to });
      if (stroke !== s || s.side !== side || s.layer !== layer(designs[side])) return;
      s.from = to;
      if (!delta) continue;
      const d = designs[side],
        l = s.layer;
      if (!l.box) continue;
      d.history.record(d, s);
      l.x = clamp(l.x + (delta[0] * 50) / l.box.dx, 0, 100);
      l.y = clamp(l.y + (delta[1] * 50) / l.box.dy, 0, 100);
      redraw(d);
      syncLayer();
    }
  }
  $("move").onclick = () => {
    moving = !moving;
    turn(side);
    stage.classList.toggle("moving", moving);
    $("move").setAttribute("aria-pressed", moving);
    $("move").textContent = moving ? "Rotate tee" : "Move print";
    $("hint").textContent = moving ? "Drag on tee" : "Drag to turn";
  };

  stage.onpointerdown = (e) => {
    stop();
    if (ordering) return;
    start = moving ? point(e) : [e.clientX, angle];
    stroke = moving ? { from: start, side, layer: layer(designs[side]) } : null;
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (moving && start && stroke) {
      const s = stroke;
      s.next = point(e);
      if (!s.busy) {
        s.busy = true;
        dragging = drag(s)
          .catch(() => {
            $("hint").textContent = "Use position sliders";
          })
          .finally(() => {
            s.busy = false;
          });
      }
      return;
    }
    if (start) {
      target = start[1] + (e.clientX - start[0]) * 0.014;
      followRotation = true;
      invalidate();
    }
  };
  stage.onlostpointercapture = () => {
    start = null;
  };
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
    invalidate();
  }
  new ResizeObserver(resize).observe(stage);
  let last = performance.now();
  function invalidate() {
    dirty = true;
    if (visible && !loading && !rendering && !ordering && !pendingFrame)
      pendingFrame = requestAnimationFrame(frame);
  }
  function viewState(all = false) {
    const width = stage.clientWidth,
      height = stage.clientHeight;
    const ratio = Math.min(devicePixelRatio, compact ? 1.25 : 1.5);
    const images = Array.from(all ? [0, 1, 2, 3, 4] : changed, (index) => ({
      index,
      bitmap: index === 4 ? fabric : designs[index].canvas,
    }));
    changed.clear();
    return {
      w: Math.max(1, Math.round(width * ratio)),
      h: Math.max(1, Math.round(height * ratio)),
      narrow: width < 600 || innerWidth <= 740,
      zoom,
      angle,
      side: followRotation ? 0 : side,
      fit: fitWidth(),
      fabric: textureName,
      hex: palette[color][1],
      images,
    };
  }
  async function frame() {
    pendingFrame = 0;
    if (!visible || loading || ordering) return;
    dirty = false;
    rendering = true;
    const now = performance.now(),
      dt = Math.min(0.13, (now - last) / 1000);
    last = now;
    if (spin) target += dt * 0.78;
    if (Math.abs(angle - target) > 0.0001) {
      angle += (target - angle) * (1 - Math.exp(-12 * dt));
      const facing = cos(angle) < 0 ? 1 : 0;
      if (followRotation && facing !== side && Math.abs(angle - target) < 0.6) {
        side = facing;
        update();
      }
    }
    let settling = false;
    try {
      stage.parentElement.classList.toggle("close-up", (side > 1 && !followRotation) || zoom > 1.15);
      flushArtwork();
      if (renderer) {
        settling = await renderer.render("frame", viewState());
        if ($("move").disabled) {
          $("move").disabled = false;
          $("status").textContent = "Live 3D";
        }
      } else {
        const c = designs[side].canvas;
        c.style.cssText =
          side > 1
            ? "width:auto;max-width:85%;height:58%;margin:18% auto"
            : "width:46%;height:60%;margin:20% auto;clip-path:polygon(36% 0,50% 8%,64% 0,84% 9%,100% 32%,82% 42%,79% 33%,79% 100%,21% 100%,21% 33%,18% 42%,0 32%,16% 9%)";
        stage.replaceChildren(c);
      }
    } catch {
      const retry = renderer?.worker;
      renderer?.stop();
      renderer = null;
      if (retry) await startView(true);
      else {
        flatView();
        dirty = true;
      }
    } finally {
      rendering = false;
      if (dirty || spin || settling || Math.abs(angle - target) > 0.0001) invalidate();
    }
  }
  const initialView = startView();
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

    designs.forEach(redraw);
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
    $("order").disabled = ordering || !options.enabled || !price || !$("qty").validity.valid;
    $("order").textContent = ordering
      ? "Preparing previews…"
      : !options.enabled
        ? options.pending ? "Choose an option to check pricing" : "Orders paused"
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
  function snapshot(i, preview) {
    const pic = document.createElement("canvas");
    pic.width = pic.height = 850;
    const ctx = pic.getContext("2d");
    ctx.fillStyle = "#e7e9df";
    ctx.fillRect(0, 0, 850, 850);
    if (preview) ctx.drawImage(preview, 0, 0);
    else ctx.drawImage(designs[i].canvas, 125, i > 1 ? 125 : 0, 600, i > 1 ? 600 : 850);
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
  $("order").onclick = async () => {
    if (ordering) return;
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
    ordering = true;
    const panel = root.querySelector("aside");
    panel.inert = true;
    let previews = [];
    try {
      await initialView;
      await dragging;
      const order = pricing();
      flushArtwork();
      const views = [];
      for (const [i, d] of designs.entries()) {
        const printed = d.img || d.graphic || d.text.trim();
        if (i < 2 || printed) views.push([i, angles[i]]);
        if (printed) {
          order[sides[i] + "Print"] = artwork(d);
          if (d.embroidered) (order.embroidery ??= {})[sides[i]] = true;
        }
      }
      if (renderer) previews = await renderer.render("capture", { ...viewState(true), views });
      for (const [n, [i]] of views.entries()) order[sides[i]] = snapshot(i, previews[n]);
      if (stage.isConnected) onOrder(order);
    } catch (e) {
      $("upload-error").textContent = e.message;
    } finally {
      previews.forEach((pic) => pic.close?.());
      panel.inert = false;
      ordering = false;
      pricing();
      invalidate();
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
