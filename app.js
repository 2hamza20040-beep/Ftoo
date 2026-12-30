import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ==========================================
// 1) إعداد الأغنية (ارفع ملفك مثلاً song.mp3 بجانب index.html)
// ==========================================
const SONG_URL = "./song.mp3";
const audio = new Audio(SONG_URL);
audio.loop = true;
audio.preload = "auto";

let isPlayingAudio = false;
const audioBtn = document.getElementById("audioBtn");

audioBtn.onclick = async () => {
  if (!isPlayingAudio) {
    try {
      await audio.play();
      isPlayingAudio = true;
      audioBtn.textContent = "إيقاف الأغنية";
    } catch {
      audioBtn.textContent = "تأكد من وجود song.mp3";
    }
  } else {
    audio.pause();
    isPlayingAudio = false;
    audioBtn.textContent = "تشغيل الأغنية";
  }
};

// ==========================================
// 2) خلفية كود هادئة
// ==========================================
document.getElementById("code-bg").textContent = Array.from({ length: 45 }, (_, i) =>
  [
    "from bouquet3d import SilkTulips, Heart3D",
    "bouquet = SilkTulips(count=7, finish='satin')",
    "bouquet.smooth_spin(speed=0.4)",
    "bouquet.dedicate(name='فطوم', emblem='♥')",
  ][i % 4]
).join("\n");

// ==========================================
// 3) مشهد Three.js
// ==========================================
const container = document.getElementById("app");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.0, 8.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 4.8;
controls.maxDistance = 13;

// إضاءة ناعمة لإبراز انحناءات البتلات
scene.add(new THREE.AmbientLight(0xffe8f2, 0.85));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
keyLight.position.set(4, 7, 6);
scene.add(keyLight);
const rimLight = new THREE.PointLight(0xff7eb6, 3.6, 18);
rimLight.position.set(-4, 2, -3);
scene.add(rimLight);

const bouquetGroup = new THREE.Group();
scene.add(bouquetGroup);

// ورق تغليف أنيق بلمعة خفيفة
const wrapMesh = new THREE.Mesh(
  new THREE.ConeGeometry(1.85, 2.8, 40, 1, true),
  new THREE.MeshStandardMaterial({
    color: 0xf7e1ec,
    roughness: 0.72,
    metalness: 0.05,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.48,
  })
);
wrapMesh.rotation.x = Math.PI;
wrapMesh.position.y = -0.62;
bouquetGroup.add(wrapMesh);

// شريط ساتان يلف الباقة
const ribbonMesh = new THREE.Mesh(
  new THREE.TorusGeometry(0.68, 0.055, 16, 48),
  new THREE.MeshStandardMaterial({ color: 0xff69b4, roughness: 0.35, metalness: 0.25 })
);
ribbonMesh.rotation.x = Math.PI / 2;
ribbonMesh.position.y = -0.95;
bouquetGroup.add(ribbonMesh);

// مواقع التوليب
const tulips = [
  { pos: [-1.15, 1.05, 0.22], color: 0xf472b6, tilt: 0.26 },
  { pos: [ 1.15, 1.05, 0.22], color: 0xf472b6, tilt: -0.26 },
  { pos: [-0.66, 1.62, 0.38], color: 0xf9a8d4, tilt: 0.14 },
  { pos: [ 0.66, 1.62, 0.38], color: 0xf9a8d4, tilt: -0.14 },
  { pos: [ 0.0,  2.02, 0.10], color: 0xfb7185, tilt: 0.0 },
  { pos: [-0.42, 1.02, 0.74], color: 0xfbcfe8, tilt: 0.10 },
  { pos: [ 0.42, 1.02, 0.74], color: 0xfbcfe8, tilt: -0.10 },
];

// السيقان
const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f9e6e, roughness: 0.52 });
for (const t of tulips) {
  const [fx, fy, fz] = t.pos;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.75, 0),
    new THREE.Vector3(fx * 0.42, -0.35, fz * 0.42),
    new THREE.Vector3(fx, fy - 0.32, fz),
  ]);
  bouquetGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.055, 10, false), stemMat));
}

// بتلات توليب ناعمة ومنحنية (بدون دايموند)
function createSoftPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.42, 0.14, 0.46, 0.76, 0, 1.08);
  shape.bezierCurveTo(-0.46, 0.76, -0.42, 0.14, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  geo.center();

  // تقويس خفيف للبتلة لتعطي شكل كوب التوليب
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const curveZ = -0.14 * (1 - Math.abs(y) * 0.8) - 0.12 * (x * x);
    pos.setZ(i, pos.getZ(i) + curveZ);
  }
  geo.computeVertexNormals();
  return geo;
}

const petalGeo = createSoftPetalGeometry();
const tulipMeshes = [];

for (const t of tulips) {
  const head = new THREE.Group();
  head.position.set(...t.pos);
  head.rotation.z = t.tilt;

  const mat = new THREE.MeshStandardMaterial({
    color: t.color,
    roughness: 0.34,
    metalness: 0.08,
  });

  // طبقة خارجية (5 بتلات) + طبقة داخلية (3 بتلات)
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, mat);
    petal.position.set(Math.cos(angle) * 0.25, 0.28, Math.sin(angle) * 0.25);
    petal.rotation.y = -angle + Math.PI / 2;
    petal.rotation.x = -0.32;
    petal.scale.setScalar(0.82);
    head.add(petal);
  }
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + 0.4;
    const petal = new THREE.Mesh(petalGeo, mat);
    petal.position.set(Math.cos(angle) * 0.13, 0.34, Math.sin(angle) * 0.13);
    petal.rotation.y = -angle + Math.PI / 2;
    petal.rotation.x = -0.14;
    petal.scale.setScalar(0.68);
    head.add(petal);
  }

  bouquetGroup.add(head);
  tulipMeshes.push(head);
}

// قلب 3D ناعم ومتناسق يدور حول نفسه
function createCleanHeartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35);
  s.bezierCurveTo(-0.56, 0.06, -0.52, 0.56, 0, 0.24);
  s.bezierCurveTo(0.52, 0.56, 0.56, 0.06, 0, -0.35);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.05,
    bevelSegments: 5,
  });
  geo.center();
  return geo;
}

const heartPivot = new THREE.Group();
heartPivot.position.set(0, -0.95, 1.55);
const heartMesh = new THREE.Mesh(
  createCleanHeartGeometry(),
  new THREE.MeshStandardMaterial({ color: 0xff4d94, roughness: 0.25, metalness: 0.22 })
);
heartPivot.add(heartMesh);
bouquetGroup.add(heartPivot);

// ==========================================
// 4) الحركة والدوران
// ==========================================
let autoSpin = true;
let startTime = performance.now();

function animate(now) {
  const t = (now - startTime) / 1000;
  const p = Math.min(1, t / 3.8);

  if (autoSpin) {
    bouquetGroup.rotation.y += 0.008;
  }
  bouquetGroup.position.y = Math.sin(t * 1.3) * 0.07;

  tulipMeshes.forEach((head, idx) => {
    const delay = idx * 0.07;
    const localP = Math.max(0, Math.min(1, (p - delay) / 0.55));
    const ease = 1 - Math.pow(1 - localP, 3);
    head.scale.setScalar(0.001 + ease * 0.999);
  });

  heartPivot.rotation.y = t * 1.3;
  const beat = 1 + 0.09 * Math.sin(t * 4.0);
  heartPivot.scale.setScalar(beat);

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

document.getElementById("replayBtn").onclick = () => { startTime = performance.now(); };
document.getElementById("autoBtn").onclick = (e) => {
  autoSpin = !autoSpin;
  e.target.textContent = `دوران الباقة: ${autoSpin ? "تشغيل" : "إيقاف"}`;
};

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(animate);
