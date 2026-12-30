import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// 1) الموسيقى المدمجة (بدون ملف خارجي)
let audioCtx = null;
let musicTimer = null;
let musicPlaying = false;

const melody = [
  523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46,
  523.25, 659.25, 783.99, 987.77, 880.00, 783.99, 659.25, 587.33,
];
let noteIdx = 0;

function playSoftNote(freq) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const sub = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  sub.type = "triangle";
  sub.frequency.setValueAtTime(freq * 0.5, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

  osc.connect(gain);
  sub.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  sub.start(now);
  osc.stop(now + 1.4);
  sub.stop(now + 1.4);
}

function toggleMusic() {
  const btn = document.getElementById("audioBtn");
  if (!musicPlaying) {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    musicPlaying = true;
    btn.textContent = "إيقاف الموسيقى";
    playSoftNote(melody[noteIdx % melody.length]);
    noteIdx++;
    musicTimer = setInterval(() => {
      playSoftNote(melody[noteIdx % melody.length]);
      noteIdx++;
    }, 680);
  } else {
    musicPlaying = false;
    btn.textContent = "تشغيل الموسيقى";
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

// 2) خلفية الكود
document.getElementById("code-bg").textContent = Array.from({ length: 45 }, (_, i) =>
  [
    "from bouquet3d import DiamondBouquet, Heart",
    "bouquet = DiamondBouquet(flowers=7, style='3d_gems')",
    "bouquet.assemble_bottom_up(speed=0.14)",
    "bouquet.dedicate(name='فطوم', emblem='♥')",
  ][i % 4]
).join("\n");

// 3) إعداد المشهد ثلاثي الأبعاد
const container = document.getElementById("app");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.2, 8.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 4.5;
controls.maxDistance = 13;

// الإضاءة
scene.add(new THREE.AmbientLight(0xffd6e7, 0.7));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(4, 7, 6);
scene.add(keyLight);
const rimLight = new THREE.PointLight(0xff5ca8, 4.5, 18);
rimLight.position.set(-4, 2, -3);
scene.add(rimLight);

const bouquetGroup = new THREE.Group();
scene.add(bouquetGroup);

// ورق التغليف
const wrapGeo = new THREE.ConeGeometry(1.85, 2.8, 32, 1, true);
const wrapMat = new THREE.MeshStandardMaterial({
  color: 0xf3d5e3,
  roughness: 0.65,
  metalness: 0.08,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.45,
});
const wrapMesh = new THREE.Mesh(wrapGeo, wrapMat);
wrapMesh.rotation.x = Math.PI;
wrapMesh.position.y = -0.55;
bouquetGroup.add(wrapMesh);

// السيقان
const stemMat = new THREE.MeshStandardMaterial({ color: 0x2a9d6e, roughness: 0.5 });
const flowerCenters = [
  [-1.15, 1.15, 0.25, 0xff69b4],
  [ 1.15, 1.15, 0.25, 0xff69b4],
  [-0.68, 1.65, 0.45, 0xff85c0],
  [ 0.68, 1.65, 0.45, 0xff85c0],
  [ 0.0,  2.05, 0.15, 0xff4d94],
  [-0.42, 1.05, 0.75, 0xffb3d9],
  [ 0.42, 1.05, 0.75, 0xffb3d9],
];
for (const [fx, fy, fz] of flowerCenters) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.65, 0),
    new THREE.Vector3(fx * 0.4, -0.2, fz * 0.4),
    new THREE.Vector3(fx, fy - 0.25, fz),
  ]);
  bouquetGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.055, 8, false), stemMat));
}

// حبات الدايموند
const gemGeo = new THREE.OctahedronGeometry(0.11, 0);
const gemMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.18,
  metalness: 0.65,
});

const gemData = [];
for (const [fx, fy, fz, hex] of flowerCenters) {
  const baseColor = new THREE.Color(hex);
  for (let i = 0; i < 160; i++) {
    const theta = Math.random() * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * Math.random() - 1.0);
    const r = 0.48 + Math.random() * 0.22;
    const target = new THREE.Vector3(
      fx + r * Math.sin(phi) * Math.cos(theta),
      fy + r * Math.cos(phi) * 0.85,
      fz + r * Math.sin(phi) * Math.sin(theta)
    );
    const start = target.clone().add(new THREE.Vector3(
      (Math.random() - 0.5) * 6,
      -3.5 - Math.random() * 3,
      (Math.random() - 0.5) * 6
    ));
    const col = baseColor.clone().offsetHSL(0, 0, (Math.random() - 0.5) * 0.12);
    gemData.push({ target, start, color: col, order: target.y + Math.random() * 0.5 });
  }
}
gemData.sort((a, b) => a.order - b.order);

const instancedGems = new THREE.InstancedMesh(gemGeo, gemMat, gemData.length);
gemData.forEach((g, idx) => instancedGems.setColorAt(idx, g.color));
instancedGems.instanceColor.needsUpdate = true;
bouquetGroup.add(instancedGems);

// القلب 3D
const heartShape = new THREE.Shape();
heartShape.moveTo(0, 0.25);
heartShape.bezierCurveTo(0, 0.55, -0.45, 0.55, -0.45, 0.2);
heartShape.bezierCurveTo(-0.45, -0.1, 0, -0.35, 0, -0.6);
heartShape.bezierCurveTo(0, -0.35, 0.45, -0.1, 0.45, 0.2);
heartShape.bezierCurveTo(0.45, 0.55, 0, 0.55, 0, 0.25);
const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 });
const heartMat = new THREE.MeshStandardMaterial({ color: 0xff3b8d, roughness: 0.2, metalness: 0.5 });
const heartMesh = new THREE.Mesh(heartGeo, heartMat);
heartMesh.position.set(0, -0.85, 1.35);
bouquetGroup.add(heartMesh);

// حبيبات لامعة متطايرة
const sparkCount = 120;
const sparkPos = new Float32Array(sparkCount * 3);
for (let i = 0; i < sparkCount; i++) {
  sparkPos[i * 3]     = (Math.random() - 0.5) * 9;
  sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 7;
  sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 7;
}
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xf9a8d4, size: 0.08, transparent: true, opacity: 0.75 }));
scene.add(sparks);

// 4) التحريك والأزرار
let autoSpin = true;
let startTime = performance.now();
const dummy = new THREE.Object3D();

function animate(now) {
  const t = (now - startTime) / 1000;
  const buildProgress = Math.min(1, t / 5.5);

  if (autoSpin) {
    bouquetGroup.rotation.y = Math.sin(t * 0.65) * 0.85;
  }
  bouquetGroup.position.y = Math.sin(t * 1.4) * 0.08;

  const beat = 1 + 0.12 * Math.sin(t * 4.5);
  heartMesh.scale.set(beat, beat, beat);
  heartMesh.rotation.y = Math.sin(t * 1.2) * 0.35;

  const activeCount = Math.floor(gemData.length * Math.min(1, buildProgress * 1.15));
  for (let i = 0; i < gemData.length; i++) {
    const g = gemData[i];
    if (i > activeCount) {
      dummy.scale.set(0, 0, 0);
    } else {
      const localP = Math.min(1, (activeCount - i) / 45);
      const ease = 1 - Math.pow(1 - localP, 3);
      dummy.position.lerpVectors(g.start, g.target, ease);
      dummy.rotation.set(t * 0.8 + i, t * 0.5, 0);
      dummy.scale.setScalar(0.6 + 0.4 * ease);
    }
    dummy.updateMatrix();
    instancedGems.setMatrixAt(i, dummy.matrix);
  }
  instancedGems.instanceMatrix.needsUpdate = true;

  sparks.rotation.y = t * 0.08;
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

document.getElementById("replayBtn").onclick = () => { startTime = performance.now(); };
document.getElementById("autoBtn").onclick = (e) => {
  autoSpin = !autoSpin;
  e.target.textContent = `دوران تلقائي: ${autoSpin ? "تشغيل" : "إيقاف"}`;
};
document.getElementById("audioBtn").onclick = toggleMusic;

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(animate);
