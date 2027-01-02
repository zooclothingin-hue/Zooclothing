export function newLayer(y = 50) {
  return {
    x: 50,
    y,
    size: 85,
    rotation: 0,
    opacity: 100,
    flipX: false,
    flipY: false,
    mask: "Original",
    crop: 100,
    focusX: 50,
    focusY: 50,
  };
}

// Rotate in print units before mapping back to the square texture. Keep
// the complete rotated rectangle inside the printable part of each panel.
export function position(ctx, l, w, h, aspect) {
  const rad = (l.rotation * Math.PI) / 180,
    c = Math.abs(Math.cos(rad)),
    s = Math.abs(Math.sin(rad));
  const width = c * w + s * h,
    height = s * w + c * h;
  // Leave clearance below the ribbed front collar and above the hem.
  const top = aspect === 1 ? 140 : 174,
    bottom = 940;
  const k = Math.min(l.size / 100, 804 / width, ((bottom - top - 15) * aspect) / height);
  const dx = (814 - width * k) / 2,
    dy = (bottom - top - (height * k) / aspect) / 2;
  l.box = { x: 512 + ((l.x - 50) * dx) / 50, y: (top + bottom) / 2 + ((l.y - 50) * dy) / 50, dx, dy };
  ctx.translate(l.box.x, l.box.y);
  ctx.scale(k, k / aspect);
  ctx.rotate(rad);
  ctx.scale(l.flipX ? -1 : 1, l.flipY ? -1 : 1);
  ctx.globalAlpha = l.opacity / 100;
}

export function drawPhoto(ctx, { img, photo, aspect }) {
  const original = photo.mask === "Original",
    size = Math.min(img.width, img.height);
  const sw = ((original ? img.width : size) * 100) / photo.crop,
    sh = ((original ? img.height : size) * 100) / photo.crop;
  const sx = ((img.width - sw) * photo.focusX) / 100,
    sy = ((img.height - sh) * photo.focusY) / 100;
  const scale = 550 / Math.max(sw, sh),
    w = sw * scale,
    h = sh * scale;
  position(ctx, photo, w, h, aspect);
  if (photo.mask === "Circle") {
    ctx.beginPath();
    ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
    ctx.clip();
  }
  ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
}

export function layerState({ box, ...state }) {
  return state;
}

function snapshot({
  text,
  graphic,
  img,
  layer,
  font,
  curve,
  embroidered,
  ink,
  photoOnTop,
  photo,
  type,
}) {
  return {
    text,
    graphic,
    img,
    layer,
    font,
    curve,
    embroidered,
    ink,
    photoOnTop,
    photo: layerState(photo),
    type: layerState(type),
  };
}

// Artwork stays in memory on this side. Steps share the decoded upload,
// never the geometry, GPU textures or mutable layer coordinates.
export function artworkHistory() {
  const undo = [],
    redo = [];
  let active;
  function end() {
    active = undefined;
  }
  function record(d, control) {
    if (control && control === active) return;
    active = control;
    redo.length = 0;
    undo.push(snapshot(d));
    if (undo.length > 24) undo.shift();
    const photos = new Set();
    for (let i = undo.length - 1; i >= 0; i--) {
      if (undo[i].img) photos.add(undo[i].img);
      if (photos.size > 2) {
        undo.splice(0, i + 1);
        break;
      }
    }
  }
  function restore(d, forward) {
    end();
    const [from, to] = forward ? [redo, undo] : [undo, redo];
    if (!from.length) return;
    to.push(snapshot(d));
    Object.assign(d, from.pop());
  }
  return {
    record,
    end,
    restore,
    get canUndo() {
      return undo.length > 0;
    },
    get canRedo() {
      return redo.length > 0;
    },
  };
}
