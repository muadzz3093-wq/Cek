import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { RoundedBoxGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js';

const mount = document.querySelector('#stage');
const message = document.querySelector('#message');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aa9b5);
scene.fog = new THREE.Fog(0x9aa9b5, 13, 25);

const camera = new THREE.PerspectiveCamera(32, 9 / 16, 0.1, 100);
camera.position.set(0, 3.15, 10.8);
camera.lookAt(0, 1.8, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(mount.clientWidth, mount.clientHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xfff4e7, 0x667080, 2.1));
const key = new THREE.DirectionalLight(0xffe2c1, 3.1);
key.position.set(-4, 8, 6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
scene.add(key);
const fill = new THREE.DirectionalLight(0xb8d8ff, 1.4);
fill.position.set(5, 4, 3);
scene.add(fill);
const rim = new THREE.PointLight(0xffa66f, 55, 12);
rim.position.set(0, 4, -3);
scene.add(rim);

const material = (color, roughness = 0.78, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
function part(parent, w, h, d, color, x, y, z, radius = 0.035, options = {}) {
  const geo = radius > 0
    ? new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 3, h / 3, d / 3))
    : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, typeof color === 'number' ? material(color) : color);
  mesh.position.set(x, y, z);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function sphere(parent, color, x, y, z, sx, sy, sz) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), material(color));
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
function spike(parent, color, x, y, z, radius, height, rx, rz) {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 7), material(color));
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, 0, rz);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

// Warm, polished creator-room set: the palette follows Roy and Raka.
part(scene, 12, 0.22, 10, 0x88796d, 0, -0.12, -1, 0.02);
part(scene, 12, 7, 0.22, 0xd9d0c2, 0, 3.35, -5.2, 0.02);
part(scene, 0.22, 7, 10, 0xb9c7cd, -6, 3.35, -1, 0.02);
part(scene, 0.22, 7, 10, 0xb9c7cd, 6, 3.35, -1, 0.02);
// Warm wall panels and window behind the characters.
part(scene, 2.7, 2.1, 0.08, 0x8fb5c8, -3.5, 3.55, -5.02, 0.025);
part(scene, 2.82, 0.09, 0.12, 0xf0e5d4, -3.5, 3.55, -4.94, 0.02);
part(scene, 0.09, 2.15, 0.12, 0xf0e5d4, -3.5, 3.55, -4.94, 0.02);
part(scene, 0.09, 2.15, 0.12, 0xf0e5d4, -3.5, 3.55, -4.94, 0.02);
part(scene, 0.07, 2.0, 0.14, 0xf0e5d4, -3.5, 3.55, -4.86, 0.01);
part(scene, 2.6, 0.07, 0.14, 0xf0e5d4, -3.5, 3.55, -4.86, 0.01);
part(scene, 0.07, 2.0, 0.14, 0xf0e5d4, -3.5, 3.55, -4.86, 0.01);
// Baseboard and framed wall art.
part(scene, 11.8, 0.18, 0.12, 0x78685d, 0, 0.12, -5.03, 0.02);
part(scene, 1.05, 1.35, 0.09, 0x594b43, 3.6, 3.65, -5.02, 0.025);
part(scene, 0.88, 1.18, 0.04, 0xd7a06f, 3.6, 3.65, -4.95, 0.02);
part(scene, 0.72, 0.12, 0.12, 0x4e3d34, 0, 0.02, 1.0, 0.02);

// Desk and details, scaled to the more detailed avatars.
part(scene, 3.9, 0.18, 1.25, 0x80543b, 0, 1.18, 0.0, 0.06);
for (const x of [-1.62, 1.62]) {
  part(scene, 0.16, 1.15, 0.18, 0x563b2e, x, 0.56, -0.02, 0.035);
  part(scene, 0.16, 1.15, 0.18, 0x563b2e, x, 0.56, 0.48, 0.035);
}
part(scene, 0.64, 0.07, 0.42, 0x252b35, 0.58, 1.31, -0.12, 0.06);
part(scene, 0.58, 0.025, 0.36, 0x77c5e4, 0.58, 1.36, -0.12, 0.025);
part(scene, 0.34, 0.025, 0.24, 0xe7d6b8, -0.95, 1.29, -0.15, 0.015);
part(scene, 0.08, 0.025, 0.08, 0xc77a43, -0.95, 1.31, -0.15, 0.01);

function makeFace(head, style) {
  const eyeWhite = material(0xfff8ed, 0.45);
  const pupil = material(style === 'roy' ? 0x211b1c : 0x171d24, 0.28);
  const dark = material(0x251b1a);
  const eyes = [], brows = [];
  for (const x of [-0.19, 0.19]) {
    const eye = part(head, 0.19, style === 'roy' ? 0.105 : 0.18, 0.055, eyeWhite, x, -0.045, 0.365, 0.045);
    const iris = sphere(head, style === 'roy' ? 0x211b1c : 0x101820, x, -0.05, 0.405, 0.052, style === 'roy' ? 0.052 : 0.075, 0.022);
    sphere(head, 0xffffff, x - 0.014, -0.025, 0.425, 0.014, 0.018, 0.009);
    const brow = part(head, 0.19, 0.045, 0.045, dark, x, 0.105, 0.37, 0.018);
    brows.push(brow);
    eyes.push({ eye, iris });
  }
  const mouth = part(head, style === 'roy' ? 0.19 : 0.23, 0.035, 0.035, 0x58312d, 0, -0.265, 0.375, 0.015);
  if (style === 'raka') {
    // A small curved-looking smile made from a dark rounded bar.
    mouth.position.y = -0.265;
  }
  return { eyes, brows, mouth };
}

function makeCharacter({ name, x, skin, outfit, pants, hair, kind }) {
  const root = new THREE.Group();
  root.position.set(x, 0, 0.12);
  scene.add(root);

  const torso = new THREE.Group();
  torso.position.set(0, 1.43, 0);
  root.add(torso);
  part(torso, 0.88, 0.92, 0.48, outfit, 0, 0, 0, 0.12);

  // Neck and large rounded Roblox-inspired head.
  part(root, 0.25, 0.18, 0.25, skin, 0, 1.97, 0, 0.045);
  const head = new THREE.Group();
  head.position.set(0, 2.53, 0);
  root.add(head);
  part(head, 0.79, 0.78, 0.70, skin, 0, 0, 0, 0.13);
  const face = makeFace(head, kind);

  if (kind === 'roy') {
    // Thick, layered messy black hair with long pointed fringe.
    part(head, 0.84, 0.28, 0.76, 0x17171b, 0, 0.34, -0.015, 0.12);
    for (const p of [
      [-0.31,0.39,0.08,0.17,0.52],[-0.12,0.46,0.02,0.18,0.58],
      [0.10,0.45,-0.02,0.19,0.57],[0.30,0.38,0.04,0.17,0.49],
      [-0.38,0.25,0.12,0.16,0.43],[0.38,0.25,0.10,0.15,0.42],
      [-0.22,0.16,0.32,0.14,0.38],[0.03,0.18,0.34,0.16,0.42],
      [0.23,0.19,0.31,0.14,0.36],[-0.02,0.30,0.39,0.13,0.40]
    ]) {
      const [hx,hy,hz,r,h] = p;
      spike(head, 0x17171b, hx, hy, hz, r, h, -0.28, hx * 0.8);
    }
    // Hoodie details: hood, drawstrings, kangaroo pocket and subtle seams.
    part(torso, 0.78, 0.38, 0.22, 0x111318, 0, 0.30, -0.25, 0.10);
    for (const sx of [-0.13, 0.13]) {
      part(torso, 0.025, 0.30, 0.025, 0xc9cbd0, sx, -0.06, 0.253, 0.01);
      sphere(torso, 0xbfc4cc, sx, -0.22, 0.26, 0.025, 0.025, 0.02);
    }
    part(torso, 0.52, 0.22, 0.035, 0x171a20, 0, -0.28, 0.245, 0.04);
    part(torso, 0.055, 0.16, 0.025, 0x9a9da5, -0.30, 0.02, 0.254, 0.015);
    part(torso, 0.055, 0.16, 0.025, 0x9a9da5, 0.30, 0.02, 0.254, 0.015);
  } else {
    // Brown spiky hair, swept fringe, and side tufts.
    part(head, 0.84, 0.24, 0.76, 0x34251f, 0, 0.35, -0.02, 0.11);
    for (const p of [
      [-0.31,0.39,0.04,0.15,0.48],[-0.12,0.48,0.02,0.17,0.57],
      [0.10,0.46,-0.02,0.17,0.54],[0.30,0.38,0.02,0.15,0.46],
      [-0.35,0.25,0.13,0.13,0.39],[0.34,0.25,0.13,0.13,0.39],
      [-0.20,0.17,0.32,0.13,0.36],[0.02,0.20,0.34,0.15,0.40],
      [0.22,0.18,0.30,0.13,0.35]
    ]) {
      const [hx,hy,hz,r,h] = p;
      spike(head, 0x3a2922, hx, hy, hz, r, h, -0.25, hx * 0.75);
    }
    // White undershirt and orange plaid overshirt.
    part(torso, 0.34, 0.82, 0.035, 0xf3eee5, 0, -0.02, 0.255, 0.025);
    for (const sx of [-0.30, -0.15, 0.15, 0.30]) {
      part(torso, 0.025, 0.86, 0.018, 0x653b2b, sx, 0, 0.255, 0.008);
    }
    for (const sy of [-0.29, -0.03, 0.25]) {
      part(torso, 0.84, 0.028, 0.02, 0x653b2b, 0, sy, 0.258, 0.008);
    }
    part(torso, 0.22, 0.18, 0.035, 0xb9673c, -0.25, 0.20, 0.27, 0.025);
    part(torso, 0.22, 0.18, 0.035, 0xb9673c, 0.25, 0.20, 0.27, 0.025);
    for (const sy of [0.24, 0.04, -0.16]) sphere(torso, 0x302a28, 0.0, sy, 0.29, 0.025, 0.025, 0.015);
  }

  const arms = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.56, 1.77, 0);
    root.add(pivot);
    part(pivot, 0.32, 0.70, 0.40, outfit, 0, -0.32, 0, 0.09);
    part(pivot, 0.32, 0.23, 0.38, skin, 0, -0.77, 0.015, 0.08);
    arms.push(pivot);
  }

  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.23, 0.98, 0);
    root.add(pivot);
    part(pivot, 0.37, 0.94, 0.43, pants, 0, -0.43, 0, 0.075);
    if (kind === 'roy') {
      part(pivot, 0.38, 0.25, 0.045, 0x17191f, 0, -0.31, 0.235, 0.025);
    } else {
      part(pivot, 0.38, 0.045, 0.025, 0x7890a8, 0, -0.80, 0.225, 0.01);
    }
    const shoeColor = kind === 'roy' ? 0xf0eee9 : 0x17191f;
    part(pivot, 0.43, 0.22, 0.62, shoeColor, 0, -0.94, 0.10, 0.075);
    if (kind === 'roy') {
      part(pivot, 0.43, 0.055, 0.62, 0xd8d5d0, 0, -1.035, 0.10, 0.025);
      part(pivot, 0.24, 0.035, 0.025, 0xbfc3c8, 0, -0.91, 0.42, 0.01);
    } else {
      part(pivot, 0.17, 0.15, 0.025, 0xe56b28, -0.12, -0.94, 0.42, 0.02);
      part(pivot, 0.17, 0.15, 0.025, 0xe56b28, 0.12, -0.94, 0.42, 0.02);
      part(pivot, 0.43, 0.05, 0.62, 0xe7e3dc, 0, -1.045, 0.10, 0.025);
    }
    legs.push(pivot);
  }
  return { name, root, head, torso, arms, legs, face };
}

const roy = makeCharacter({
  name: 'Roy', x: -1.18, skin: 0xf0c49f, outfit: 0x17191e,
  pants: 0x17191e, hair: 0x17171b, kind: 'roy'
});
const raka = makeCharacter({
  name: 'Raka', x: 1.18, skin: 0xf0b98f, outfit: 0xd66b2c,
  pants: 0x526a83, hair: 0x3a2922, kind: 'raka'
});

function setExpression(character, type) {
  const { eyes, brows, mouth } = character.face;
  const presets = {
    neutral: { eyeY: 0, eyeH: 1, browY: 0, browRot: 0, mouthY: 0, mouthH: 1, mouthW: 1 },
    surprised: { eyeY: -0.005, eyeH: 1.45, browY: 0.09, browRot: 0, mouthY: -0.02, mouthH: 2.7, mouthW: 0.65 },
    annoyed: { eyeY: -0.015, eyeH: 0.78, browY: -0.035, browRot: 0.16, mouthY: -0.02, mouthH: 0.8, mouthW: 1.1 },
    happy: { eyeY: -0.01, eyeH: 0.85, browY: 0.015, browRot: 0, mouthY: -0.015, mouthH: 1.7, mouthW: 1.1 }
  };
  const p = presets[type] || presets.neutral;
  eyes.forEach(({ eye, iris }) => {
    eye.scale.y = p.eyeH;
    eye.position.y = -0.045 + p.eyeY;
    iris.position.y = -0.05 + p.eyeY;
  });
  brows.forEach((b, i) => {
    b.position.y = 0.105 + p.browY;
    b.rotation.z = i === 0 ? p.browRot : -p.browRot;
  });
  mouth.scale.set(p.mouthW, p.mouthH, 1);
  mouth.position.y = -0.265 + p.mouthY;
}
setExpression(roy, 'neutral');
setExpression(raka, 'happy');

const clock = new THREE.Clock();
let playing = false, elapsed = 0, panic = 0.6, speed = 1, zoom = 1;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playing) elapsed += dt * speed;
  const t = elapsed;
  raka.root.position.y = playing ? Math.abs(Math.sin(t * 8)) * panic * 0.12 : 0;
  raka.root.rotation.z = playing ? Math.sin(t * 8) * panic * 0.075 : 0;
  raka.head.rotation.z = playing ? Math.sin(t * 11) * panic * 0.055 : 0;
  raka.arms[0].rotation.z = playing ? Math.sin(t * 9) * panic * 0.28 : 0;
  raka.arms[1].rotation.z = playing ? -Math.sin(t * 9) * panic * 0.28 : 0;
  roy.root.rotation.y = playing ? Math.sin(t * 1.2) * 0.055 : 0;
  roy.head.rotation.y = playing ? Math.sin(t * 1.2) * 0.035 : 0;
  camera.position.z = 10.8 / zoom;
  camera.lookAt(0, 1.82, 0);
  renderer.render(scene, camera);
}
frame();

document.querySelector('#playBtn').onclick = () => {
  playing = !playing;
  document.querySelector('#playBtn').textContent = playing ? 'Ⅱ Jeda' : '▶ Putar';
  message.textContent = playing ? 'Animasi Roy dan Raka sedang berjalan.' : 'Animasi dijeda.';
};
document.querySelector('#resetBtn').onclick = () => {
  elapsed = 0; playing = false;
  document.querySelector('#playBtn').textContent = '▶ Putar';
  raka.root.position.y = 0; raka.root.rotation.set(0, 0, 0);
  raka.head.rotation.set(0, 0, 0);
  raka.arms.forEach(a => a.rotation.set(0, 0, 0));
  message.textContent = 'Adegan diulang.';
};
document.querySelector('#zoom').oninput = e => {
  zoom = Number(e.target.value);
  document.querySelector('#zoomValue').textContent = zoom.toFixed(2) + '×';
};
document.querySelector('#panic').oninput = e => {
  panic = Number(e.target.value) / 100;
  document.querySelector('#panicValue').textContent = e.target.value + '%';
};
document.querySelector('#speed').oninput = e => {
  speed = Number(e.target.value);
  document.querySelector('#speedValue').textContent = speed.toFixed(1) + '×';
};
document.querySelector('#recordBtn').onclick = () => {
  if (!HTMLCanvasElement.prototype.captureStream || !window.MediaRecorder) {
    message.textContent = 'Browser ini belum mendukung perekaman canvas.'; return;
  }
  const stream = renderer.domElement.captureStream(30);
  let mime = 'video/webm;codecs=vp9';
  if (!MediaRecorder.isTypeSupported(mime)) mime = 'video/webm';
  const chunks = [];
  let recorder;
  try { recorder = new MediaRecorder(stream, { mimeType: mime }); }
  catch (e) { message.textContent = 'Perekaman tidak tersedia: ' + e.message; return; }
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'roy-raka-preview.webm'; a.click();
    URL.revokeObjectURL(url);
    message.textContent = 'Rekaman selesai dan diunduh.';
  };
  recorder.start();
  message.textContent = 'Merekam selama 10 detik...';
  const wasPlaying = playing; playing = true;
  setTimeout(() => { recorder.stop(); playing = wasPlaying; }, 10000);
};

window.addEventListener('resize', () => {
  renderer.setSize(mount.clientWidth, mount.clientHeight, false);
});
