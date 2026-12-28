import * as THREE from "three";
import { AMBER, createKit, NAVY, ORANGE, roomLight } from "../../src/components/hero/kit";

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
await document.fonts.load("600 40px Poppins");
const env = roomLight(renderer);
const { gloss, draw, rounded, slab, face, tube, makeCap } = createKit(renderer);

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z = 0) => (o.position.set(x, y, z), o);
const lathe = (pts: number[][], m: THREE.Material, seg = 48) =>
  new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
const ball = (r: number, m: THREE.Material) => new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m);
const extrude = (s: THREE.Shape, d: number, m: THREE.Material, b = 0.04) => {
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 28,
  });
  g.translate(0, 0, -d / 2 + b);
  return new THREE.Mesh(g, m);
};
const poly = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
/** Rounds the corners of a polygon. */
const soft = (pts: number[][], r: number) => {
  const s = new THREE.Shape();
  pts.forEach((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length];
    const b = pts[(i + 1) % pts.length];
    const cut = (q: number[]) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const k = Math.min(r, d / 2.2) / d;
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    };
    const [m, n] = [cut(a), cut(b)];
    if (i) s.lineTo(m[0], m[1]);
    else s.moveTo(m[0], m[1]);
    s.quadraticCurveTo(p[0], p[1], n[0], n[1]);
  });
  s.closePath();
  return s;
};

const navy = () => gloss(0x1b4a7a, { roughness: 0.36 });
const deep = () => gloss(NAVY, { roughness: 0.32 });
const orange = () => gloss(ORANGE, { roughness: 0.3, emissive: ORANGE, emissiveIntensity: 0.12 });
const gold = () => gloss(AMBER, { roughness: 0.3, emissive: ORANGE, emissiveIntensity: 0.22 });
const white = () => gloss(0xf2f6fb, { roughness: 0.35, clearcoat: 0.6 });

// ---- parts used by both the icons and the larger pictures
const star = (R: number, r = R * 0.5) =>
  soft(Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r : R;
    return [Math.cos(a) * q, Math.sin(a) * q];
  }), R * 0.12);
/** A stylised person: one solid colour, head and shoulders. */
const person = (m: THREE.Material) => {
  const g = new THREE.Group();
  g.add(at(ball(0.42, m), 0, 0.62));
  const b = lathe([[0, -0.98], [0.66, -0.98], [0.7, -0.92], [0.7, -0.66], [0.64, -0.3], [0.46, -0.04], [0.2, 0.1], [0, 0.12]], m);
  b.scale.z = 0.72;
  g.add(b);
  return g;
};
const bubble = (w: number, h: number, m: THREE.Material) => {
  const s = rounded(w - 0.12, h - 0.12, 0.24);
  const g = new THREE.Group();
  g.add(extrude(s, 0.26, m, 0.06).translateZ(0));
  g.add(at(extrude(soft([[-0.2, 0.16], [0.2, 0.16], [-0.26, -0.24]], 0.04), 0.24, m, 0.05), -w * 0.2, -h / 2 - 0.02));
  g.children[0].scale.set(w / (w - 0.12), h / (h - 0.12), 1);
  return g;
};
const envelope = () => {
  const g = new THREE.Group();
  g.add(slab(2, 1.36, 0.2, 0.14, white()));
  g.add(at(extrude(soft([[-0.94, 0.64], [0.94, 0.64], [0, -0.16]], 0.1), 0.1, orange(), 0.03), 0, 0, 0.12));
  return g;
};
const phone = () => {
  const g = new THREE.Group();
  g.add(slab(1.16, 2.2, 0.18, 0.2, white()), at(face(1, 2.02, 0.14, gloss(0x2b6ba6, { roughness: 0.18 })), 0, 0, 0.092));
  g.add(at(slab(0.32, 0.07, 0.03, 0.03, deep()), 0, 0.88, 0.1), at(slab(0.62, 0.34, 0.06, 0.1, gold()), 0.1, -0.5, 0.11), at(slab(0.62, 0.34, 0.06, 0.1, white()), -0.1, 0, 0.11));
  return g;
};
const pinOf = (m: THREE.Material, eye: THREE.Material) => {
  const g = new THREE.Group();
  const p: number[][] = [[0, -0.78], [0.05, -0.74]];
  for (let i = 0; i <= 24; i++) {
    const a = -0.5 + (i / 24) * (Math.PI / 2 + 0.5);
    p.push([Math.max(0, Math.cos(a) * 0.5), 0.2 + Math.sin(a) * 0.5]);
  }
  const e = ball(0.24, eye);
  e.scale.z = 0.35;
  e.rotation.y = -0.2;
  g.add(lathe(p, m), at(e, -0.07, 0.24, 0.46));
  return g;
};
const book = (w: number, d: number, h: number, m: THREE.Material) => {
  const g = new THREE.Group();
  const flat = (a: number, b: number, t: number, r: number, k: THREE.Material) => {
    const s = slab(a, b, t, r, k);
    s.rotation.x = -Math.PI / 2;
    return s;
  };
  g.add(at(flat(w - 0.12, d - 0.12, h - 0.1, 0.03, white()), 0.02, 0));
  for (const s of [-1, 1]) g.add(at(flat(w, d, 0.07, 0.06, m), 0, (s * (h - 0.06)) / 2));
  g.add(at(slab(0.09, h, d, 0.04, m), -w / 2 + 0.04, 0));
  return g;
};
const capAt = (g: THREE.Group, x: number, y: number, z: number, k = 1) => {
  const c = makeCap();
  c.scale.setScalar(k);
  c.rotation.set(0.36, 0.32, 0.12);
  g.add(at(c, x, y, z));
};

// ---- icons, on a glossy navy tile
type Build = (g: THREE.Group) => void;
const icons: Record<string, Build> = {
  business(g) {
    [[-0.42, 0.5], [0, 0.82], [0.42, 1.18]].forEach(([x, h], i) =>
      g.add(at(slab(0.3, h, 0.3, 0.07, i === 2 ? gold() : white()), x, -0.58 + h / 2))
    );
  },
  healthcare(g) {
    const a = 0.23;
    const b = 0.66;
    g.add(extrude(soft([[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]], 0.08), 0.34, gold(), 0.06));
  },
  care(g) {
    const s = new THREE.Shape();
    s.moveTo(0, -0.62);
    s.bezierCurveTo(-0.3, -0.36, -0.78, -0.06, -0.72, 0.32);
    s.bezierCurveTo(-0.67, 0.68, -0.18, 0.72, 0, 0.34);
    s.bezierCurveTo(0.18, 0.72, 0.67, 0.68, 0.72, 0.32);
    s.bezierCurveTo(0.78, -0.06, 0.3, -0.36, 0, -0.62);
    g.add(extrude(s, 0.4, gold(), 0.11));
  },
  technology(g) {
    for (const s of [-1, 1])
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(s * 0.36, 0.42), v(s * 0.72, 0), v(s * 0.36, -0.42)], false, "catmullrom", 0.01), 60, 0.095, 18), white()),
        at(ball(0.095, white()), s * 0.36, 0.42), at(ball(0.095, white()), s * 0.36, -0.42));
    g.add(tube([v(0.14, 0.52), v(-0.14, -0.52)], 0.095, gold()), at(ball(0.095, gold()), 0.14, 0.52), at(ball(0.095, gold()), -0.14, -0.52));
  },
  operations(g) {
    g.add(at(slab(1.24, 1.12, 0.24, 0.14, white()), 0, -0.06), at(slab(1.26, 0.34, 0.27, 0.12, gold()), 0, 0.36));
    for (const x of [-0.32, 0.32]) g.add(at(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 8, 16), deep()), x, 0.56, 0.06));
    for (const y of [-0.08, -0.36]) for (const x of [-0.36, 0, 0.36]) {
      const hit = y < -0.2 && x > 0.2;
      g.add(at(slab(0.21, 0.17, 0.07, 0.04, hit ? gold() : navy()), x, y, 0.14));
    }
  },
  law(g) {
    const m = white();
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.16, 24), m), 0, -0.02), at(ball(0.11, gold()), 0, 0.62));
    g.add(at(slab(0.74, 0.12, 0.34, 0.05, m), 0, -0.63), tube([v(-0.62, 0.38), v(-0.3, 0.46), v(0, 0.44), v(0.3, 0.46), v(0.62, 0.38)], 0.05, m));
    for (const s of [-1, 1]) {
      const pan = lathe([[0, -0.16], [0.16, -0.13], [0.27, 0], [0.24, 0], [0.14, -0.1], [0, -0.12]], gold());
      g.add(at(pan, s * 0.6, -0.16, 0));
      for (const q of [-1, 1]) g.add(tube([v(s * 0.6, 0.38), v(s * 0.6 + q * 0.13, 0.1), v(s * 0.6 + q * 0.25, -0.16)], 0.018, m));
    }
  },
  built(g) {
    const m = gold();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.6, 48, 28, 0, Math.PI * 2, 0, Math.PI / 2), m);
    dome.scale.set(1, 1.05, 1.1);
    const brim = lathe([[0.56, 0], [0.8, -0.03], [0.82, -0.07], [0.78, -0.1], [0.56, -0.07]], m);
    brim.scale.z = 1.18;
    const hat = new THREE.Group();
    hat.add(dome, brim);
    for (const x of [-0.2, 0, 0.2]) {
      const r = Math.sqrt(0.36 - x * x);
      const ridge = new THREE.Mesh(new THREE.TorusGeometry(r + 0.01, x ? 0.035 : 0.055, 14, 60, Math.PI), x ? m : white());
      ridge.rotation.y = Math.PI / 2;
      ridge.scale.set(1.1, 1.05, 1);
      hat.add(at(ridge, x, 0, 0));
    }
    hat.rotation.set(0.34, -0.5, 0);
    g.add(at(hat, 0, -0.22, 0.3));
  },
  cap(g) {
    const c = makeCap();
    c.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material.color.getHex() === 0x1b4a7a) o.material = white();
      else if (o instanceof THREE.Mesh && o.material.color.getHex() === 0x143a61) o.material = gloss(0xcfdcec, { side: THREE.DoubleSide });
    });
    c.scale.setScalar(0.72);
    c.rotation.set(0.62, 0.1, 0.06);
    g.add(at(c, -0.04, 0.12, 0.35));
  },
  globe(g) {
    const b = new THREE.Group();
    b.add(ball(0.62, gloss(0x3a86c8, { roughness: 0.25 })));
    const line = (rx: number, ry: number, rad = 0.63, y = 0) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.026, 12, 72), white());
      t.rotation.set(rx, ry, 0);
      b.add(at(t, 0, y));
    };
    for (const a of [0, 1, 2]) line(0, (a * Math.PI) / 3);
    line(Math.PI / 2, 0);
    for (const y of [-0.33, 0.33]) line(Math.PI / 2, 0, 0.54, y);
    b.rotation.set(0.3, 0.3, -0.2);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.045, 14, 80), gold());
    ring.rotation.set(1.25, 0.3, 0);
    g.add(at(b, 0, 0, 0.3), at(ring, 0, 0, 0.3));
  },
  pin(g) {
    g.add(pinOf(gold(), white()));
  },
  briefcase(g) {
    const b = briefcase();
    b.scale.setScalar(0.62);
    g.add(at(b, 0, -0.1, 0.05));
  },
  clock(g) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 64), white());
    m.rotation.x = Math.PI / 2;
    g.add(m, new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 18, 72), gold()));
    g.add(tube([v(0, 0, 0.12), v(0, 0.36, 0.12)], 0.045, deep()), tube([v(0, 0, 0.12), v(0.26, -0.1, 0.12)], 0.045, deep()), at(ball(0.07, gold()), 0, 0, 0.12));
  },
  idea(g) {
    g.add(at(lathe([[0, -0.4], [0.22, -0.4], [0.25, -0.3], [0.38, -0.14], [0.48, 0.05], [0.48, 0.27], [0.38, 0.47], [0.2, 0.59], [0, 0.62]], gold()), 0, 0.1, 0.1));
    for (const y of [-0.38, -0.5]) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.065, 14, 40).rotateX(Math.PI / 2), white()), 0, y, 0.1));
  },
  engineering(g) {
    const s = new THREE.Shape();
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      for (const [d, q] of [[-0.24, 0.48], [-0.15, 0.68], [0.15, 0.68], [0.24, 0.48]]) {
        const [x, y] = [Math.cos(a + d) * q, Math.sin(a + d) * q];
        if (i || d > -0.24) s.lineTo(x, y);
        else s.moveTo(x, y);
      }
    }
    s.closePath();
    s.holes.push(new THREE.Path().absarc(0, 0, 0.24, 0, Math.PI * 2, true) as THREE.Path);
    g.add(extrude(s, 0.3, gold(), 0.05), new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 14, 48), white()));
  },
  target(g) {
    const ring = (rad: number, z: number, m: THREE.Material) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.12, 64), m);
      c.rotation.x = Math.PI / 2;
      g.add(at(c, 0, 0, z));
    };
    ring(0.7, 0, white());
    ring(0.5, 0.06, gold());
    ring(0.31, 0.12, white());
    ring(0.14, 0.18, gold());
  },
  bold(g) {
    g.add(extrude(soft([[0.16, 0.72], [-0.44, -0.08], [-0.06, -0.08], [-0.18, -0.72], [0.44, 0.14], [0.06, 0.14]], 0.05), 0.32, gold(), 0.06));
  },
  shield(g) {
    const b = badge();
    b.scale.setScalar(0.92);
    g.add(b);
  },
  medal(g) {
    for (const s of [-1, 1]) {
      const l = slab(0.24, 0.72, 0.08, 0.03, white());
      l.rotation.z = s * 0.3;
      g.add(at(l, s * 0.17, -0.42, -0.06));
    }
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 64), gold());
    d.rotation.x = Math.PI / 2;
    g.add(at(d, 0, 0.2), at(extrude(star(0.27), 0.12, white(), 0.03), 0, 0.2, 0.12));
  },
  team(g) {
    const p = (x: number, y: number, z: number, k: number, m: THREE.Material) => {
      const f = person(m);
      f.scale.setScalar(k);
      g.add(at(f, x, y, z));
    };
    p(-0.42, -0.02, -0.02, 0.44, white());
    p(0.42, -0.02, -0.02, 0.44, white());
    p(0, -0.1, 0.26, 0.54, gold());
  },
  email(g) {
    const e = envelope();
    e.scale.setScalar(0.62);
    g.add(e);
  },
  chat(g) {
    g.add(at(bubble(1.28, 0.9, gold()), 0, 0.08));
    for (const x of [-0.3, 0, 0.3]) g.add(at(ball(0.09, white()), x, 0.08, 0.17));
  },
  phone(g) {
    const p = phone();
    p.scale.setScalar(0.62);
    p.rotation.z = -0.14;
    g.add(p);
  },
};
const tile = (name: string): Build => (g) => {
  const box = new THREE.Group();
  box.add(slab(2.1, 2.1, 0.34, 0.48, gloss(0x143a63, { roughness: 0.3, clearcoatRoughness: 0.04 })));
  const i = new THREE.Group();
  icons[name](i);
  box.add(at(i, 0, 0, 0.36));
  box.rotation.set(-0.16, 0.38, 0.02);
  g.add(box);
};

// ---- larger pictures
const LEAF = [
  [0.05, -0.66], [0.66, -0.86], [0.57, -0.6], [1.12, -0.42], [0.95, -0.24], [1.5, 0.08], [1.24, 0.2], [1.42, 0.62],
  [1.04, 0.5], [0.92, 0.72], [0.46, 0.3], [0.62, 0.98], [0.4, 0.88], [0.32, 1.16], [0.18, 1.06], [0, 1.6],
];
const sheetOf = (title: string, w = 1.7, h = 2.2) => {
  const g = new THREE.Group();
  g.add(slab(w, h, 0.05, 0.08, white()));
  const art = draw(680, 880, (c, a, b) => {
    c.fillStyle = "#F7FAFD";
    c.fillRect(0, 0, a, b);
    c.fillStyle = "#17395F";
    c.font = "600 58px Poppins";
    c.fillText(title, 60, 116);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = "#C9D7E6";
      c.beginPath();
      c.roundRect(60, 190 + i * 96, i % 2 ? 420 : 560, 26, 13);
      c.fill();
    }
  });
  g.add(at(face(w - 0.04, h - 0.04, 0.07, gloss(0xffffff, { map: art, clearcoat: 0.35, roughness: 0.6 })), 0, 0, 0.028));
  return g;
};
const badge = () => {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, 0.74);
  s.bezierCurveTo(0.2, 0.6, 0.42, 0.54, 0.6, 0.53);
  s.bezierCurveTo(0.64, -0.1, 0.42, -0.5, 0, -0.74);
  s.bezierCurveTo(-0.42, -0.5, -0.64, -0.1, -0.6, 0.53);
  s.bezierCurveTo(-0.42, 0.54, -0.2, 0.6, 0, 0.74);
  g.add(extrude(s, 0.26, orange(), 0.07));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(-0.26, 0.02, 0.16), v(-0.06, -0.19, 0.16), v(0.29, 0.22, 0.16)], false, "catmullrom", 0.01), 50, 0.065, 16), white()),
    at(ball(0.065, white()), -0.26, 0.02, 0.16), at(ball(0.065, white()), 0.29, 0.22, 0.16));
  return g;
};
const clockTower = () => {
  const g = new THREE.Group();
  const stone = gloss(0xdfe9f5, { roughness: 0.42, clearcoat: 0.7 });
  const roof = navy();
  g.add(at(slab(0.86, 2.9, 0.86, 0.04, stone), 0, -1.05));
  for (let i = 0; i < 4; i++) for (const s of [0, 1]) {
    const n = new THREE.Group();
    for (const x of [-0.21, 0, 0.21]) n.add(at(slab(0.09, 1.1, 0.05, 0.04, gloss(0x9db6d1)), x, s ? -0.42 : -1.75, 0.43));
    n.rotation.y = (i * Math.PI) / 2;
    g.add(n);
  }
  for (const y of [-1.08, 0.3, 1.32]) g.add(at(slab(1.02, 0.12, 1.02, 0.03, gloss(0xc7d6e8)), 0, y));
  g.add(at(slab(0.98, 0.94, 0.98, 0.04, stone), 0, 0.82));
  const dial = draw(512, 512, (c) => {
    c.fillStyle = "#FDFEFF";
    c.beginPath();
    c.arc(256, 256, 250, 0, 7);
    c.fill();
    c.strokeStyle = "#17395F";
    c.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      c.lineWidth = i % 3 ? 12 : 22;
      c.beginPath();
      c.moveTo(256 + 196 * Math.cos(a), 256 + 196 * Math.sin(a));
      c.lineTo(256 + 222 * Math.cos(a), 256 + 222 * Math.sin(a));
      c.stroke();
    }
    c.lineWidth = 26;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(160, 190);
    c.moveTo(256, 256);
    c.lineTo(330, 110);
    c.stroke();
  });
  for (let i = 0; i < 4; i++) {
    const n = new THREE.Group();
    n.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.35, 56), gloss(0xffffff, { map: dial, emissive: 0xffffff, emissiveMap: dial, emissiveIntensity: 0.25 })), 0, 0.82, 0.5),
      at(new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 14, 60), gold()), 0, 0.82, 0.5));
    n.rotation.y = (i * Math.PI) / 2;
    g.add(n);
  }
  const cone = (r0: number, r1: number, h: number, y: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 4).toNonIndexed(), roof);
    m.geometry.computeVertexNormals();
    m.rotation.y = Math.PI / 4;
    return at(m, 0, y);
  };
  g.add(cone(0.7, 0.42, 0.42, 1.59), at(slab(0.56, 0.24, 0.56, 0.02, gold()), 0, 1.9), cone(0.46, 0.03, 0.9, 2.46));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 12), gold()), 0, 3), at(ball(0.05, gold()), 0, 3.12));
  return g;
};
const briefcase = () => {
  const g = new THREE.Group();
  const m = orange();
  g.add(slab(2.1, 1.4, 0.62, 0.2, m));
  g.add(at(slab(2.13, 0.09, 0.65, 0.04, gloss(0xb95f00)), 0, 0.08));
  g.add(tube([v(-0.36, 0.68), v(-0.36, 0.9), v(-0.26, 1), v(0, 1.01), v(0.26, 1), v(0.36, 0.9), v(0.36, 0.68)], 0.062, deep()));
  g.add(at(slab(0.34, 0.26, 0.1, 0.05, gloss(0xffd28a, { metalness: 0.35 })), 0, 0.07, 0.33));
  for (const x of [-0.74, 0.74]) g.add(at(slab(0.13, 1.42, 0.66, 0.05, deep()), x, 0));
  return g;
};
const suitcase = () => {
  const g = new THREE.Group();
  const m = orange();
  g.add(slab(1.7, 2.3, 0.78, 0.26, m));
  for (const x of [-0.5, -0.17, 0.17, 0.5]) g.add(at(slab(0.11, 1.98, 0.09, 0.05, m), x, 0, 0.4));
  for (const s of [-1, 1]) {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 16), gloss(0xc9d5e3, { metalness: 0.7 })), s * 0.36, 1.45, -0.12));
    for (const z of [-0.22, 0.22]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 28), deep());
      w.rotation.z = Math.PI / 2;
      g.add(at(w, s * 0.6, -1.23, z));
    }
  }
  g.add(at(slab(0.9, 0.16, 0.16, 0.07, deep()), 0, 1.88, -0.12));
  const tag = new THREE.Group();
  tag.add(slab(0.5, 0.76, 0.05, 0.1, white()), at(face(0.4, 0.2, 0.04, gloss(0x1b4a7a)), 0, 0.12, 0.028), at(face(0.4, 0.06, 0.02, gloss(0xb8c9dc)), 0, -0.1, 0.028), at(face(0.28, 0.06, 0.02, gloss(0xb8c9dc)), -0.06, -0.22, 0.028));
  tag.rotation.z = 0.22;
  g.add(at(tag, 0.42, 0.42, 0.56), tube([v(0.34, 0.78, 0.55), v(0.3, 1.1, 0.46), v(0.18, 1.32, 0.12)], 0.022, white()));
  return g;
};

const leafOf = () => {
  const pts = [...LEAF, ...LEAF.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  const leaf = new THREE.Group();
  const m = orange();
  leaf.add(extrude(soft(pts, 0.07), 0.34, m, 0.07));
  leaf.add(tube([v(0, -0.6), v(0.02, -0.95), v(0.12, -1.34)], 0.055, m), at(ball(0.055, m), 0.12, -1.34));
  const vein = gloss(0xffb052, { emissive: 0xff9a2e, emissiveIntensity: 0.25 });
  const z = 0.175;
  for (const [x, y] of [[0, 1.2], [0.98, 0.28], [-0.98, 0.28], [0.62, -0.5], [-0.62, -0.5]])
    leaf.add(tube([v(0, -0.6, z), v(x * 0.45, -0.6 + (y + 0.6) * 0.5, z), v(x, y, z)], 0.022, vein));
  return leaf;
};
const windows = (cols: number, rows: number, lit: number) =>
  draw(64 * cols, 80 * rows, (c, w, h) => {
    c.fillStyle = "#DCE7F4";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      c.fillStyle = (x * 7 + y * 5 + x * y) % lit === 0 ? "#FFB347" : "#1F4F80";
      c.beginPath();
      c.roundRect(x * 64 + 16, y * 80 + 14, 32, 52, 6);
      c.fill();
    }
  });
const skyscraper = () => {
  const g = new THREE.Group();
  const stone = gloss(0xdce7f4, { roughness: 0.4 });
  const tier = (w: number, h: number, y: number, cols: number, rows: number, lit: number) => {
    g.add(at(slab(w, h, w, 0.04, stone), 0, y + h / 2));
    const m = gloss(0xffffff, { map: windows(cols, rows, lit), clearcoat: 0.8 });
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Group();
      n.add(at(face(w - 0.14, h - 0.14, 0.02, m), 0, y + h / 2, w / 2 + 0.004));
      n.rotation.y = (i * Math.PI) / 2;
      g.add(n);
    }
    g.add(at(slab(w + 0.08, 0.07, w + 0.08, 0.03, navy()), 0, y + h));
  };
  tier(1.72, 1.15, -2.2, 7, 4, 4);
  tier(1.28, 1.55, -1.05, 5, 6, 5);
  tier(0.9, 0.95, 0.5, 4, 4, 4);
  tier(0.54, 0.45, 1.45, 2, 2, 3);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.13, 0.75, 24), gold()), 0, 2.32), at(ball(0.05, gold()), 0, 2.72));
  return g;
};
const wheel = () => {
  const g = new THREE.Group();
  const spin = new THREE.Group();
  const m = white();
  const R = 1.55;
  for (const z of [-0.2, 0.2]) {
    spin.add(at(new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 14, 100), m), 0, 0, z), at(new THREE.Mesh(new THREE.TorusGeometry(R * 0.72, 0.022, 10, 90), m), 0, 0, z));
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      spin.add(tube([v(0, 0, z * 0.7), v(Math.cos(a) * R, Math.sin(a) * R, z)], 0.018, m, 4));
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + 0.13;
    const [x, y] = [Math.cos(a) * R, Math.sin(a) * R];
    const c = new THREE.Group();
    const k = i % 3 === 1 ? navy() : orange();
    c.add(slab(0.42, 0.34, 0.46, 0.07, k), at(slab(0.48, 0.07, 0.52, 0.03, white()), 0, 0.19), at(slab(0.3, 0.15, 0.48, 0.04, gloss(0xffd592, { emissive: 0xffb347, emissiveIntensity: 0.4 })), 0, 0.02));
    spin.add(at(c, x, y - 0.04, 0));
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 36), gold());
  hub.rotation.x = Math.PI / 2;
  g.add(spin, hub);
  const leg = gloss(0x2b6ba6);
  for (const z of [-0.4, 0.4]) for (const s of [-1, 1]) g.add(tube([v(0, 0, z), v(s * 0.86, -2.16, z * 1.25)], 0.07, leg, 4));
  g.add(at(slab(2.5, 0.2, 1.5, 0.08, navy()), 0, -2.2));
  return g;
};
const harbour = () => {
  const g = new THREE.Group();
  const row: [number, number, number, number][] = [[0.82, 1.75, 0xea7c01, 5], [0.74, 2.15, 0xf2f6fb, 4], [0.86, 1.85, 0x3a86c8, 3], [0.76, 2.05, 0xffb347, 6]];
  let x = -1.6;
  row.forEach(([w, h, c, lit], i) => {
    const wall = gloss(c, { roughness: 0.38 });
    const cx = x + w / 2;
    g.add(at(slab(w - 0.03, h, 0.9, 0.03, wall), cx, h / 2 - 1.1));
    g.add(at(extrude(poly([[-w / 2 + 0.015, 0], [w / 2 - 0.015, 0], [0, 0.5]]), 0.9, wall, 0.02), cx, h - 1.12));
    for (const s of [-1, 1]) {
      const q = slab(Math.hypot(w / 2, 0.5) + 0.1, 1.02, 0.08, 0.03, i % 2 ? navy() : deep());
      q.rotation.x = -Math.PI / 2;
      const n = new THREE.Group();
      n.add(q);
      n.rotation.z = -s * Math.atan2(0.5, w / 2);
      g.add(at(n, cx + (s * w) / 4, h - 0.85, 0));
    }
    const rows = i % 2 ? 4 : 3;
    for (let r = 0; r < rows; r++) for (const s of [-1, 1]) {
      const on = (r * 3 + s + i) % lit === 0;
      g.add(at(slab(0.2, 0.28, 0.05, 0.03, c === 0xf2f6fb ? navy() : white()), cx + s * w * 0.21, h - 1.4 - r * 0.45, 0.45));
      g.add(at(face(0.13, 0.21, 0.02, gloss(on ? 0xffd592 : 0x9fc0e0, on ? { emissive: 0xffb347, emissiveIntensity: 0.5 } : {})), cx + s * w * 0.21, h - 1.4 - r * 0.45, 0.482));
    }
    x += w;
  });
  g.add(at(slab(3.5, 0.2, 1.3, 0.06, gloss(0xb9cbe0)), 0, -1.18, 0.12));
  const boat = new THREE.Group();
  const hull = extrude(soft([[-0.75, 0.2], [0.85, 0.24], [0.6, -0.2], [-0.6, -0.2]], 0.08), 0.5, deep(), 0.09);
  boat.add(hull, at(slab(1.44, 0.07, 0.5, 0.03, white()), 0, 0.2), at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.5, 14), gold()), 0, 0.95));
  boat.add(at(extrude(poly([[0.05, 0], [0.62, 0], [0.05, 1.1]]), 0.05, white(), 0.015), 0, 0.45), at(extrude(poly([[-0.05, 0], [-0.44, 0], [-0.05, 0.85]]), 0.05, orange(), 0.015), 0, 0.45));
  g.add(at(boat, -0.95, -1.35, 1.2));
  return g;
};
const cathedral = () => {
  const g = new THREE.Group();
  const stone = gloss(0xf0f5fb, { roughness: 0.38 });
  const roof = gloss(0x2b6ba6, { roughness: 0.28 });
  for (const [w, y] of [[3.5, -1.72], [3.2, -1.56], [2.9, -1.4]]) g.add(at(slab(w, 0.18, w * 0.8, 0.03, gloss(0xc7d6e8)), 0, y));
  g.add(at(slab(2.3, 1.2, 1.7, 0.04, stone), 0, -0.72));
  g.add(at(slab(2.46, 0.12, 1.86, 0.03, stone), 0, -0.08));
  for (const x of [-0.65, -0.39, -0.13, 0.13, 0.39, 0.65]) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.08, 24), stone), x, -0.74, 1.1));
  g.add(at(slab(1.62, 0.14, 0.5, 0.03, stone), 0, -0.14, 1.02), at(extrude(poly([[-0.86, 0], [0.86, 0], [0, 0.42]]), 0.5, stone, 0.03), 0, -0.07, 1.02));
  g.add(at(slab(0.36, 0.76, 0.06, 0.05, orange()), 0, -0.9, 0.88));
  for (const x of [-0.92, 0.92]) g.add(at(slab(0.2, 0.46, 0.05, 0.06, navy()), x, -0.66, 0.86));
  const dome = (r: number, x: number, y: number, z: number, h: number) => {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, h, 48), stone), x, y + h / 2, z));
    for (let i = 0; i < 12 && r > 0.4; i++) {
      const a = (i * Math.PI) / 6;
      const w = slab(0.12, h * 0.6, 0.05, 0.05, navy());
      w.rotation.y = Math.PI / 2 - a;
      g.add(at(w, x + Math.cos(a) * r * 0.92, y + h * 0.5, z + Math.sin(a) * r * 0.92));
    }
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(r * 0.94, r * 0.07, 12, 60).rotateX(Math.PI / 2), stone), x, y + h, z));
    const d = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 28, 0, Math.PI * 2, 0, Math.PI / 2), roof);
    d.scale.y = 1.12;
    g.add(at(d, x, y + h, z), at(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.06, r * 0.1, r * 0.5, 16), gold()), x, y + h + r * 1.32, z), at(ball(r * 0.12, gold()), x, y + h + r * 1.6, z));
  };
  dome(0.68, 0, -0.04, 0, 0.72);
  for (const x of [-0.92, 0.92]) for (const z of [-0.6, 0.6]) dome(0.22, x, -0.04, z, 0.26);
  return g;
};

/** build, the box it should fill (width, height, centre), and whether it needs a shadow for a white page */
const pictures: Record<string, { build: Build; w: number; h: number; cy?: number; cx?: number; shadow?: [number, number, number] }> = {
  file: {
    w: 4.1, h: 3.7, cy: 0.08, cx: 0.08,
    build(g) {
      const f = new THREE.Group();
      const back = gloss(0x2b6ba6, { roughness: 0.34 });
      f.add(at(slab(2.9, 2, 0.1, 0.16, back), 0, 0, -0.3), at(slab(1.1, 0.5, 0.1, 0.14, back), -0.86, 1.02, -0.3));
      const a = sheetOf("Police certificate");
      a.rotation.z = 0.07;
      const b = sheetOf("Work history");
      b.rotation.z = -0.05;
      f.add(at(a, -0.35, 0.55, -0.16), at(b, 0.42, 0.4, 0));
      const front = slab(2.94, 1.6, 0.1, 0.16, gloss(0x3a86c8, { roughness: 0.3 }));
      front.rotation.x = 0.16;
      f.add(at(front, 0, -0.26, 0.26));
      f.rotation.set(-0.08, 0.36, 0);
      g.add(f);
      const s = badge();
      s.rotation.set(-0.06, -0.24, 0.06);
      g.add(at(s, 1.2, -0.72, 1.2));
    },
  },
  uk: {
    w: 4.3, h: 6, cy: 0.15, cx: 0.25,
    build(g) {
      const t = clockTower();
      t.rotation.set(0.1, 0.5, 0);
      g.add(at(t, -0.62, -0.1, -0.8));
      const b = briefcase();
      b.rotation.set(0.08, -0.4, -0.05);
      g.add(at(b, 0.75, -1.5, 1));
    },
  },
  suitcase: {
    w: 3.1, h: 3.9, cy: 0.3,
    build(g) {
      const s = suitcase();
      s.rotation.set(0.1, 0.48, 0.07);
      g.add(s);
    },
  },
};
const turned = (o: THREE.Object3D, x: number, y: number, k: number, px: number, py: number, pz = 0, z = 0) => {
  o.scale.setScalar(k);
  o.rotation.set(x, y, z);
  return at(o, px, py, pz);
};
const HERO = { w: 5.2, h: 4.8, cx: 0.2 };
Object.assign(pictures, {
  "study-canada": { ...HERO, build(g) {
    g.add(turned(leafOf(), -0.08, 0.3, 1.42, -0.18, 0.28, -0.6, 0.1));
    capAt(g, 1.15, -1.05, 1.3, 1);
  } },
  "study-uk": { ...HERO, h: 5.2, cx: 0.1, build(g) {
    g.add(turned(clockTower(), 0.1, 0.5, 0.86, -0.75, -0.1, -0.8));
    capAt(g, 0.95, -1.15, 1.2, 1.15);
  } },
  "study-usa": { ...HERO, h: 5.2, cx: 0.1, build(g) {
    g.add(turned(skyscraper(), 0.12, 0.55, 0.86, -0.65, -0.12, -0.8));
    capAt(g, 1.02, -1.2, 1.2, 1.12);
  } },
  "study-austria": { ...HERO, build(g) {
    g.add(turned(wheel(), 0.05, 0.42, 0.94, -0.25, 0.18, -0.6));
    capAt(g, 1.2, -1.2, 1.3, 0.92);
  } },
  "study-denmark": { ...HERO, h: 4.1, build(g) {
    g.add(turned(harbour(), 0.12, -0.42, 1.1, -0.1, 0.0, -0.4));
    capAt(g, 1.35, -1.05, 1.7, 0.82);
  } },
  "study-finland": { ...HERO, h: 4.3, build(g) {
    g.add(turned(cathedral(), 0.14, 0.45, 1.06, -0.2, 0.05, -0.6));
    capAt(g, 1.35, -1.1, 1.7, 0.84);
  } },
  programs: { ...HERO, h: 4.3, cx: 0.05, build(g) {
    const pile = new THREE.Group();
    const add = (w: number, h: number, y: number, turn: number, m: THREE.Material) => {
      const b = book(w, w * 0.72, h, m);
      b.rotation.y = turn;
      pile.add(at(b, 0, y));
    };
    add(2.9, 0.52, -1.15, 0.05, gloss(0x2b6ba6, { roughness: 0.32 }));
    add(2.6, 0.46, -0.64, -0.2, orange());
    add(2.45, 0.42, -0.18, 0.14, navy());
    pile.rotation.set(0.32, -0.45, 0);
    g.add(at(pile, 0, -0.05, 0));
    capAt(g, 0.02, 0.98, 0.35, 1.35);
  } },
  services: { ...HERO, h: 4, cx: -0.25, build(g) {
    g.add(turned(briefcase(), 0.12, -0.4, 1.2, 0.62, -0.3, 0, -0.04));
    capAt(g, -0.95, 0.42, 1.2, 1.25);
  } },
  about: { ...HERO, h: 4, cx: 0, build(g) {
    g.add(turned(person(gloss(0x3a86c8, { roughness: 0.28 })), 0.06, 0, 1.22, -1.22, -0.2, -0.5), turned(person(white()), 0.06, 0, 1.22, 1.22, -0.2, -0.5));
    g.add(turned(person(orange()), 0.06, 0, 1.5, 0, -0.22, 0.7));
  } },
  contact: { ...HERO, h: 4.3, build(g) {
    g.add(turned(phone(), 0.02, 0.42, 1.5, -0.1, 0.1, -0.6, 0.06));
    const b = bubble(1.5, 1.05, orange());
    for (const x of [-0.36, 0, 0.36]) b.add(at(ball(0.11, white()), x, 0, 0.16));
    g.add(turned(b, 0, -0.3, 1, 1.35, 0.95, 0.6, -0.04));
    g.add(turned(envelope(), 0.06, 0.34, 0.9, -1.15, -0.95, 1, 0.08));
  } },
  feedback: { ...HERO, h: 3.8, cx: 0.1, build(g) {
    const b = bubble(3.3, 1.7, white());
    for (let i = 0; i < 5; i++) b.add(at(extrude(star(0.26), 0.16, gold(), 0.04), -1.16 + i * 0.58, 0, 0.2));
    g.add(turned(b, 0, 0.26, 1, -0.2, 0.42));
    const s = bubble(1.35, 1.05, orange());
    const h = new THREE.Group();
    icons.care(h);
    h.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = white();
    });
    h.scale.setScalar(0.42);
    s.add(at(h, 0, 0, 0.18));
    g.add(turned(s, 0, -0.3, 1, 1.35, -0.9, 0.9));
  } },
} satisfies typeof pictures);

/** Three small wooden houses between pine trees. */
const town = () => {
  const g = new THREE.Group();
  const pine = (x: number, y: number, z: number, k: number) => {
    const t = new THREE.Group();
    const m = gloss(0x2b6ba6, { roughness: 0.4 });
    t.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.4, 16), gold()), 0, 0.1));
    for (const [r, h, cy] of [[0.56, 0.8, 0.6], [0.45, 0.72, 1.02], [0.32, 0.62, 1.42]]) t.add(at(new THREE.Mesh(new THREE.ConeGeometry(r, h, 40), m), 0, cy));
    t.scale.setScalar(k);
    g.add(at(t, x, y, z));
  };
  const house = (x: number, z: number, w: number, h: number, wall: THREE.Material, roof: THREE.Material) => {
    const n = new THREE.Group();
    n.add(at(slab(w, h, 1, 0.04, wall), 0, h / 2), at(extrude(poly([[-w / 2, 0], [w / 2, 0], [0, 0.55]]), 1, wall, 0.02), 0, h - 0.02));
    for (const s of [-1, 1]) {
      const q = slab(Math.hypot(w / 2, 0.55) + 0.16, 1.2, 0.1, 0.03, roof);
      q.rotation.x = -Math.PI / 2;
      const r = new THREE.Group();
      r.add(q);
      r.rotation.z = -s * Math.atan2(0.55, w / 2);
      n.add(at(r, (s * w) / 4, h + 0.29, 0));
    }
    n.add(at(slab(0.28, 0.52, 0.06, 0.03, roof), 0, 0.28, 0.52));
    for (const s of [-1, 1]) n.add(at(slab(0.24, 0.26, 0.05, 0.03, gloss(0xffd592, { emissive: 0xffb347, emissiveIntensity: 0.5 })), s * w * 0.32, h * 0.66, 0.51));
    g.add(at(n, x, 0, z));
  };
  g.add(at(slab(4.1, 0.2, 2.2, 0.08, gloss(0xdfe9f4)), 0, -0.1, 0));
  house(-1.15, 0.2, 1.15, 0.9, orange(), deep());
  house(0.25, -0.2, 1.3, 1.15, white(), navy());
  pine(-1.85, 0, -0.55, 0.95);
  pine(-0.5, 0, -0.7, 1.2);
  pine(1.3, 0, -0.5, 1.25);
  pine(1.75, 0, 0.35, 0.8);
  return g;
};
/** The maple leaf, with room in front for whatever the page is about. */
const leafBehind = (g: THREE.Group) => g.add(turned(leafOf(), -0.08, 0.3, 1.42, -0.18, 0.28, -0.6, 0.1));
const recolour = (o: THREE.Object3D, from: number, to: number) => {
  o.traverse((m) => {
    if (m instanceof THREE.Mesh && m.material.color?.getHex() === from) m.material = gloss(to, { roughness: 0.3 });
  });
  return o;
};
const CANADA = { ...HERO, h: 4.6, cx: 0.25 };
Object.assign(pictures, {
  "canada-move": { ...CANADA, build(g) {
    leafBehind(g);
    g.add(turned(pinOf(gloss(0x2b6ba6, { roughness: 0.28 }), white()), 0.05, 0.1, 1.5, 1.35, -0.55, 1.2));
  } },
  "canada-towns": { ...HERO, h: 4, cx: 0.05, cy: 0.1, build(g) {
    g.add(turned(town(), 0.2, -0.42, 1.05, -0.05, -0.95, 0));
    g.add(turned(leafOf(), -0.05, -0.25, 0.62, 1.35, -0.75, 1.7, -0.1));
  } },
  "canada-atlantic": { ...HERO, h: 4.1, build(g) {
    g.add(turned(harbour(), 0.12, -0.42, 1.1, -0.1, 0, -0.4));
    g.add(turned(leafOf(), -0.05, -0.25, 0.62, 1.5, -0.85, 1.7, -0.1));
  } },
  "canada-provinces": { ...CANADA, build(g) {
    leafBehind(g);
    g.add(turned(recolour(briefcase(), ORANGE, 0x2b6ba6), 0.1, -0.38, 0.92, 1.25, -1, 1.3, -0.04));
  } },
  "canada-health-trades": { ...CANADA, build(g) {
    leafBehind(g);
    const hat = new THREE.Group();
    icons.built(hat);
    g.add(turned(recolour(hat, AMBER, 0x3a86c8), -0.34, 0.1, 1.35, 1.25, -0.95, 1.4));
    const cross = new THREE.Group();
    icons.healthcare(cross);
    g.add(turned(recolour(cross, AMBER, 0xf2f6fb), 0.06, 0.34, 0.95, -1.35, -1, 1.3));
  } },
  "canada-nurses": { ...CANADA, build(g) {
    leafBehind(g);
    const c = new THREE.Group();
    icons.healthcare(c);
    g.add(turned(recolour(c, AMBER, 0xf2f6fb), 0.06, -0.38, 1.35, 1.3, -0.95, 1.3));
  } },
  "canada-teachers": { ...CANADA, build(g) {
    leafBehind(g);
    const pile = new THREE.Group();
    const add = (w: number, h: number, y: number, turn: number, m: THREE.Material) => {
      const b = book(w, w * 0.72, h, m);
      b.rotation.y = turn;
      pile.add(at(b, 0, y));
    };
    add(1.9, 0.36, -0.4, 0.05, gloss(0x2b6ba6, { roughness: 0.32 }));
    add(1.7, 0.32, -0.05, -0.2, white());
    add(1.55, 0.3, 0.27, 0.14, navy());
    pile.rotation.set(0.32, -0.45, 0);
    g.add(at(pile, 1.25, -1.15, 1.3));
  } },
  "canada-french": { ...CANADA, build(g) {
    leafBehind(g);
    const b = bubble(1.7, 1.15, white());
    [0x2b6ba6, 0xea7c01, 0x2b6ba6].forEach((c, i) => b.add(at(ball(0.13, gloss(c)), -0.42 + i * 0.42, 0, 0.17)));
    g.add(turned(b, 0, -0.32, 1, 1.35, -0.75, 1.2, -0.03));
  } },
  "canada-holiday": { ...CANADA, h: 4.9, build(g) {
    leafBehind(g);
    g.add(turned(recolour(suitcase(), ORANGE, 0x2b6ba6), 0.1, -0.42, 0.78, 1.35, -0.85, 1.3, -0.05));
  } },
} satisfies typeof pictures);

for (const name of Object.keys(icons)) pictures[name] = { build: tile(name), w: 2.55, h: 2.55, cy: -0.05, shadow: [2.3, -1.16, 0.4] };

const shadowMap = draw(256, 256, (c) => {
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, `rgba(15,42,74,${(0.5 * Math.pow(Math.cos(((i / 16) * Math.PI) / 2), 2.2)).toFixed(3)})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
});

const shoot = (name: string, size = 1000) => {
  const p = pictures[name];
  const scene = new THREE.Scene();
  scene.environment = env;
  const light = new THREE.DirectionalLight(0xffffff, 2.9);
  light.position.set(-3.6, 6, 7);
  light.castShadow = true;
  light.shadow.mapSize.set(4096, 4096);
  light.shadow.radius = 7;
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = 0.02;
  Object.assign(light.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  scene.environmentRotation.set(-0.35, 0.3, 0); // turns the soft boxes so flat faces catch a sheen
  scene.environmentIntensity = 1.5;
  const warm = new THREE.DirectionalLight(AMBER, 0.55);
  warm.position.set(6, -1, 2);
  scene.add(light, warm, new THREE.HemisphereLight(0xffffff, 0x4a6280, 1.1));
  const g = new THREE.Group();
  p.build(g);
  g.traverse((o) => {
    o.castShadow = o.receiveShadow = true;
  });
  scene.add(g);
  if (p.shadow) {
    const [w, y, h] = p.shadow;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, toneMapped: false }));
    m.renderOrder = -1;
    scene.add(at(m, 0, y, -1));
  }
  const camera = new THREE.PerspectiveCamera(24, p.w / p.h, 0.1, 60);
  const d = p.h / 2 / Math.tan(THREE.MathUtils.degToRad(12)) + 0.6;
  camera.position.set(p.cx ?? 0, p.cy ?? 0, d);
  const W = Math.round(size * 2);
  const H = Math.round((W * p.h) / p.w);
  renderer.setSize(W, H, false);
  renderer.render(scene, camera);
  const c = document.createElement("canvas");
  c.width = W / 2;
  c.height = Math.round(H / 2);
  const x = c.getContext("2d")!;
  x.imageSmoothingQuality = "high";
  x.drawImage(renderer.domElement, 0, 0, c.width, c.height);
  return c;
};

const LIGHT = new Set(Object.keys(icons));
const sheet = (skip = 0) => {
  document.body.innerHTML = "";
  document.body.style.cssText = "margin:0;display:flex;flex-wrap:wrap;align-items:flex-start";
  for (const n of Object.keys(pictures).slice(skip)) {
    const c = shoot(n, Object.hasOwn(icons, n) ? 175 : 290);
    c.style.cssText = `background:${LIGHT.has(n) ? "#fff" : "#0f2745"}`;
    document.body.append(c);
  }
};
Object.assign(window, { shoot: (n: string, s?: number) => shoot(n, s).toDataURL("image/png"), sheet, names: Object.keys(pictures) });
sheet();
