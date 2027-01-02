import * as T from "./tee-three.js";

const { cos, sin, abs, PI, sqrt, exp } = Math;
const bell = (t, width) => exp(-((t / width) ** 2));

// Shape the fabric in garment coordinates. The collar, hem and seam paths
// all sample these same points so they stay attached during animation.
export function torso(u, v, face) {
  const t = u * 2 - 1,
    a = abs(t),
    side = t < 0 ? -1 : 1;
  const neck = sqrt(Math.max(0, 1 - (t / 0.36) ** 2));
  const shoulder = 1.4 - 0.39 * Math.max(0, a - 0.36) - 0.04 * bell(a - 0.99, 0.125);
  const top = shoulder - (face > 0 ? 0.272 : 0.067) * neck;
  const x =
    t *
    (0.962 +
      0.025 * bell(v - 0.305, 0.086) -
      0.042 * bell(v - 0.63, 0.28) +
      0.013 * sin(8 * v + t) +
      0.009 * sin(19 * v + 4 * t) * v);
  const hem = -1.385 - 0.045 * (1 - a * a) + 0.019 * sin(8 * t) + 0.014 * sin(15 * t + 1);
  const y = top + (hem - top) * v;
  // Folds radiate from the armholes and fade across the print panel.
  const axilla = bell(a - 0.82, 0.22);
  const tension = v - 0.32 + side * 0.016 - (1 - a) * 0.38;
  const pull =
    axilla *
    (0.033 * bell(tension, 0.046) -
      0.046 * bell(tension + 0.053, 0.042) +
      0.016 * bell(tension + 0.106, 0.024));
  const diagonal = v - 0.735 - 0.108 * t - 0.045 * sin(t * 3);
  const waist =
    (0.032 * bell(diagonal, 0.047) - 0.025 * bell(diagonal - 0.051, 0.029)) * bell(t + 0.48, 0.44) +
    (0.025 * bell(v - 0.64 + t * 0.23, 0.027) - 0.031 * bell(v - 0.68 + t * 0.23, 0.038)) *
      bell(t - 0.78, 0.32);
  const fall = t + 0.028 * sin(7 * v + 5 * t) + 0.08 * (v - 0.7) * side;
  const drape =
    (0.043 * bell(fall + 0.655, 0.108) -
      0.041 * bell(fall + 0.53, 0.054) +
      0.036 * bell(fall - 0.56, 0.12) -
      0.038 * bell(fall - 0.71, 0.055) +
      0.014 * sin(11 * fall + face) +
      0.009 * cos(24 * fall + v * 7)) *
    v;
  const ripple = 0.006 * sin(38 * t + v * 13) * bell(v - 0.95, 0.19) + 0.003 * sin(31 * t + v * 5);
  const placket = -0.014 * bell(v - 0.972, 0.006) + 0.005 * bell(v - 0.984, 0.012);
  const pleat = 0.013 * bell(v - 0.075, 0.11) * sin(33 * t + v * 6) * bell(a - 0.68, 0.25);
  const shape =
    0.295 + 0.139 * bell(v - 0.26, 0.23) + 0.036 * v + pull + waist + drape + ripple + placket + pleat;
  const edge = 0.175 * sqrt(Math.max(0, 1 - (v / 0.35) ** 2));
  const z = shape * sqrt(Math.max(0, 1 - 0.84 * t * t)) + (edge - 0.4 * shape) * a ** 16;
  return [x, y, face * (z + 0.028 * neck * (1 - v)) + 0.024 * sin(t + v * 5)];
}

export function makeGarment(shirt, designs, trim, seam, compact = false) {
  function surface(fn, mat, n, m, flip = false, localUV = false, shade = null, inside = false) {
    const p = [],
      uv = [],
      idx = [],
      colors = [],
      geo = new T.BufferGeometry();
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m,
          [x, y, z] = fn(u, v);
        p.push(x, y, z);
        if (localUV) uv.push(flip ? 1 - u : u, 1 - v);
        else uv.push(0.5 + (flip ? -x : x) / 2, (y + 1.5) / 3);
        const ao = shade ? shade(u, v) : 1;
        colors.push(ao, ao, ao);
        if (i < n && j < m) {
          const a = j * (n + 1) + i,
            b = a + n + 1;
          if (inside) idx.push(a, a + 1, b, b + 1, b, a + 1);
          else idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    mat.vertexColors = true;
    const mesh = new T.Mesh(geo, mat);
    shirt.add(mesh);
    const d = designs.find((d) => d.mat === mat);
    if (d) d.mesh = mesh;
  }
  const piping = trim.clone();
  piping.color = trim.color;
  function line(fn, r, mat = seam) {
    const points = Array.from({ length: 81 }, (_, i) => new T.Vector3(...fn(i / 80)));
    shirt.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 72, r, 6, false), mat));
  }
  // Separate trim material for the ribs so the base colour follows the swatches.
  const rib = trim.clone();
  const newCanvas = () =>
    typeof document === "undefined" ? new OffscreenCanvas(1, 1) : document.createElement("canvas");
  const cotton = newCanvas();
  cotton.width = 512;
  cotton.height = 8;
  const ribCtx = cotton.getContext("2d");
  for (let i = 0; i < 512; i++) {
    const c = Math.round(213 + 25 * cos((i * PI) / 2) + 6 * sin(i * 0.79));
    ribCtx.fillStyle = "rgb(" + c + "," + c + "," + c + ")";
    ribCtx.fillRect(i, 0, 1, 8);
  }
  rib.map = new T.CanvasTexture(cotton);
  rib.map.colorSpace = T.SRGBColorSpace;
  rib.color = trim.color;
  for (const f of [1, -1]) {
    const body = (u, v) => torso(u, v, f);
    surface(
      body,
      designs[f === 1 ? 0 : 1].mat,
      compact ? 75 : 100,
      compact ? 60 : 80,
      f < 0,
      false,
      (u, v) => {
        const a = abs(2 * u - 1);
        return (
          1 -
          0.38 * bell(a - 1, 0.12) * bell(v - 0.34, 0.15) -
          0.13 * a ** 7 -
          0.23 * bell(v - 0.042, 0.024) * bell(a, 0.41) -
          0.12 * bell(v - 0.97, 0.018)
        );
      },
      f < 0,
    );
    line((u) => body(u, 0.975), 0.0033);
    line((u) => body(u, 0.985), 0.0026);
    const collar = (u, v) => {
      const theta = (u - 0.5) * PI,
        t = 0.36 * sin(theta);
      const [x, y, z] = body(0.5 + t / 2, 0);
      const w = sin(PI * v);
      return [
        x + sin(theta) * v * 0.073,
        y - 0.082 * v * cos(theta) + 0.005 * w,
        z + f * (0.014 + 0.024 * w + 0.018 * v),
      ];
    };
    surface(collar, rib, 84, 8, false, true, (_, v) => 0.76 + 0.23 * sin(PI * v));
    line((u) => collar(u, 0.02), 0.01, piping);
    line((u) => collar(u, 0.95), 0.004);
    for (const k of [0, 1]) {
      const sign = k * 2 - 1;
      function sleeve(u, v) {
        const [x, y, z] = body(k, u * 0.35);
        const sag = sin(v * PI),
          s = sin(PI * u);
        const wrinkle =
          0.039 * bell(u - 0.16 - 0.22 * v, 0.15) -
          0.048 * bell(u - 0.35 - 0.33 * v, 0.1) +
          0.028 * sin(u * 13 - v * 4) * u;
        return [
          x + sign * (v * (0.637 - 0.369 * u) + 0.044 * sag * (1 - u)),
          y + v * (-0.803 + 0.48 * u) + 0.081 * sag * (1 - u) + 0.015 * s * sin(PI * v),
          z * (1 - v) +
            v * (f * 0.207 * sqrt(Math.max(0, s)) + 0.02) +
            f * sag * s * (0.086 + wrinkle) -
            f * 0.012 * s * bell(v - 0.943, 0.016),
        ];
      }
      surface(
        sleeve,
        f === 1 ? designs[k ? 2 : 3].mat : trim,
        compact ? 32 : 44,
        compact ? 24 : 30,
        k === 1,
        true,
        (u, v) => 1 - 0.46 * u ** 3 - 0.26 * bell(v, 0.062) - 0.14 * bell(v - 0.944, 0.03),
        (k === 1) === (f === 1),
      );
      line((u) => sleeve(u, 0.008), 0.005);
      line((u) => sleeve(u, 0.953), 0.003);
      line((u) => sleeve(u, 0.971), 0.003);
      for (const edge of [0, 1])
        surface(
          (u, v) => {
            const [x, y, z] = sleeve(edge, u);
            return [x, y + (edge ? -1 : 1) * 0.023 * sin(v * PI), z * (1 - v) + v * 0.02];
          },
          trim,
          30,
          6,
          false,
          false,
          () => (edge ? 0.51 : 0.94),
        );
      surface(
        (u, v) => {
          const [x, y, z] = body(k, 0.35 + 0.65 * u);
          return [
            x + 0.009 * sign * sin(PI * v),
            y,
            z * (1 - v) + v * 0.024 * sin((0.35 + 0.65 * u) * 5 + sign),
          ];
        },
        trim,
        40,
        4,
        false,
        false,
        () => 0.66,
      );
      surface(
        (u, v) => {
          const t = k ? 0.68 + 0.32 * u : 0.32 * u;
          const [x, y, z] = body(t, 0);
          return [x, y + 0.031 * sin(PI * v), z * (1 - v) + v * 0.024 * sin(2 * t - 1)];
        },
        trim,
        40,
        9,
      );
    }
  }
  for (const u of [0.32, 0.68]) {
    const shoulder = (s, v) => {
      const [x, y, z] = torso(u, 0, 1);
      return [
        x + (u < 0.5 ? -1 : 1) * 0.073 * v,
        y + 0.016 + 0.033 * sin(PI * s) - 0.02 * v,
        z * (1 - s) + torso(u, 0, -1)[2] * s,
      ];
    };
    surface(shoulder, rib, 48, 6, false, true);
    line((v) => shoulder(v, 0.02), 0.009, piping);
  }
  // A shaded inner back yoke gives the neckline depth, with a woven size label.
  const tag = newCanvas();
  tag.width = 512;
  tag.height = 160;
  const ctx = tag.getContext("2d");
  ctx.fillStyle = "#1d1d1a";
  ctx.fillRect(0, 0, 512, 160);
  ctx.fillStyle = "#ecebe6";
  ctx.font = "italic 900 115px Arial";
  ctx.textAlign = "center";
  ctx.fillText("ZOO", 256, 122);
  const patch = new T.MeshStandardMaterial({ map: new T.CanvasTexture(tag), roughness: 0.96 });
  patch.map.colorSpace = T.SRGBColorSpace;
  surface(
    (u, v) => [(u - 0.5) * 0.258, 1.31 - v * 0.088, -0.234 + 0.014 * sin(u * PI)],
    patch,
    20,
    4,
    false,
    true,
  );
  const inside = trim.clone();
  inside.color = trim.color;
  inside.side = 0;
  surface(
    (u, v) => {
      const [x, y, z] = torso(0.32 + 0.36 * u, 0.135 * v, -1);
      return [x, y, z + 0.024];
    },
    inside,
    48,
    10,
    false,
    false,
    (_, v) => 0.16 + 0.27 * (1 - v),
  );
}
