import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.querySelector('#stage');
const message = document.querySelector('#message');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db2c8);

const camera = new THREE.PerspectiveCamera(35, 9 / 16, 0.1, 100);
camera.position.set(0, 3.0, 11.8);
camera.lookAt(0, 1.65, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(mount.clientWidth, mount.clientHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x566174, 2.0));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(-4, 8, 6);
key.castShadow = true;
scene.add(key);

const mat = (color, roughness = 0.82) => new THREE.MeshStandardMaterial({ color, roughness });
function box(w, h, d, color, x, y, z, parent = scene, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (options.rotation) mesh.rotation.set(...options.rotation);
  parent.add(mesh);
  return mesh;
}

// Simple studio set
box(8, 0.2, 7, 0x8a796c, 0, 0, 0);
box(8, 5, 0.2, 0xd7d2c7, 0, 2.5, -3.5);
box(0.2, 5, 7, 0xb8c4d1, -4, 2.5, 0);
box(0.2, 5, 7, 0xb8c4d1, 4, 2.5, 0);
box(2.6, 0.16, 1.2, 0x8a5b3d, 0, 1.65, -0.1);
for (const x of [-1.05, 1.05]) for (const z of [-0.48, 0.48]) box(0.12, 1.65, 0.12, 0x65452f, x, 0.82, z);
box(0.45, 0.08, 0.75, 0x1b2432, 0.15, 1.78, -0.08);
box(0.39, 0.025, 0.67, 0x78b8d8, 0.15, 1.83, -0.08);

function makeFace(group, skin, expression = 'neutral') {
  // Face pieces sit on the front (+Z) of a classic block head.
  const eyeWhite = mat(0xffffff);
  const pupil = mat(0x171717);
  const dark = mat(0x211d1b);
  const mouthMat = mat(0x542d2a);
  const eyes = [];
  const brows = [];
  for (const ex of [-0.19, 0.19]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.14, 0.035), eyeWhite);
    eye.position.set(ex, 2.72, 0.427);
    group.add(eye);
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.075, 0.018), pupil);
    dot.position.set(ex, 2.715, 0.451);
    group.add(dot);
    eyes.push({ eye, dot });
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.035), dark);
    brow.position.set(ex, 2.88, 0.43);
    group.add(brow);
    brows.push(brow);
  }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.035, 0.025), mouthMat);
  mouth.position.set(0, 2.51, 0.433);
  group.add(mouth);
  return { eyes, brows, mouth };
}

function makeCharacter({ name, x, skin, outfit, pants, hair, kind }) {
  const root = new THREE.Group();
  root.position.x = x;
  scene.add(root);

  // Classic block-avatar proportions: square head, rectangular torso, block limbs.
  const torso = new THREE.Group();
  torso.position.set(0, 1.48, 0);
  root.add(torso);
  box(0.92, 0.88, 0.48, outfit, 0, 0, 0, torso);

  const head = new THREE.Group();
  head.position.set(0, 2.57, 0);
  root.add(head);
  box(0.78, 0.78, 0.72, skin, 0, 0, 0, head);
  // Move facial features relative to head group.
  const face = makeFace(head, skin);
  for (const item of [...face.eyes, ...face.brows, face.mouth]) {
    if (item.eye) { item.eye.position.y -= 2.57; item.eye.position.z -= 0; item.dot.position.y -= 2.57; }
    else if (item.position) item.position.y -= 2.57;
  }

  // Hair cap and chunky front fringe
  if (kind === 'roy') {
    box(0.82, 0.20, 0.76, hair, 0, 0.43, -0.01, head);
    box(0.30, 0.18, 0.20, hair, -0.22, 0.31, 0.34, head);
    box(0.26, 0.13, 0.18, hair, 0.08, 0.32, 0.35, head);
    // Hoodie hood and front drawstrings
    box(0.76, 0.24, 0.16, 0x171a20, 0, 0.30, -0.29, torso);
    for (const sx of [-0.13, 0.13]) {
      const cord = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.28, 0.025), mat(0xc7cbd2));
      cord.position.set(sx, -0.04, 0.251);
      torso.add(cord);
    }
    box(0.40, 0.12, 0.025, 0x292e38, 0, -0.25, 0.252, torso);
  } else {
    // Raka's short dark hair, with a recognizable blocky side fringe.
    box(0.82, 0.17, 0.75, hair, 0, 0.43, -0.01, head);
    box(0.34, 0.20, 0.20, hair, 0.19, 0.31, 0.34, head);
    box(0.16, 0.12, 0.18, hair, -0.25, 0.32, 0.34, head);
    // Orange plaid shirt: clean dark vertical and horizontal lines.
    for (const sx of [-0.27, 0, 0.27]) box(0.035, 0.84, 0.012, 0x713d2c, sx, 0, 0.247, torso);
    for (const sy of [-0.25, 0.02, 0.28]) box(0.91, 0.035, 0.012, 0x713d2c, 0, sy, 0.249, torso);
    box(0.055, 0.82, 0.02, 0xe6b28a, 0, 0, 0.258, torso);
  }

  // Neck
  box(0.25, 0.16, 0.24, skin, 0, 1.99, 0, root);

  const arms = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.57, 1.82, 0);
    root.add(pivot);
    box(0.30, 0.76, 0.34, outfit, 0, -0.34, 0, pivot);
    box(0.30, 0.24, 0.34, skin, 0, -0.82, 0, pivot);
    arms.push(pivot);
  }

  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 0.96, 0);
    root.add(pivot);
    box(0.36, 0.88, 0.40, pants, 0, -0.42, 0, pivot);
    box(0.38, 0.18, 0.54, 0x242832, 0, -0.91, 0.06, pivot);
    legs.push(pivot);
  }

  return { name, root, head, torso, arms, legs, face };
}

const roy = makeCharacter({
  name: 'Roy', x: -1.25, skin: 0xe6b88f, outfit: 0x20242c,
  pants: 0x303846, hair: 0x211d20, kind: 'roy'
});
const raka = makeCharacter({
  name: 'Raka', x: 1.25, skin: 0xd99e72, outfit: 0xc87543,
  pants: 0x303846, hair: 0x29232a, kind: 'raka'
});

// Expression control for the first character pass.
function setExpression(character, type) {
  const { eyes, brows, mouth } = character.face;
  const presets = {
    neutral: { eyeY: 0, eyeH: 0.14, browY: 0, browRot: 0, mouthY: 0, mouthH: 0.035, mouthW: 0.19 },
    surprised: { eyeY: 0.025, eyeH: 0.19, browY: 0.09, browRot: 0, mouthY: -0.02, mouthH: 0.13, mouthW: 0.12 },
    annoyed: { eyeY: -0.015, eyeH: 0.09, browY: -0.035, browRot: 0.18, mouthY: -0.02, mouthH: 0.025, mouthW: 0.22 },
    happy: { eyeY: -0.015, eyeH: 0.09, browY: 0.015, browRot: 0, mouthY: -0.015, mouthH: 0.07, mouthW: 0.22 }
  };
  const p = presets[type] || presets.neutral;
  eyes.forEach(({ eye, dot }) => {
    eye.scale.y = p.eyeH / 0.14;
    eye.position.y = 0.15 + p.eyeY;
    dot.position.y = 0.145 + p.eyeY;
  });
  brows.forEach((b, i) => {
    b.position.y = 0.31 + p.browY;
    b.rotation.z = i === 0 ? p.browRot : -p.browRot;
  });
  mouth.scale.set(p.mouthW / 0.19, p.mouthH / 0.035, 1);
  mouth.position.y = -0.06 + p.mouthY;
}
setExpression(roy, 'neutral');
setExpression(raka, 'surprised');

const clock = new THREE.Clock();
let playing = false, elapsed = 0, panic = 0.6, speed = 1, zoom = 1;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playing) elapsed += dt * speed;
  const t = elapsed;
  raka.root.position.y = playing ? Math.abs(Math.sin(t * 8)) * panic * 0.16 : 0;
  raka.root.rotation.z = playing ? Math.sin(t * 8) * panic * 0.10 : 0;
  raka.head.rotation.z = playing ? Math.sin(t * 11) * panic * 0.07 : 0;
  raka.arms[0].rotation.z = playing ? Math.sin(t * 9) * panic * 0.30 : 0;
  raka.arms[1].rotation.z = playing ? -Math.sin(t * 9) * panic * 0.30 : 0;
  roy.root.rotation.y = playing ? Math.sin(t * 1.2) * 0.08 : 0;
  roy.head.rotation.y = playing ? Math.sin(t * 1.2) * 0.04 : 0;
  camera.position.z = 11.8 / zoom;
  camera.lookAt(0, 1.65, 0);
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
