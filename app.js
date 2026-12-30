
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ======================================
// 1. MUSIC
// ======================================

const SONG_URL = "./v14044g50000d9gkigfog65gidgurl1g.mp3";

const audio = new Audio(SONG_URL);
audio.loop = true;
audio.preload = "auto";
audio.volume = 0.8;

let isPlayingAudio = false;

const audioBtn = document.getElementById("audioBtn");

async function startAudio() {
  try {
    await audio.play();
    isPlayingAudio = true;
    audioBtn.textContent = "إيقاف اللحن ♫";
  } catch (error) {
    console.error("Audio error:", error);
    audioBtn.textContent = "إعادة تشغيل اللحن";
  }
}

audioBtn.addEventListener("click", async () => {
  if (isPlayingAudio) {
    audio.pause();
    isPlayingAudio = false;
    audioBtn.textContent = "تشغيل اللحن ♫";
  } else {
    await startAudio();
  }
});

// ======================================
// 2. BACKGROUND
// ======================================

document.getElementById("code-bg").textContent =
  Array.from({ length: 55 }, (_, i) => [
    "const LOVE = 'FATOOM';",
    "bouquet.create('pink_tulips');",
    "heart.animation = 'heartbeat';",
    "flower.rotation = 360;",
    "gift.message = 'For Fatoom ♥';"
  ][i % 5]).join("\n");

// ======================================
// 3. THREE JS
// ======================================

const container = document.getElementById("app");

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.set(0, 0.7, 9);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;

container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 5;
controls.maxDistance = 13;
controls.target.set(0, 0.2, 0);

// Lighting
scene.add(new THREE.AmbientLight(0xffd8e9, 1.6));

const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(4, 7, 6);
scene.add(mainLight);

const pinkLight = new THREE.PointLight(0xff4da6, 5, 18);
pinkLight.position.set(-4, 3, 4);
scene.add(pinkLight);

const purpleLight = new THREE.PointLight(0xa855f7, 3, 15);
purpleLight.position.set(4, 0, -4);
scene.add(purpleLight);

// ======================================
// 4. PIXEL OBJECT SYSTEM
// ======================================

const bouquet = new THREE.Group();
scene.add(bouquet);

function cube(parent, x, y, z, size, color) {
  const geometry = new THREE.BoxGeometry(size, size, size);

  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.58,
    metalness: 0.03
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);

  parent.add(mesh);
  return mesh;
}

// ======================================
// 5. FLOWER CREATOR
// ======================================

function createTulip(x, y, z, color, scale = 1) {
  const flower = new THREE.Group();

  flower.position.set(x, y, z);

  const s = 0.22 * scale;

  const petalPattern = [
    [-1, 0],
    [1, 0],
    [0, 1],
    [0, -1],
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1]
  ];

  petalPattern.forEach(([px, py], i) => {
    cube(
      flower,
      px * s,
      py * s,
      0,
      s,
      i % 3 === 0 ? 0xffd1e8 : color
    );
  });

  cube(flower, 0, 0, s, s, color);
  cube(flower, 0, s * 1.5, 0, s * 0.85, color);

  bouquet.add(flower);

  return flower;
}

// ======================================
// 6. FLOWER POSITIONS
// ======================================

const flowerData = [
  [-1.25, 1.1, 0.1, 0xf472b6],
  [1.25, 1.1, 0.1, 0xf472b6],
  [-0.65, 1.7, 0.2, 0xf9a8d4],
  [0.65, 1.7, 0.2, 0xf9a8d4],
  [0, 2.1, 0.1, 0xfb7185],
  [-0.45, 0.95, 0.7, 0xfbcfe8],
  [0.45, 0.95, 0.7, 0xfbcfe8]
];

const flowerGroups = [];
const stemGroups = [];

flowerData.forEach((f, index) => {
  const [x, y, z, color] = f;

  // Pixel stem
  const stem = new THREE.Group();

  const height = Math.max(5, Math.ceil((y + 1.5) / 0.23));

  for (let i = 0; i < height; i++) {
    cube(
      stem,
      x * (i / height),
      -1.55 + i * 0.23,
      z * (i / height),
      0.17,
      i % 2 ? 0x31965b : 0x237a4c
    );
  }

  cube(stem, x * 0.35 - 0.18, -0.8, z + 0.15, 0.25, 0x42ae6c);
  cube(stem, x * 0.35 + 0.18, -0.55, z + 0.15, 0.25, 0x278a51);

  bouquet.add(stem);
  stemGroups.push(stem);

  // Flower
  const flower = createTulip(
    x,
    y,
    z,
    color,
    index === 4 ? 1.15 : 1
  );

  flower.scale.setScalar(0.001);
  flowerGroups.push(flower);
});

// ======================================
// 7. PIXEL WRAPPER
// ======================================

const wrapper = new THREE.Group();
bouquet.add(wrapper);

const wrapperColors = [
  0xfce7f3,
  0xf9a8d4,
  0xfbcfe8,
  0xe9a4cb
];

for (let row = 0; row < 8; row++) {
  const width = 1.7 - row * 0.14;
  const y = -0.65 - row * 0.19;

  for (let col = -5; col <= 5; col++) {
    const x = col * 0.19;

    if (Math.abs(x) <= width) {
      cube(
        wrapper,
        x,
        y,
        -0.35,
        0.19,
        wrapperColors[(row + col + 10) % 4]
      );
    }
  }
}

// ======================================
// 8. RIBBON
// ======================================

const ribbon = new THREE.Group();
bouquet.add(ribbon);

for (let i = -3; i <= 3; i++) {
  cube(ribbon, i * 0.16, -0.95, 0.7, 0.17, 0xff4d94);
}

cube(ribbon, -0.25, -0.72, 0.72, 0.27, 0xff80bd);
cube(ribbon, 0.25, -0.72, 0.72, 0.27, 0xff80bd);
cube(ribbon, 0, -0.72, 0.85, 0.23, 0xffd1e8);

// ======================================
// 9. PIXEL HEART
// ======================================

const heart = new THREE.Group();

heart.position.set(0, -1.15, 1.25);

const heartPattern = [
  "01100110",
  "11111111",
  "11111111",
  "01111110",
  "00111100",
  "00011000"
];

heartPattern.forEach((line, row) => {
  [...line].forEach((pixel, col) => {
    if (pixel === "1") {
      cube(
        heart,
        (col - 3.5) * 0.12,
        (2.5 - row) * 0.12,
        0,
        0.12,
        row < 2 ? 0xff174f : 0xff69a8
      );
    }
  });
});

bouquet.add(heart);

// ======================================
// 10. FLOATING PIXELS
// ======================================

const particles = [];

for (let i = 0; i < 30; i++) {
  const particle = cube(
    scene,
    Math.sin(i * 2.1) * 3,
    Math.cos(i * 1.7) * 2,
    -1 + Math.sin(i) * 1.5,
    0.07 + (i % 3) * 0.035,
    i % 2 ? 0xff80bd : 0xf9a8d4
  );

  particles.push({
    mesh: particle,
    baseY: particle.position.y,
    speed: 0.5 + (i % 4) * 0.2,
    phase: i
  });
}

// ======================================
// 11. INTRO
// ======================================

let hasEntered = false;
let autoSpin = true;
let buildStart = 0;
let textShown = false;

const intro = document.getElementById("intro");
const enterBtn = document.getElementById("enterBtn");
const dedication = document.getElementById("dedication");
const hud = document.getElementById("hud");

function startBuild() {
  buildStart = performance.now();
  textShown = false;

  dedication.classList.remove("show");

  wrapper.scale.setScalar(0.001);
  ribbon.scale.setScalar(0.001);

  flowerGroups.forEach(f => f.scale.setScalar(0.001));
  stemGroups.forEach(s => s.scale.setScalar(0.001));
  heart.scale.setScalar(0.001);
}

function enterSite() {
  if (hasEntered) return;

  hasEntered = true;

  intro.classList.add("hide");
  hud.classList.add("show");

  setTimeout(() => {
    intro.style.display = "none";
  }, 850);

  startBuild();
  startAudio();
}

enterBtn.addEventListener("click", enterSite);

// ======================================
// 12. BUTTONS
// ======================================

document.getElementById("replayBtn").addEventListener("click", () => {
  startBuild();
});

document.getElementById("autoBtn").addEventListener("click", e => {
  autoSpin = !autoSpin;

  e.target.textContent =
    `الدوران: ${autoSpin ? "تشغيل" : "إيقاف"}`;
});

// ======================================
// 13. ANIMATION
// ======================================

const ease = x => 1 - Math.pow(1 - x, 3);

function animate(now) {
  const t = (now - buildStart) / 1000;

  if (hasEntered) {
    // Wrapper
    const wrapProgress = ease(Math.min(1, t / 1));

    wrapper.scale.setScalar(0.001 + wrapProgress * 0.999);
    ribbon.scale.setScalar(0.001 + wrapProgress * 0.999);

    // Stems
    stemGroups.forEach((stem, i) => {
      const p = ease(Math.max(0, Math.min(1, (t - 0.2 - i * 0.08) / 0.7)));
      stem.scale.setScalar(0.001 + p * 0.999);
    });

    // Flowers
    flowerGroups.forEach((flower, i) => {
      const p = ease(Math.max(0, Math.min(1, (t - 0.8 - i * 0.16) / 0.85)));
      flower.scale.setScalar(0.001 + p * 0.999);
    });

    // Heart
    const hp = ease(Math.max(0, Math.min(1, (t - 2) / 0.8)));

    heart.scale.setScalar(
      (0.001 + hp * 0.999) *
      (1 + Math.sin(t * 4) * 0.09)
    );

    heart.rotation.y = Math.sin(t * 1.5) * 0.12;

    // Show dedication
    if (t > 3 && !textShown) {
      textShown = true;
      dedication.classList.add("show");
    }

    // Rotation
    if (autoSpin) {
      bouquet.rotation.y += 0.006;
    }

    bouquet.position.y = Math.sin(t * 1.2) * 0.06;
  }

  // Floating pixels
  particles.forEach(p => {
    p.mesh.position.y =
      p.baseY + Math.sin(now * 0.001 * p.speed + p.phase) * 0.35;

    p.mesh.rotation.x += 0.005;
    p.mesh.rotation.y += 0.008;
  });

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

// ======================================
// 14. RESPONSIVE
// ======================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(animate);
