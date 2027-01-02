// A pinned shoulder and three coupled, damped springs from chest to hem.
// Drive them with the turn rate. All meshes share the same displacement
// field, so seams, artwork and pointer hit tests stay on the garment.
export function garmentMotion(shirt, reduced) {
  const layers = shirt.children.map(({ geometry }) => {
    const positions = geometry.getAttribute("position");
    const rest = positions.array.slice();
    const weights = new Float32Array(rest.length);
    for (let i = 0; i < rest.length; i += 3) {
      const x = rest[i],
        y = rest[i + 1],
        z = rest[i + 2];
      const h = Math.max(0, Math.min(1, (1.15 - y) / 2.6));
      const sleeve = Math.max(0, Math.abs(x) - 1);
      weights[i] = h;
      weights[i + 1] = h * h + sleeve * 0.48;
      weights[i + 2] = h * (0.18 * Math.sin(x * 12 + h * 3) + z * 0.38);
    }
    return { geometry, positions, rest, weights };
  });
  const offset = [0, 0, 0, 0],
    speed = [0, 0, 0, 0];
  let lastFabric,
    lastFit,
    softness = 1,
    active = false;
  function apply() {
    for (const { geometry, positions, rest, weights } of layers) {
      const a = positions.array;
      for (let i = 0; i < a.length; i += 3) {
        const h = weights[i] * 3,
          k = Math.min(2, Math.floor(h)),
          t = h - k;
        const sway = offset[k] * (1 - t) + offset[k + 1] * t;
        const weight = weights[i + 1],
          fold = weights[i + 2];
        a[i] = rest[i] + weight * (sway * 0.32 - rest[i] * 0.032 * softness);
        a[i + 1] = rest[i + 1] - weight * (0.059 * softness - 0.04 * sway * sway);
        a[i + 2] = rest[i + 2] + fold * (softness - 0.65) + rest[i] * sway * 0.18;
      }
      positions.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.boundingSphere = null;
    }
  }
  return {
    set(fabric, fit) {
      if (lastFabric === fabric && lastFit === fit) return;
      lastFabric = fabric;
      lastFit = fit;
      softness =
        (/heavy|fleece|denim/i.test(fabric)
          ? 0.43
          : /linen|hemp/i.test(fabric)
            ? 0.63
            : /stretch|silk|modal|blend/i.test(fabric)
              ? 1.14
              : 0.85) * fit;
      apply();
    },
    step(dt, turn) {
      if (reduced || (!active && Math.abs(turn) < 0.0001)) return false;
      const duration = Math.min(0.05, Math.max(0.001, dt));
      const steps = Math.ceil(duration * 120),
        step = duration / steps;
      const drive = Math.max(-4, Math.min(4, turn / duration));
      for (let j = 0; j < steps; j++) {
        for (let k = 1; k <= 3; k++) {
          const bend = offset[k - 1] + (offset[k + 1] ?? offset[k]) - 2 * offset[k];
          const force = (105 * bend - 58 * offset[k]) / softness - 11 * speed[k] - drive * k * 1.8;
          speed[k] += force * step;
        }
        for (let k = 1; k <= 3; k++) offset[k] += speed[k] * step;
      }
      active = offset.some((x, k) => Math.abs(x) + Math.abs(speed[k]) * 0.1 > 0.001);
      if (!active) {
        offset.fill(0);
        speed.fill(0);
      }
      apply();
      return active;
    },
    settle() {
      if (active) {
        active = false;
        offset.fill(0);
        speed.fill(0);
        apply();
      }
    },
  };
}

// Lay out each grapheme tangentially and keep the full arc within the print box.
export function lettering(ctx, text, curve) {
  const chars =
    curve && text
      ? typeof Intl.Segmenter === "function"
        ? Array.from(
            new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
            (g) => g.segment,
          )
        : Array.from(text)
      : [];
  if (chars.length < 2)
    return {
      width: Math.min(580, ctx.measureText(text).width) + 40,
      height: 200,
      paint: () => ctx.fillText(text, 0, 0, 580),
    };
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) || 1;
  const scale = Math.min(1, 500 / total),
    arc = (curve * Math.PI) / 180,
    radius = total / arc;
  const rise = radius * (1 - Math.cos(arc / 2));
  const height = 190 + Math.abs(rise);
  const factor = Math.min(scale, 390 / height);
  return {
    width: Math.min(620, (total + 170) * factor),
    height: height * factor,
    paint() {
      ctx.scale(factor, factor);
      let cursor = -total / 2;
      chars.forEach((c, i) => {
        const angle = (cursor + widths[i] / 2) / radius;
        ctx.save();
        ctx.translate(radius * Math.sin(angle), radius * (1 - Math.cos(angle)) - rise / 2);
        ctx.rotate(angle);
        ctx.fillText(c, 0, 0);
        ctx.restore();
        cursor += widths[i];
      });
    },
  };
}

// Apply thread highlights only to non-transparent pixels of the preview.
// The fulfilment artwork is exported separately, without simulated shading.
let thread;
export function stitch(ctx) {
  if (!thread) {
    thread = document.createElement("canvas");
    thread.width = thread.height = 24;
    const tile = thread.getContext("2d");
    for (let y = -24; y < 48; y += 6) {
      for (const [dy, colour] of [
        [0, "#0008"],
        [2, "#fff8"],
        [3, "#fff4"],
      ]) {
        tile.strokeStyle = colour;
        tile.beginPath();
        tile.moveTo(0, y + dy);
        tile.lineTo(24, y + dy - 12);
        tile.stroke();
      }
    }
  }
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = ctx.createPattern(thread, "repeat");
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.globalCompositeOperation = "destination-over";
  ctx.shadowOffsetY = 2;
  ctx.shadowBlur = 3;
  ctx.shadowColor = "#0009";
  ctx.drawImage(ctx.canvas, 0, 0, 1024, 1024);
  ctx.restore();
}
