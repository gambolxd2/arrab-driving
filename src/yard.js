// ساحة التدريب ثلاثية الأبعاد. البناء: esbuild src/yard.js --bundle --minify --outfile=js/yard.js
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const OR = 0xff8a00, BLUE = 0x2459b8, RED = 0xd2102e;
const mat = (c, r = .5, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; return o; };
// مقطع جانبي (z,y) ممدود على العرض
function slab(pts, w, m, bevel = .06, arches = []) {
  const s = new T.Shape(); s.moveTo(...pts[0]);
  for (const p of pts.slice(1)) p === 'A' ? s.absarc(...arches.shift()) : p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p);
  const g = new T.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20 });
  g.translate(0, 0, -(w - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return mesh(g, m);
}
function bar(z1, y1, z2, y2, x, w, t, m) { const o = mesh(new T.BoxGeometry(w, t, Math.hypot(z2 - z1, y2 - y1)), m, x, (y1 + y2) / 2, (z1 + z2) / 2); o.rotation.x = -Math.atan2(y2 - y1, z2 - z1); return o; }
function car(tex) {
  const g = new T.Group(), b = new T.Group(); g.add(b);
  const paint = new T.MeshPhysicalMaterial({ color: OR, roughness: .42, clearcoat: .55, clearcoatRoughness: .18, envMapIntensity: .7 }), dark = mat(0x15181d, .55), glass = new T.MeshPhysicalMaterial({ color: 0x18222e, roughness: .06, clearcoat: 1 }), white = mat(0xffffff, .35), chrome = mat(0xc9ced4, .25, .8);
  b.add(slab([[-1.88, .33], [-1.66, .33], 'A', [.8, .33], 'A', [1.76, .33], [1.96, .36, 1.98, .6], [1.99, .84, 1.74, .9], [1.3, 1, .92, 1.05], [-1.66, 1.1], [-1.96, 1.08, -1.97, .84], [-1.98, .4, -1.88, .33]], 1.72, paint, .08, [[-1.24, .33, .42, Math.PI, 0, true], [1.22, .33, .42, Math.PI, 0, true]]));
  b.add(mesh(new T.BoxGeometry(1.5, .3, 3.5), dark, 0, .42, 0));
  b.add(slab([[1, 1.02], [.36, 1.5], [-1.2, 1.54], [-1.74, 1.04]], 1.46, glass, .07));
  b.add(slab([[.42, 1.52], [.1, 1.6, -.4, 1.61], [-1.1, 1.62, -1.34, 1.55], [-1.3, 1.5], [.4, 1.49]], 1.5, paint, .05));
  for (const x of [-.735, .735]) {
    b.add(bar(1.02, 1.03, .38, 1.52, x, .07, .08, paint), bar(-1.24, 1.55, -1.8, 1.04, x, .08, .2, paint), bar(-.32, 1.04, -.38, 1.54, x * 1.015, .05, .09, dark), bar(.98, 1.07, -1.7, 1.12, x * 1.08, .05, .05, dark));
    const s = Math.sign(x), mir = mesh(new RoundedBoxGeometry(.2, .16, .13, 3, .05), white, s * .98, 1.16, .74); b.add(mir);
    for (const z of [.02, -.98]) b.add(mesh(new RoundedBoxGeometry(.04, .05, .2, 2, .018), white, s * .872, .95, z));
    for (const z of [.86, -.36, -1.2]) b.add(mesh(new T.BoxGeometry(.012, .56, .014), mat(0xb96a05), s * .861, .74, z, false));
    const st = mesh(new T.PlaneGeometry(.92, .44), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 }), s * .869, .68, .27, false); st.rotation.y = s * Math.PI / 2; b.add(st);
    const hl = mesh(new RoundedBoxGeometry(.42, .15, .16, 4, .06), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d0, emissiveIntensity: .55, roughness: .2 }), s * .56, .79, 1.945); hl.rotation.y = s * .28; hl.name = 'light'; b.add(hl);
    b.add(mesh(new RoundedBoxGeometry(.3, .24, .1, 3, .04), mat(0xb3101f, .3, 0, { emissive: 0x7a0710 }), s * .66, .84, -1.95));
    const str = bar(1.74, .985, .96, 1.137, s * .2, .15, .012, white); str.castShadow = false; b.add(str);
  }
  b.add(mesh(new RoundedBoxGeometry(1.05, .2, .1, 3, .04), dark, 0, .52, 2.03), mesh(new RoundedBoxGeometry(.5, .13, .03, 2, .01), white, 0, .52, 2.09), mesh(new RoundedBoxGeometry(.5, .13, .03, 2, .01), white, 0, .62, -2.04));
  const tri = new T.Shape(); tri.moveTo(-.2, 0); tri.lineTo(.2, 0); tri.lineTo(0, .32); const tg = new T.ExtrudeGeometry(tri, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .01 });
  b.add(mesh(tg, mat(RED), 0, 1.66, -.42)); const t2 = mesh(tg, white, 0, 1.7, -.4); t2.scale.set(.6, .6, 1.3); b.add(t2);
  const wheels = [], spin = [];
  for (const [x, z] of [[-.76, 1.22], [.76, 1.22], [-.76, -1.24], [.76, -1.24]]) {
    const w = new T.Group(), r = new T.Group(); w.position.set(x, .35, z); w.add(r);
    const ty = mesh(new T.CylinderGeometry(.35, .35, .23, 32), mat(0x16181b, .85)); ty.rotation.z = Math.PI / 2; const rim = mesh(new T.CylinderGeometry(.23, .23, .245, 28), dark); rim.rotation.z = Math.PI / 2; r.add(ty, rim);
    for (let i = 0; i < 5; i++) { const p = new T.Group(); p.rotation.x = i * Math.PI * .4; p.add(mesh(new T.BoxGeometry(.262, .2, .06), chrome, 0, .11, 0, false)); r.add(p); }
    g.add(w); if (z > 0) wheels.push(w); spin.push(r);
  }
  g.userData = { body: b, front: wheels, spin }; return g;
}
function label(txt, w, h, size, color = '#fff') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.font = `700 ${size}px Readex, Tahoma`; x.fillText(txt, w / 2, h / 2); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return t;
}
export async function init(cv, { bays, onArrive, onPick }) {
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05;
  const G = innerWidth / innerHeight < 1.05 ? .74 : 1, S = new T.Scene(), C = new T.PerspectiveCamera(34, 1, .1, 120), pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .55; S.fog = new T.Fog(BLUE, 22, 48);
  const sun = new T.DirectionalLight(0xfff4e4, 2.15); sun.position.set(-7, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 34 }); sun.shadow.radius = 4; sun.shadow.bias = -.0004; S.add(sun, new T.HemisphereLight(0xdfeaff, 0x24519f, .8));
  const LD = new T.TextureLoader(), load = u => LD.loadAsync(u).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; });
  const [st, sg, stop] = await Promise.all([load('media/sticker.webp'), load('media/sign.webp'), load('img/p_stop.webp'), document.fonts.load('700 80px Readex', 'عادي').catch(() => 0)]);
  const ground = mesh(new T.PlaneGeometry(160, 120), mat(BLUE, .95), 0, 0, 0, false); ground.rotation.x = -Math.PI / 2; S.add(ground);
  const line = mat(0xffffff, .8), flat = (w, d, x, z, m = line, y = .012) => { const o = mesh(new T.PlaneGeometry(w, d), m, x, y, z, false); o.rotation.x = -Math.PI / 2; S.add(o); return o; };
  const X = [4.1 * G, 0, -4.1 * G], pads = [];
  X.forEach((x, i) => { const p = flat(3.7 * G, 5.2, x, -3.2, new T.MeshStandardMaterial({ color: 0x1c4a9e, roughness: .95 }), .006); p.userData.bay = i; pads.push(p); flat(3.8 * G, .12, x, -5.85);
    const l = flat(3.5 * G, 1.4 * G, x, .35, new T.MeshStandardMaterial({ map: label(bays[i].n, 700, 280, bays[i].n.length > 6 ? 128 : 168), transparent: true, roughness: .8 }), .014); l.userData.bay = i; pads.push(l); const wb = mesh(new RoundedBoxGeometry(1.9 * G, .16, .22, 2, .05), mat(0xf2c230), x, .08, -5.35); S.add(wb); });
  for (const x of [6.05, 2.05, -2.05, -6.05]) flat(.12, 5.3, x * G, -3.2);
  for (let i = -7; i <= 7; i++) flat(1.1, .1, i * 2.2, 5.7);
  // اليافطة الحقيقية على سور
  const wall = mesh(new RoundedBoxGeometry(13.6 * G, .9, .4, 3, .08), mat(0xf3f5f8, .9), 0, .45, -7.4); S.add(wall);
  const bb = new T.Group(); S.add(bb); bb.scale.setScalar(G < 1 ? .94 : 1); bb.position.z = G < 1 ? -.45 : 0; for (const x of [-3.7, 3.7]) bb.add(mesh(new T.CylinderGeometry(.09, .09, 4.4, 12), mat(0x2f8f5b), x, 2.2, -7.9));
  bb.add(mesh(new RoundedBoxGeometry(8.9, 3.28, .18, 3, .05), mat(0xffffff), 0, 3.05, -7.9)); bb.add(mesh(new T.PlaneGeometry(8.6, 3.12), new T.MeshBasicMaterial({ map: sg, toneMapped: false }), 0, 3.05, -7.78, false));
  // شاخصة قف
  { const p = new T.Group(); p.add(mesh(new T.CylinderGeometry(.05, .05, 2.3, 10), mat(0xdfe4ea, .4, .5), 0, 1.15, 0)); const o = mesh(new T.CircleGeometry(.5, 8, Math.PI / 8), new T.MeshStandardMaterial({ map: stop, roughness: .5 }), 0, 2.4, .06); p.add(o); const bk = mesh(new T.CylinderGeometry(.53, .53, .05, 8, 1, false, Math.PI / 8), mat(0xffffff)); bk.rotation.x = Math.PI / 2; bk.position.set(0, 2.4, .02); p.add(bk); p.position.set(-7.4 * G, 0, -1.6); p.rotation.y = .35; S.add(p); }
  const cones = [], cg = new T.CylinderGeometry(.05, .22, .72, 20), bg = new RoundedBoxGeometry(.56, .06, .56, 2, .02), ring = new T.CylinderGeometry(.105, .15, .17, 20);
  for (const [x, z] of [[7.2, 1.6], [7.2, -.8], [7.2, -3.2], [-7.4, .6], [-6.7, 3.9], [-3.4, 4.4], [0, 4.7], [3.4, 4.4], [6.4, 3.9]]) { const c = new T.Group(); c.add(mesh(cg, mat(0xf0382b, .55), 0, .42, 0), mesh(bg, mat(0xf0382b, .6), 0, .03, 0), mesh(ring, mat(0xffffff, .5), 0, .44, 0)); c.position.set(x * G, 0, z); c.userData = { cone: 1, t: 0, d: 0, ax: 0 }; cones.push(c); S.add(c); }
  const K = car(st); K.position.set(0, 0, 2.4); K.rotation.y = -Math.PI / 2 + .5; S.add(K);
  // القيادة: لقدّام بمحاذاة الموقف، وبعدها رجوع لجوّا
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let job = null, sel = -1, hov = -1, tx = 0, ty = 0, ox = 0, oy = 0, foc = 0, focT = 0, fx = 0, run = true, last = 0, flash = 0;
  const seg = (a, da, b, db, k) => { const L = a.distanceTo(b) * k; return new T.CubicBezierCurve3(a.clone(), a.clone().addScaledVector(da, L), b.clone().addScaledVector(db, -L), b.clone()); };
  const V = (x, z) => new T.Vector3(x, 0, z);
  function park(i, quick) {
    if (i === sel && !job) return onArrive(i); const from = sel; sel = i; focT = 1; const end = V(X[i], -3.1);
    if (calm || quick) { K.position.copy(end); K.rotation.y = 0; job = null; return onArrive(i); }
    const h = K.rotation.y, a = K.position.clone(), hd = V(Math.sin(h), Math.cos(h)); let s = from < 0 ? (Math.abs(X[i]) < .1 ? -1 : Math.sign(X[i] - a.x)) : Math.sign(X[i] - X[from]);
    const q = V(X[i] + s * 2.5, 2.5), d1 = V(s, 0), A = seg(a, hd, q, d1, .42), Bc = seg(q, V(-s, 0), end, V(0, -1), .48); job = { p: [[A, 1], [Bc, -1]], i: 0, t: 0, len: [A.getLength(), Bc.getLength()] };
  }
  const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, U = K.userData, tan = new T.Vector3(), prev = new T.Vector3(); let steer = 0, pitch = 0;
  function drive(dt) {
    if (job) { const [c, dir] = job.p[job.i], L = job.len[job.i]; job.t = Math.min(1, job.t + dt / (.55 + L * .2)); const u = ease(job.t); prev.copy(K.position); c.getPointAt(u, K.position); c.getTangentAt(u, tan); const h = Math.atan2(tan.x * dir, tan.z * dir); let dh = h - K.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); K.rotation.y += dh;
      const mv = prev.distanceTo(K.position); U.spin.forEach(w => w.rotation.x += mv * dir / .35); const want = mv > .002 ? T.MathUtils.clamp(dh / mv * 1.9 * dir, -.6, .6) : 0; steer += (want - steer) * .2; pitch += ((job.t > .8 ? .022 : -.012) * dir - pitch) * .08;
      for (const o of cones) if (!o.userData.d && o.position.distanceTo(K.position) < 1.15) knock(o);
      if (job.t === 1) { if (job.i === 0) { job.i = 1; job.t = 0; } else { job = null; K.rotation.y = 0; flash = 1; onArrive(sel); } } } else { steer *= .9; pitch *= .88; }
    U.front.forEach(w => w.rotation.y = steer); U.body.rotation.x = pitch;
  }
  const knock = c => { const u = c.userData; u.d = 1; u.t = 0; u.ax = Math.atan2(c.position.x - K.position.x, c.position.z - K.position.z) || .5; };
  const ray = new T.Raycaster(), pt = new T.Vector2(), hit = e => { const r = cv.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(pt, C); const h = ray.intersectObjects([...pads, ...cones, K], true)[0]; if (!h) return null; let o = h.object; if (o.userData.bay !== undefined) return ['bay', o.userData.bay]; while (o.parent && o !== K && !o.userData.cone) o = o.parent; return o === K ? ['car'] : ['cone', o]; };
  const wrap = cv.parentElement; wrap.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; if (e.target !== cv) return; const h = hit(e); hov = h && h[0] === 'bay' ? h[1] : -1; cv.style.cursor = h ? 'pointer' : ''; }); wrap.addEventListener('pointerleave', () => { tx = ty = 0; hov = -1; });
  let au; const horn = () => { try { au = au || new AudioContext(); const g = au.createGain(), n = au.currentTime; g.gain.setValueAtTime(.0001, n); for (const [a, b] of [[0, .1], [.16, .3]]) { g.gain.exponentialRampToValueAtTime(.09, n + a + .015); g.gain.setValueAtTime(.09, n + b - .03); g.gain.exponentialRampToValueAtTime(.0001, n + b); } g.connect(au.destination); for (const f of [415, 523]) { const o = au.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(g); o.start(n); o.stop(n + .35); } } catch (e) { } };
  cv.addEventListener('click', e => { const h = hit(e); if (!h) return; if (h[0] === 'bay') onPick(h[1]); else if (h[0] === 'car') { flash = 1; horn(); } else knock(h[1]); });
  const lights = []; K.traverse(o => { if (o.name === 'light') lights.push(o.material); });
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.setSize(w, h, false); C.aspect = w / h; if (w / h > 1.1) C.setViewOffset(w, h, w * .175, 0, w, h); else C.setViewOffset(w, h, 0, h * .035, w, h); C.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(cv); size();
  new IntersectionObserver(e => { run = e[0].isIntersecting; }).observe(cv);
  const look = new T.Vector3();
  function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!run || document.hidden || !cv.clientWidth) return;
    drive(dt); foc += (focT - foc) * (1 - Math.exp(-dt * 1.6)); fx += ((sel < 0 ? 0 : X[sel]) - fx) * (1 - Math.exp(-dt * 1.8)); ox += (tx - ox) * .05; oy += (ty - oy) * .05;
    const n = C.aspect < 1.05, D = n ? 14.6 / C.aspect : Math.max(19, 34 / C.aspect), f = foc * (n ? .3 : .13); S.fog.near = D + 5; S.fog.far = D + 36;
    C.position.set(fx * foc * (n ? .6 : .22) + ox * 5, (n ? 15 : 8.6) * (1 - f * (n ? .9 : .55)) - oy * 1.6, D * (1 - f) - 1.4); look.set(fx * foc * (n ? .8 : .24), n ? .5 + foc * .2 : .5, -2.2 - foc * .3); C.lookAt(look);
    pads.forEach(p => { if (p.geometry.parameters.height > 3) { const on = p.userData.bay === hov || p.userData.bay === sel; p.material.color.lerp(new T.Color(p.userData.bay === sel ? 0x3f7be6 : on ? 0x3468cb : 0x1c4a9e), .12); } });
    for (const c of cones) { const u = c.userData; if (!u.d) continue; u.t += dt; const k = Math.min(1, u.t / .45), b = 1 - (1 - k) ** 3, back = u.t > 2.6 ? Math.min(1, (u.t - 2.6) / .5) : 0; c.rotation.set(0, 0, 0); c.rotateOnAxis(new T.Vector3(Math.cos(u.ax), 0, -Math.sin(u.ax)), (1.38 * b + .12 * Math.sin(Math.min(1, u.t / 1.1) * 12) * (1 - Math.min(1, u.t / 1.1))) * (1 - back)); c.position.y = .16 * b * (1 - back); if (back === 1) u.d = 0; }
    flash = Math.max(0, flash - dt * 1.1); lights.forEach(m => m.emissiveIntensity = .55 + (flash > 0 && Math.floor(flash * 6) % 2 === 0 ? 3.2 : 0)); R.render(S, C); }
  requestAnimationFrame(frame);
  return { park, reset() { focT = 0; } };
}
