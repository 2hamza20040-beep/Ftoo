import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ==========================================
// 1) اللحن المرفوع في المستودع
// ==========================================
const SONG_URL = "./v14044g50000d9gkigfog65gidgurl1g.mov";
const audio = new Audio(SONG_URL);
audio.loop = true;
audio.preload = "auto";

let isPlayingAudio = false;
const audioBtn = document.getElementById("audioBtn");

async function startAudio() {
  try {
    await audio.play();
    isPlayingAudio = true;
    audioBtn.textContent = "إيقاف اللحن";
  } catch {
    isPlayingAudio = false;
    audioBtn.textContent = "تشغيل اللحن";
  }
}

audioBtn.addEventListener("click", async () => {
  if (!isPlayingAudio) {
    await startAudio();
  } else {
    audio.pause();
    isPlayingAudio = false;
    audioBtn.textContent = "تشغيل اللحن";
  }
});

// ==========================================
// 2) خلفية كود هادئة
// ==========================================
document.getElementById("code-bg").textContent = Array.from({ length: 45 }, (_, i) =>
  [
    "from bouquet3d import SilkTulips, Heart3D",
    "bouquet = SilkTulips(count=7, finish='satin')",
    "bouquet.build_on_enter(auto=True)",
    "bouquet.dedicate(text='كل سنة وأنا أحبك فطوم', heart=True)",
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

scene.add(new THREE.AmbientLight(0xffe8f2, 0.85));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
keyLight.position.set(4, 7, 6);
scene.add(keyLight);
const rimLight = new THREE.PointLight(0xff7eb6, 3.6, 18);
rimLight.position.set(-4, 2, -3);
scene.add(rimLight);

const bouquetGroup = new THREE.Group();
scene.add(bouquetGroup);

// ورق تغليف أنيق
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
wrapMesh.scale.set(0.001, 0.001, 0.001);
bouquetGroup.add(wrapMesh);

// شريط ساتان
const ribbonMesh = new THREE.Mesh(
  new THREE.TorusGeometry(0.68, 0.055, 16, 48),
  new THREE.MeshStandardMaterial({ color: 0xff69b4, roughness: 0.35, metalness: 0.25 })
);
ribbonMesh.rotation.x = Math.PI / 2;
ribbonMesh.position.y = -0.95;
ribbonMesh.scale.set(0.001, 0.001, 0.001);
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
const stems = [];
for (const t of tulips) {
  const [fx, fy, fz] = t.pos;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.75, 0),
    new THREE.Vector3(fx * 0.42, -0.35, fz * 0.42),
    new THREE.Vector3(fx, fy - 0.32, fz),
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.055, 10, false), stemMat);
  stem.scale.set(0.001, 0.001, 0.001);
  bouquetGroup.add(stem);
  stems.push(stem);
}

// بتلات توليب ناعمة ومنحنية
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
  head.scale.setScalar(0.001);

  const mat = new THREE.MeshStandardMaterial({
    color: t.color,
    roughness: 0.34,
    metalness: 0.08,
  });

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
heartPivot.scale.setScalar(0.001);
const heartMesh = new THREE.Mesh(
  createCleanHeartGeometry(),
  new THREE.MeshStandardMaterial({ color: 0xff4d94, roughness: 0.25, metalness: 0.22 })
);
heartPivot.add(heartMesh);
bouquetGroup.add(heartPivot);

// ==========================================
// 4) الدخول، البناء التلقائي، والدوران
// ==========================================
let hasEntered = false;
let autoSpin = true;
let buildStartTime = 0;
let textShown = false;

const introEl = document.getElementById("intro");
const enterBtn = document.getElementById("enterBtn");
const dedicationEl = document.getElementById("dedication");
const hudEl = document.getElementById("hud");

function startBuild() {
  buildStartTime = performance.now();
  textShown = false;
  dedicationEl.classList.remove("show");
}

function enterSite() {
  if (hasEntered) return;
  hasEntered = true;
  introEl.classList.add("hide");
  hudEl.classList.add("show");
  setTimeout(() => {
    introEl.style.display = "none";
  }, 600);
  startBuild();
  startAudio();
}

enterBtn.addEventListener("click", enterSite);
enterBtn.addEventListener("pointerup", enterSite);

document.getElementById("replayBtn").addEventListener("click", () => {
  startBuild();
});

document.getElementById("autoBtn").addEventListener("click", (e) => {
  autoSpin = !autoSpin;
  e.target.textContent = `دوران الباقة: ${autoSpin ? "تشغيل" : "إيقاف"}`;
});

const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

function animate(now) {
  if (hasEntered) {
    const t = (now - buildStartTime) / 1000;

    const wrapP = easeOutCubic(Math.min(1, t / 0.9));
    wrapMesh.scale.setScalar(0.001 + wrapP * 0.999);
    ribbonMesh.scale.setScalar(0.001 + wrapP * 0.999);

    stems.forEach((stem, idx) => {
      const lp = easeOutCubic(Math.max(0, Math.min(1, (t - 0.35 - idx * 0.08) / 0.8)));
      stem.scale.setScalar(0.001 + lp * 0.999);
    });

    tulipMeshes.forEach((head, idx) => {
      const lp = easeOutCubic(Math.max(0, Math.min(1, (t - 1.15 - idx * 0.14) / 0.95)));
      head.scale.setScalar(0.001 + lp * 0.999);
    });

    const heartP = easeOutCubic(Math.max(0, Math.min(1, (t - 2.35) / 0.85)));
    heartPivot.rotation.y = t * 1.35;
    const beat = 1 + 0.09 * Math.sin(t * 4.0);
    heartPivot.scale.setScalar((0.001 + heartP * 0.999) * beat);

    if (!textShown && t >= 2.6) {
      textShown = true;
      dedicationEl.classList.add("show");
    }

    if (autoSpin) {
      bouquetGroup.rotation.y += 0.008;
    }
    bouquetGroup.position.y = Math.sin(t * 1.3) * 0.07;
  }

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(animate);
