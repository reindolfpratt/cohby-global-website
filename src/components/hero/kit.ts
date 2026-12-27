/** Shared look for all 3D pictures on the site: light, glossy materials, basic shapes and the plane. */
import * as THREE from "three";

export const NAVY = 0x0f2a4a;
export const ORANGE = 0xea7c01;
export const AMBER = 0xffa030;

/** Soft boxes in a dark room, which is what makes the surfaces look glossy. */
export const roomLight = (renderer: THREE.WebGLRenderer) => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new THREE.Scene();
    room.background = new THREE.Color(0x0a1420);
    const box = (
      w: number, h: number, x: number, y: number, z: number, color: number, power: number
    ) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(power),
          side: THREE.DoubleSide,
        })
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    box(8, 2.4, -2, 8, 4, 0xffffff, 8);
    box(1.6, 8, -9, 2, 3, 0xbfd8ff, 6);
    box(1.4, 8, 9, 0, 2, 0xffc27a, 7);
    box(14, 3, 0, -5, -8, 0x5a9ad8, 3);
    box(2.6, 2.6, 5, 6, 7, 0xffffff, 3);
    const texture = pmrem.fromScene(room, 0.02).texture;
    pmrem.dispose();
    return texture;
};

export const createKit = (renderer: THREE.WebGLRenderer) => {
  const gloss = (color: number, more: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.34,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      ...more,
    });
  const draw = (
    w: number, h: number, paint: (c: CanvasRenderingContext2D, w: number, h: number) => void
  ) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    paint(c.getContext("2d")!, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const rounded = (w: number, h: number, r: number) => {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h);
    s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r);
    s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  };
  /** A rounded slab, centred, with softly bevelled edges. */
  const slab = (w: number, h: number, d: number, r: number, m: THREE.Material) => {
    const b = Math.min(0.03, d * 0.35);
    const g = new THREE.ExtrudeGeometry(rounded(w - 2 * b, h - 2 * b, Math.max(0.01, r - b)), {
      depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 10,
    });
    g.translate(0, 0, -d / 2 + b);
    return new THREE.Mesh(g, m);
  };
  const face = (w: number, h: number, r: number, m: THREE.Material) => {
    const g = new THREE.ShapeGeometry(rounded(w, h, r), 10);
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return new THREE.Mesh(g, m);
  };
  const tube = (pts: THREE.Vector3[], r: number, m: THREE.Material, seg = 48) =>
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 10), m);
  const glowMap = draw(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (let i = 0; i <= 16; i++) {
      const q = i / 16;
      g.addColorStop(q, `rgba(255,255,255,${(Math.exp(-q * q * 4.5) * (1 - q * q)).toFixed(4)})`);
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  const glow = (color: number, size: number, opacity: number) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowMap, color, opacity, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false,
      })
    );
    s.scale.setScalar(size);
    return s;
  };

  /** Passenger plane, nose towards +z. */
  const makePlane = () => {
    const plane = new THREE.Group();
    const white = gloss(0xf4f8fd, { roughness: 0.25 });
    const orange = gloss(ORANGE);
    const navy = gloss(NAVY);
    const profile = [
      [0, 1], [0.05, 0.985], [0.1, 0.93], [0.135, 0.82], [0.145, 0.66], [0.145, -0.42],
      [0.125, -0.66], [0.08, -0.88], [0.035, -1], [0, -1.02],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    plane.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 28).rotateX(Math.PI / 2), white));
    const fin = (pts: number[][], m: THREE.Material) => {
      const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
      const g = new THREE.ExtrudeGeometry(s, {
        depth: 0.02, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2,
      });
      g.translate(0, 0, -0.01);
      return new THREE.Mesh(g, m);
    };
    for (const s of [-1, 1]) {
      const wing = fin([[0.08, 0.3], [0.98, -0.3], [0.98, -0.42], [0.08, -0.12]], white);
      wing.geometry.rotateX(Math.PI / 2);
      wing.scale.x = s;
      wing.position.y = -0.03;
      const tail = fin([[0.04, -0.68], [0.4, -0.92], [0.4, -1], [0.04, -0.9]], white);
      tail.geometry.rotateX(Math.PI / 2);
      tail.scale.x = s;
      const engine = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 6, 14).rotateX(Math.PI / 2), navy);
      engine.position.set(s * 0.4, -0.11, 0.06);
      plane.add(wing, tail, engine);
    }
    white.side = THREE.DoubleSide;
    const rudder = fin([[-0.62, 0.1], [-0.94, 0.46], [-1.05, 0.46], [-0.95, 0.06]], orange);
    rudder.geometry.rotateY(-Math.PI / 2);
    plane.add(rudder);
    return plane;
  };

  /** Graduation cap, tassel to the front right. */
  const makeCap = () => {
    const cap = new THREE.Group();
    const cloth = gloss(0x1b4a7a, { roughness: 0.38 });
    const gold = gloss(AMBER, { emissive: ORANGE, emissiveIntensity: 0.18 });
    const board = slab(1.7, 1.7, 0.09, 0.07, cloth);
    board.rotation.x = -Math.PI / 2;
    board.rotation.z = Math.PI / 4;
    const skull = new THREE.Mesh(
      new THREE.LatheGeometry(
        [[0, 0], [0.56, 0], [0.6, -0.1], [0.63, -0.42], [0.6, -0.46], [0.55, -0.44]].map(
          ([x, y]) => new THREE.Vector2(x, y)
        ),
        48
      ),
      gloss(0x143a61, { side: THREE.DoubleSide })
    );
    skull.position.y = -0.04;
    const button = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), gold);
    button.position.y = 0.06;
    button.scale.y = 0.6;
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const cord = tube(
      [v(0, 0.075, 0), v(0.42, 0.075, 0.26), v(0.78, 0.07, 0.46), v(0.86, -0.04, 0.51), v(0.87, -0.42, 0.52)],
      0.02, gold
    );
    const tassel = new THREE.Mesh(
      new THREE.LatheGeometry(
        [[0, 0.06], [0.045, 0.05], [0.05, 0], [0.035, -0.03], [0.06, -0.08], [0.085, -0.36], [0, -0.36]].map(
          ([x, y]) => new THREE.Vector2(x, y)
        ),
        20
      ),
      gold
    );
    tassel.position.set(0.87, -0.46, 0.52);
    cap.add(board, skull, button, cord, tassel);
    return cap;
  };

  return { gloss, draw, rounded, slab, face, tube, glow, makeCap, makePlane };
};
