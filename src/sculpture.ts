import * as T from "three";
import { materials } from "./metal";
const TAU = Math.PI * 2;
type Group = T.Group;
type Material = T.Material;
type Points = [number, number][];
function path(points: Points) {
  const s = new T.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}
function outline(k: boolean) {
  if (k)
    return path([
      [0.18, 1.86],
      [0.96, 1.86],
      [0.96, 0.55],
      [2.1, 1.86],
      [3.06, 1.86],
      [1.49, 0.1],
      [3.1, -1.86],
      [2.08, -1.86],
      [0.96, -0.48],
      [0.96, -1.86],
      [0.18, -1.86],
    ]);
  const s = new T.Shape();
  s.moveTo(-3, 1.86);
  s.lineTo(-1.75, 1.86);
  s.quadraticCurveTo(0.02, 1.86, 0.02, 0);
  s.quadraticCurveTo(0.02, -1.86, -1.75, -1.86);
  s.lineTo(-3, -1.86);
  s.lineTo(-3, 0.52);
  s.lineTo(-2.25, 0.52);
  s.lineTo(-2.25, -1.15);
  s.lineTo(-1.77, -1.15);
  s.quadraticCurveTo(-0.75, -1.15, -0.75, 0);
  s.quadraticCurveTo(-0.75, 1.15, -1.77, 1.15);
  s.lineTo(-3, 1.15);
  s.closePath();
  return s;
}
function cut(shape: T.Shape, depth: number, bevel = 0.02) {
  return new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 28,
  });
}
function add(
  g: Group,
  geo: T.BufferGeometry,
  m: Material | Material[],
  x = 0,
  y = 0,
  z = 0,
) {
  const mesh = new T.Mesh(geo, m);
  mesh.position.set(x, y, z);
  g.add(mesh);
  return mesh;
}
function ring(
  g: Group,
  m: Material,
  x: number,
  y: number,
  z: number,
  r: number,
  thickness: number,
  depth: number,
) {
  const s = new T.Shape();
  s.absarc(0, 0, r, 0, TAU, false);
  const hole = new T.Path();
  hole.absarc(0, 0, r - thickness, 0, TAU, true);
  s.holes.push(hole);
  return add(g, cut(s, depth, Math.min(0.009, thickness * 0.18)), m, x, y, z);
}
function cylinder(
  g: Group,
  m: Material,
  x: number,
  y: number,
  z: number,
  r: number,
  d: number,
) {
  return add(
    g,
    new T.CylinderGeometry(r, r, d, 36).rotateX(Math.PI / 2),
    m,
    x,
    y,
    z,
  );
}
function bar(
  g: Group,
  m: Material,
  a: number,
  b: number,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
) {
  const mesh = add(
    g,
    new T.BoxGeometry(Math.hypot(x - a, y - b), w, d),
    m,
    (a + x) * 0.5,
    (b + y) * 0.5,
    z,
  );
  mesh.rotation.z = Math.atan2(y - b, x - a);
  return mesh;
}
function division(
  g: Group,
  m: Material,
  x: number,
  y: number,
  z: number,
  r: number,
  n: number,
  len: number,
  w: number,
  d: number,
  major = false,
) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), m, n);
  const temp = new T.Object3D();
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n,
      s = major && i % 5 === 0 ? 1.8 : 1;
    temp.position.set(x + r * Math.cos(a), y + r * Math.sin(a), z);
    temp.rotation.z = a;
    temp.scale.set(len * s, w, d);
    temp.updateMatrix();
    mesh.setMatrixAt(i, temp.matrix);
  }
  g.add(mesh);
}
function caption(
  g: Group,
  text: string,
  x: number,
  y: number,
  z: number,
  angle: number,
  width: number,
) {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 100;
  const ctx = c.getContext("2d")!;
  ctx.font = "600 70px monospace";
  ctx.fillStyle = "#111";
  ctx.textAlign = "center";
  ctx.fillText(text, 384, 74, 760);
  const map = new T.CanvasTexture(c);
  map.anisotropy = 4;
  const mark = add(
    g,
    new T.PlaneGeometry(width, width / 7.68),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
  mark.rotation.z = angle;
}
export function construct() {
  const met = materials(),
    { titanium, chrome, smoked, dark, black } = met;
  const root = new T.Group();
  const parts: { node: Group; side: number; layer: number }[] = [];
  const wheels: { node: Group; spin: number; base: number; shift: number }[] =
    [];
  const create = (side: number, layer: number) => {
    const node = new T.Group();
    parts.push({ node, side, layer });
    root.add(node);
    return node;
  };
  function screw(g: Group, x: number, y: number, z: number, r: number) {
    cylinder(g, black, x, y, z, r * 1.15, 0.02);
    cylinder(g, chrome, x, y, z + 0.012, r, 0.024);
    ring(g, smoked, x, y, z + 0.024, r * 0.87, r * 0.17, 0.001);
    const a = Math.sin(x * 21 + y * 4) * 2;
    bar(
      g,
      dark,
      x - Math.cos(a) * r * 0.73,
      y - Math.sin(a) * r * 0.73,
      x + Math.cos(a) * r * 0.73,
      y + Math.sin(a) * r * 0.73,
      z + 0.026,
      r * 0.23,
      0.005,
    );
  }
  function gear(
    group: Group,
    x: number,
    y: number,
    z: number,
    r: number,
    n: number,
    spin: number,
    shift: number,
  ) {
    const g = new T.Group();
    group.add(g);
    g.position.set(x, y, z);
    wheels.push({ node: g, spin, base: z, shift });
    const s = new T.Shape();
    for (let i = 0; i < n; i++)
      for (const [phase, f] of [
        [0, 0.925],
        [0.14, 1],
        [0.53, 1],
        [0.66, 0.925],
      ]) {
        const a = (TAU * (i + phase)) / n;
        if (i === 0 && phase === 0) s.moveTo(r * f, 0);
        else s.lineTo(Math.cos(a) * r * f, Math.sin(a) * r * f);
      }
    s.closePath();
    const h = new T.Path();
    h.absarc(0, 0, r * 0.73, 0, TAU, true);
    s.holes.push(h);
    add(g, cut(s, 0.059, 0.005), [titanium, chrome]);
    ring(g, smoked, 0, 0, 0.06, r * 0.84, r * 0.035, 0.004);
    division(g, smoked, 0, 0, 0.029, r * 0.43, 7, r * 0.64, r * 0.115, 0.05);
    cylinder(g, chrome, 0, 0, 0.04, r * 0.26, 0.095);
    screw(g, 0, 0, 0.09, r * 0.165);
  }
  for (const side of [-1, 1]) {
    const k = side > 0,
      shape = outline(k),
      front = create(side, 1),
      core = create(side, 0),
      back = create(side, -1);
    // Front shell, polished gasket, black carrier and titanium backplate.
    add(front, cut(shape, 0.16, 0.052), [titanium, chrome], 0, 0, 0.34);
    add(front, cut(shape, 0.058, 0.024), black, 0, 0, 0.229);
    add(front, cut(shape, 0.02, 0.038), chrome, 0, 0, 0.184);
    add(back, cut(shape, 0.15, 0.043), [smoked, chrome], 0, 0, -0.55);
    add(back, cut(shape, 0.075, 0.02), black, 0, 0, -0.369);
    add(core, cut(shape, 0.09, 0.01), [black, smoked], 0, 0, -0.211);
    const anchors: Points = k
      ? [
          [0.52, 1.53],
          [0.52, -1.52],
          [2.28, 1.54],
          [2.32, -1.55],
          [1.05, 0.06],
        ]
      : [
          [-2.67, 1.52],
          [-2.62, -1.5],
          [-2.63, 0.18],
          [-0.36, 0],
          [-1.1, 1.38],
          [-1.1, -1.38],
        ];
    for (const [x, y] of anchors) {
      screw(front, x, y, 0.554, 0.068);
      cylinder(back, chrome, x, y, 0.01, 0.045, 0.73);
      ring(core, chrome, x, y, -0.06, 0.114, 0.047, 0.124);
      cylinder(core, smoked, x, y, -0.04, 0.13, 0.13);
    }
    if (k) {
      caption(front, "DK  /  01    K", 0.565, 0.64, 0.554, Math.PI / 2, 1.14);
      caption(front, "DK   —   01", 1.7, -0.8, 0.554, -0.879, 1.13);
      for (let j = 0; j < 3; j++)
        bar(
          front,
          smoked,
          1.23 + j * 0.08,
          0.44,
          1.99 + j * 0.08,
          1.3,
          0.553,
          0.014,
          0.002,
        );
      gear(core, 0.61, -0.5, -0.04, 0.405, 30, -10, 0.31);
      gear(core, 1.16, 0.01, 0.046, 0.36, 27, 11, 0.57);
      gear(core, 0.52, 0.61, -0.04, 0.445, 32, -9, -0.17);
      gear(core, 1.81, 0.87, -0.08, 0.33, 26, 13, 0.46);
      gear(core, 1.82, -0.93, -0.08, 0.39, 30, 10, -0.25);
      for (const dir of [-1, 1]) {
        bar(core, titanium, 0.566, dir * 1.58, 0.566, 0, 0.035, 0.11, 0.056);
        bar(core, chrome, 0.96, 0, 2.42, dir * 1.65, -0.07, 0.115, 0.05);
        bar(
          back,
          titanium,
          1.07,
          dir * 0.12,
          2.45,
          dir * 1.72,
          -0.23,
          0.14,
          0.046,
        );
      }
    } else {
      caption(front, "D E N Y S   /   D K", -1.927, 1.505, 0.554, 0, 1.1);
      for (let i = 0; i < 27; i++)
        add(
          front,
          new T.BoxGeometry(0.009, i % 5 === 0 ? 0.149 : 0.072, 0.004),
          smoked,
          -2.39 + i * 0.036,
          -1.51,
          0.554,
        );
      for (let i = 0; i < 5; i++)
        bar(
          front,
          smoked,
          -2.75 + i * 0.059,
          -0.29,
          -2.75 + i * 0.059,
          -0.89,
          0.554,
          0.018,
          0.005,
        );
      const cx = -1.544;
      ring(back, chrome, cx, 0, -0.41, 1.23, 0.07, 0.12);
      ring(core, dark, cx, 0, -0.186, 1.29, 0.265, 0.192);
      ring(core, titanium, cx, 0, 0.015, 1.21, 0.18, 0.04);
      division(core, black, cx, 0, 0.06, 1.12, 120, 0.079, 0.016, 0.009, true);
      ring(core, chrome, cx, 0, 0.05, 1.036, 0.036, 0.078);
      ring(core, chrome, cx, 0, 0.04, 1.225, 0.035, 0.044);
      gear(core, cx, 0, -0.12, 0.983, 60, 5.5, -0.18);
      gear(core, cx - 0.375, 0.29, 0.03, 0.42, 32, -11, 0.32);
      gear(core, cx + 0.397, 0.146, 0.015, 0.39, 31, 11.3, 0.45);
      gear(core, cx + 0.075, -0.444, 0.039, 0.294, 23, -16, 0.52);
      ring(front, chrome, cx, 0, 0.322, 1.02, 0.05, 0.067);
      ring(front, black, cx, 0, 0.29, 0.966, 0.025, 0.025);
      for (const a of [0.42, 2.52, 4.6])
        bar(
          back,
          smoked,
          cx,
          0,
          cx + 1.21 * Math.cos(a),
          1.21 * Math.sin(a),
          -0.267,
          0.15,
          0.074,
        );
    }
  }
  return {
    root,
    animate(explode: number, split: number, turn: number) {
      for (const { node, side, layer } of parts) {
        node.position.set(
          side * (split + 0.12 * explode),
          layer * explode * 0.17,
          layer * explode * 1.43,
        );
        node.rotation.z =
          side * explode * (layer * 0.054) + side * split * 0.065;
        node.rotation.y = side * explode * layer * 0.084;
      }
      for (const { node, spin, base, shift } of wheels) {
        node.rotation.z = turn * spin;
        node.position.z = base + explode * shift;
      }
    },
  };
}
