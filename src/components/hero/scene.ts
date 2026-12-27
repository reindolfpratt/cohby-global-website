/**
 * Glossy 3D hero scene: a globe with Cohby Global's six destinations, a plane flying to each in turn,
 * a graduation cap and a passport. Loaded on demand by HeroScene.tsx, never in the main bundle.
 * Every position is worked out from the time alone, so the still picture and the live scene match.
 * Land shapes: Natural Earth (public domain).
 */
import * as THREE from "three";
import { AMBER, createKit, ORANGE, roomLight } from "./kit";
import landUrl from "@/assets/hero/land.webp";

const R = 2;

/** Where flights start. Accra, Ghana. */
const ORIGIN: [number, number] = [5.6, -0.2];
const DESTINATIONS: { name: string; at: [number, number] }[] = [
  { name: "Canada", at: [52, -97] },
  { name: "United Kingdom", at: [53, -1.5] },
  { name: "USA", at: [38.5, -92] },
  { name: "Finland", at: [62.5, 26] },
  { name: "Denmark", at: [56, 9.5] },
  { name: "Austria", at: [47.6, 14] },
];

const LEG = 5; // seconds per flight
export const STILL_AT = 1.75; // the moment shown in the still picture

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeOut = (k: number) => 1 - Math.pow(1 - k, 4);
const easeInOut = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

const onGlobe = ([lat, lon]: [number, number], r = R) => {
  const a = THREE.MathUtils.degToRad(lat);
  const o = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(
    r * Math.cos(a) * Math.cos(o),
    r * Math.sin(a),
    -r * Math.cos(a) * Math.sin(o)
  );
};

export interface HeroSceneHandle {
  start: () => void;
  stop: () => void;
  resize: () => void;
  point: (x: number, y: number) => void;
  dispose: () => void;
}

export async function createHeroScene(
  canvas: HTMLCanvasElement,
  onTooSlow: () => void
): Promise<HeroSceneHandle> {
  const land = await new THREE.ImageLoader().loadAsync(landUrl);
  await document.fonts.load("600 40px Poppins").catch(() => undefined);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = THREE.NeutralToneMapping;
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  camera.position.set(0, 0, 13.6);

  scene.environment = roomLight(renderer);
  const key = new THREE.DirectionalLight(0xfff1de, 2.1);
  key.position.set(-4, 6, 7);
  scene.add(key);
  const warm = new THREE.PointLight(AMBER, 26, 14, 1.8);
  warm.position.set(4.2, -2.4, 3.2);
  scene.add(warm);

  const { gloss, draw, slab, face, tube, glow, makeCap, makePlane } = createKit(renderer);

  const root = new THREE.Group();
  scene.add(root);
  const backGlow = glow(0x3f8ed0, 9.4, 0.42);
  backGlow.position.z = -2.5;
  scene.add(backGlow);

  // ---- globe
  const tilt = new THREE.Group();
  tilt.rotation.x = THREE.MathUtils.degToRad(33);
  const globe = new THREE.Group();
  tilt.add(globe);
  root.add(tilt);
  tilt.position.set(0.05, -0.12, 0);
  {
    const colour = draw(2048, 1024, (c, w, h) => {
      c.drawImage(land, 0, 0, w, h);
      const px = c.getImageData(0, 0, w, h);
      const sea = [18, 62, 108];
      const soil = [206, 226, 244];
      for (let i = 0; i < px.data.length; i += 4) {
        const k = px.data[i] / 255;
        for (let j = 0; j < 3; j++) px.data[i + j] = sea[j] + (soil[j] - sea[j]) * k;
      }
      c.putImageData(px, 0, 0);
    });
    const relief = draw(1024, 512, (c, w, h) => c.drawImage(land, 0, 0, w, h));
    relief.colorSpace = THREE.NoColorSpace;
    globe.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(R, 96, 64),
        gloss(0xffffff, { map: colour, bumpMap: relief, bumpScale: 5, roughness: 0.42, clearcoatRoughness: 0.09 })
      )
    );
    // thin blue air around the edge
    root.add(
      (() => {
        const air = new THREE.Mesh(
          new THREE.SphereGeometry(R * 1.045, 64, 48),
          new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
            vertexShader:
              "varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
            fragmentShader:
              "varying vec3 n;varying vec3 v;void main(){float k=pow(clamp(-dot(n,v)*2.6,0.,1.),1.6);gl_FragColor=vec4(.36,.68,1.,k*.75);}",
          })
        );
        air.position.copy(tilt.position);
        return air;
      })()
    );
  }

  // ---- pins, routes and name cards
  const from = onGlobe(ORIGIN);
  const pinMat = gloss(ORANGE, { emissive: ORANGE, emissiveIntensity: 0.55 });
  const makePin = (p: THREE.Vector3, size: number) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(size, 20, 16), pinMat));
    const h = glow(AMBER, size * 7, 0.5);
    g.add(h);
    g.position.copy(p);
    globe.add(g);
    return { g, h };
  };
  makePin(from, 0.045);
  const faint = new THREE.MeshBasicMaterial({ color: 0xffb765, transparent: true, opacity: 0.34 });
  const routes = DESTINATIONS.map(({ name, at }) => {
    const to = onGlobe(at);
    const angle = from.angleTo(to);
    const lift = 0.16 + angle * 0.34;
    const pts = Array.from({ length: 33 }, (_, i) => {
      const k = i / 32;
      const p = from.clone().multiplyScalar(Math.sin((1 - k) * angle))
        .add(to.clone().multiplyScalar(Math.sin(k * angle)))
        .normalize();
      return p.multiplyScalar(R + 0.02 + lift * Math.sin(Math.PI * k));
    });
    const curve = new THREE.CatmullRomCurve3(pts);
    globe.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.008, 6), faint));
    const lit = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 96, 0.02, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.78, 0.18), transparent: true })
    );
    globe.add(lit);
    const { g, h } = makePin(to, 0.055);

    const tex = draw(900, 176, (c, w, hh) => {
      c.font = "600 84px Poppins, sans-serif";
      const tw = c.measureText(name).width + 96;
      c.fillStyle = "#fff";
      c.beginPath();
      c.roundRect((w - tw) / 2, 12, tw, hh - 24, 34);
      c.fill();
      c.fillStyle = "#12304F";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(name, w / 2, hh / 2 + 7);
    });
    const card = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false })
    );
    card.center.set(0.5, -0.32);
    card.renderOrder = 10;
    g.add(card);
    return { curve, lit, pin: g, halo: h, card, count: lit.geometry.index!.count };
  });

  const plane = makePlane();
  globe.add(plane);

  const cap = makeCap();
  root.add(cap);

  // ---- passport
  const passport = new THREE.Group();
  {
    const cover = gloss(0x1f4f7d, { roughness: 0.4 });
    const w = 1.22;
    const h = 1.68;
    const front = slab(w, h, 0.05, 0.1, cover);
    front.position.z = 0.09;
    const rear = slab(w, h, 0.05, 0.1, cover);
    rear.position.z = -0.09;
    const pages = slab(w - 0.07, h - 0.08, 0.14, 0.07, gloss(0xf3f6fa, { clearcoat: 0.2, roughness: 0.7 }));
    pages.position.x = 0.015;
    const art = draw(732, 1008, (c, a, b) => {
      c.fillStyle = "#1F4F7D";
      c.fillRect(0, 0, a, b);
      c.strokeStyle = c.fillStyle = "#FFC56B";
      c.lineWidth = 11;
      const x = a / 2;
      const y = b * 0.44;
      const r = 150;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.moveTo(x - r, y);
      c.lineTo(x + r, y);
      c.moveTo(x, y - r);
      c.lineTo(x, y + r);
      c.stroke();
      c.beginPath();
      c.ellipse(x, y, r * 0.48, r, 0, 0, Math.PI * 2);
      c.stroke();
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(x, y + s * r * 1.02, r * 0.95, r * 0.5, 0, s > 0 ? Math.PI * 1.13 : Math.PI * 0.13, s > 0 ? Math.PI * 1.87 : Math.PI * 0.87);
        c.stroke();
      }
      c.textAlign = "center";
      c.font = "600 86px Poppins, sans-serif";
      c.letterSpacing = "6px";
      c.fillText("PASSPORT", x + 3, b * 0.19);
      c.lineWidth = 9;
      c.strokeRect(x - 52, b * 0.79, 104, 66);
      c.beginPath();
      c.arc(x, b * 0.79 + 33, 17, 0, Math.PI * 2);
      c.stroke();
    });
    const print = face(w - 0.05, h - 0.05, 0.08, gloss(0xffffff, { map: art, roughness: 0.4 }));
    print.position.z = 0.117;
    passport.add(front, rear, pages, print);
    root.add(passport);
  }

  // ---- everything that moves
  const target = new THREE.Vector2();
  const eased = new THREE.Vector2();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const basis = new THREE.Matrix4();

  const pose = (t: number) => {
    globe.rotation.y =
      THREE.MathUtils.degToRad(-90 + 36) + 0.13 * Math.sin((t - STILL_AT) * 0.18);
    root.rotation.set(eased.y * 0.12, eased.x * 0.2, 0);

    const drift = t - STILL_AT;
    cap.scale.setScalar(0.88);
    cap.position.set(-1.5, 1.86 + 0.07 * Math.sin(drift * 0.9), 1.5);
    cap.rotation.set(0.42 + 0.04 * Math.sin(drift * 0.7), 0.35 + 0.16 * Math.sin(drift * 0.5), 0.2);
    passport.scale.setScalar(0.88);
    passport.position.set(1.98, -1.72 + 0.07 * Math.sin(drift * 0.8 + 1.4), 1.6);
    passport.rotation.set(-0.14, -0.42 + 0.14 * Math.sin(drift * 0.55), -0.2 + 0.03 * Math.sin(drift * 0.7));

    const leg = Math.floor(t / LEG) % routes.length;
    const x = t % LEG;
    const go = easeInOut(span(x, 0.1, 3));
    routes.forEach((r, i) => {
      const on = i === leg;
      const gone = 1 - span(x, LEG - 0.5, LEG);
      r.lit.visible = on && go > 0.01;
      (r.lit.material as THREE.MeshBasicMaterial).opacity = gone;
      r.lit.geometry.setDrawRange(0, Math.floor((r.count * go) / 48) * 48);
      const land = on ? easeOut(span(x, 2.75, 3.25)) * gone : 0;
      r.pin.scale.setScalar(1 + 0.5 * land);
      r.halo.material.opacity = 0.45 + 0.5 * land;
      r.card.visible = land > 0.01;
      r.card.material.opacity = land;
      const s = 1.775 * (0.92 + 0.08 * land) / (1 + 0.5 * land);
      r.card.scale.set(s, (s * 176) / 900, 1);
    });

    const curve = routes[leg].curve;
    const k = clamp(go, 0.001, 0.999);
    curve.getPointAt(k, plane.position);
    curve.getTangentAt(k, ahead).normalize();
    up.copy(plane.position).normalize();
    side.crossVectors(up, ahead).normalize();
    up.crossVectors(ahead, side);
    basis.makeBasis(side, up, ahead);
    plane.quaternion.setFromRotationMatrix(basis);
    plane.position.addScaledVector(up, 0.06);
    const size = 0.32 * easeOut(span(x, 0.05, 0.5)) * (1 - span(x, 2.7, 3.05));
    plane.visible = size > 0.002;
    plane.scale.setScalar(Math.max(size, 0.001));
  };

  let clock = STILL_AT;
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    renderer.setSize(box.width, box.height, false);
    render(clock); // changing the size clears the picture, so draw again at once
  };
  const render = (t: number) => {
    pose(t);
    renderer.render(scene, camera);
  };

  // ---- loop, with a guard for slow phones: first draw fewer pixels, then go back to the still picture
  let frame = 0;
  let last = 0;
  let slow = 0;
  let seen = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const gap = last ? now - last : 16;
    last = now;
    clock += Math.min(gap, 50) / 1000;
    const pull = 1 - Math.exp(-gap / 220);
    eased.x += (target.x - eased.x) * pull;
    eased.y += (target.y - eased.y) * pull;
    render(clock);
    if (++seen > 20) slow += gap > 34 ? 1 : 0;
    if (seen >= 80) {
      if (slow > 36) {
        if (ratio > 1) {
          ratio = 1;
          renderer.setPixelRatio(ratio);
          resize();
        } else {
          stop();
          onTooSlow();
        }
      }
      seen = slow = 0;
    }
  };
  const start = () => {
    if (frame) return;
    last = 0;
    seen = slow = 0;
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  resize();
  if (import.meta.env.DEV) {
    // used once to save the still picture (src/assets/hero/still.webp) and to check single moments
    Object.assign(window, {
      heroFrame: (t: number, size = 1400) => {
        stop();
        eased.set(0, 0);
        renderer.setPixelRatio(1);
        renderer.setSize(size, size, false);
        render(t);
        return canvas.toDataURL("image/webp", 0.86);
      },
    });
  }

  return {
    start,
    stop,
    resize,
    point: (x, y) => target.set(x, y),
    dispose: () => {
      stop();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat()) {
          if (!x) continue;
          for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose();
          x.dispose();
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
