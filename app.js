
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// =====================================
// 1. MUSIC
// =====================================

const SONG_URL = "./v14044g50000d9gkigfog65gidgurl1g.mp3";

const audio = new Audio(SONG_URL);
audio.loop = true;
audio.preload = "auto";
audio.volume = 0.75;

let playing = false;
const audioBtn = document.getElementById("audioBtn");

async function playMusic() {
  try {
    await audio.play();
    playing = true;
    audioBtn.textContent = "إيقاف الأغنية ♫";
  } catch (error) {
    console.error("Music:", error);
    audioBtn.textContent = "تشغيل الأغنية ♫";
  }
}

audioBtn.addEventListener("click", () => {
  if (playing) {
    audio.pause();
    playing = false;
    audioBtn.textContent = "تشغيل الأغنية ♫";
  } else {
    playMusic();
  }
});

// =====================================
// 2. SCENE
// =====================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d24);
scene.fog = new THREE.FogExp2(0x10132d, 0.018);

const camera = new THREE.PerspectiveCamera(
  43,
  window.innerWidth / window.innerHeight,
  0.1,
  150
);

camera.position.set(0, 3.2, 10.5);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

document.getElementById("app").appendChild(renderer.domElement);

// =====================================
// 3. LIGHTS
// =====================================

scene.add(new THREE.AmbientLight(0x9aa9df, 1.1));

const moonLight = new THREE.DirectionalLight(0xc4d8ff, 2.4);
moonLight.position.set(-4, 8, 5);
scene.add(moonLight);

const pinkLight = new THREE.PointLight(0xff70c5, 4, 20);
pinkLight.position.set(0, 4, 3);
scene.add(pinkLight);

const blueLight = new THREE.PointLight(0x397dff, 3, 25);
blueLight.position.set(5, 2, -5);
scene.add(blueLight);

// =====================================
// 4. MOON
// =====================================

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.75, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xffe8ed })
);

moon.position.set(-5, 5.5, -12);
scene.add(moon);

const moonGlow = new THREE.PointLight(0xffc8e8, 2, 22);
moonGlow.position.copy(moon.position);
scene.add(moonGlow);

// =====================================
// 5. STARS
// =====================================

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 500; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 60,
    Math.random() * 17 + 1,
    -Math.random() * 35 - 5
  );
}

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xffe6f6,
    size: 0.055,
    transparent: true,
    opacity: 0.85
  })
);

scene.add(stars);

// =====================================
// 6. OCEAN
// =====================================

const waterGeometry = new THREE.PlaneGeometry(
  100, 100, 110, 110
);

waterGeometry.rotateX(-Math.PI / 2);

const waterMaterial = new THREE.MeshStandardMaterial({
  color: 0x102c58,
  roughness: 0.24,
  metalness: 0.55,
  emissive: 0x071b40,
  emissiveIntensity: 0.35,
  side: THREE.DoubleSide
});

const water = new THREE.Mesh(waterGeometry, waterMaterial);
water.position.y = -1.8;
scene.add(water);

const waterPositions = waterGeometry.attributes.position;
const originalWater = [];

for (let i = 0; i < waterPositions.count; i++) {
  originalWater.push([
    waterPositions.getX(i),
    waterPositions.getY(i),
    waterPositions.getZ(i)
  ]);
}

// Moon reflection
const reflection = new THREE.Group();
scene.add(reflection);

for (let i = 0; i < 28; i++) {
  const width = 0.08 + Math.random() * 0.35;
  const piece = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.015, 0.08),
    new THREE.MeshBasicMaterial({
      color: i % 2 ? 0xffb8e0 : 0xd8c8ff,
      transparent: true,
      opacity: 0.3 + Math.random() * 0.3
    })
  );

  piece.position.set(
    -3.8 + (Math.random() - 0.5) * 1.5,
    -1.75 + Math.random() * 0.02,
    2 - i * 0.5
  );

  reflection.add(piece);
}

// =====================================
// 7. FLOATING PLATFORM
// =====================================

const platform = new THREE.Group();
scene.add(platform);

const base = new THREE.Mesh(
  new THREE.CylinderGeometry(1.8, 2, 0.32, 48),
  new THREE.MeshStandardMaterial({
    color: 0x343052,
    metalness: 0.55,
    roughness: 0.3
  })
);

base.position.y = -1.25;
platform.add(base);

const goldRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.75, 0.035, 12, 64),
  new THREE.MeshStandardMaterial({
    color: 0xf5c5d9,
    metalness: 0.7,
    roughness: 0.2,
    emissive: 0x7d345a
  })
);

goldRing.rotation.x = Math.PI / 2;
goldRing.position.y = -1.08;
platform.add(goldRing);

// =====================================
// 8. VOXEL SYSTEM
// =====================================

const bouquet = new THREE.Group();
platform.add(bouquet);

const buildItems = [];

function pixel(parent, x, y, z, size, color, glow = false) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.08,
    emissive: glow ? color : 0x000000,
    emissiveIntensity: glow ? 0.22 : 0
  });

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size, size, size),
    material
  );

  mesh.position.set(x, y, z);
  mesh.scale.setScalar(0.001);

  parent.add(mesh);
  buildItems.push(mesh);

  return mesh;
}

// =====================================
// 9. STEMS AND LEAVES
// =====================================

function createStem(x, y, z) {
  const group = new THREE.Group();
  bouquet.add(group);

  const count = Math.ceil((y + 1.1) / 0.15);

  for (let i = 0; i < count; i++) {
    pixel(
      group,
      x * i / count,
      -1.05 + i * 0.15,
      z * i / count,
      0.14,
      i % 2 ? 0x399966 : 0x236e4e
    );
  }

  // Leaves
  for (let i = 0; i < 5; i++) {
    pixel(
      group,
      x * 0.45 + (i - 2) * 0.12,
      -0.7 + i * 0.06,
      z + 0.2,
      0.17,
      i % 2 ? 0x42a875 : 0x237b52
    );
  }

  return group;
}

// =====================================
// 10. PIXEL TULIPS
// =====================================

function createTulip(x, y, z, color, size = 1) {
  const group = new THREE.Group();
  bouquet.add(group);

  group.position.set(x, y, z);

  const s = 0.14 * size;

  // Multi-layer pixel petals
  const layers = [
    [-2, 0], [2, 0],
    [-1, 1], [0, 1], [1, 1],
    [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2],
    [-1, 3], [0, 3], [1, 3]
  ];

  layers.forEach(([px, py], i) => {
    pixel(
      group,
      px * s,
      py * s,
      0,
      s * 1.05,
      i % 4 === 0 ? 0xffd4eb : color,
      true
    );
  });

  // Front petals
  for (let i = -1; i <= 1; i++) {
    pixel(
      group,
      i * s,
      2 * s,
      s,
      s,
      color,
      true
    );
  }

  // Flower center
  pixel(group, 0, 2 * s, s * 1.8, s, 0xffe5a6, true);

  return group;
}

// =====================================
// 11. BOUQUET ARRANGEMENT
// =====================================

const flowers = [
  [-1.25, 0.85, 0.1, 0xf472b6],
  [1.25, 0.85, 0.1, 0xf472b6],
  [-0.65, 1.35, 0.15, 0xf9a8d4],
  [0.65, 1.35, 0.15, 0xf9a8d4],
  [0, 1.75, 0.2, 0xff80bd],
  [-0.45, 0.85, 0.7, 0xfbcfe8],
  [0.45, 0.85, 0.7, 0xfbcfe8]
];

flowers.forEach((f, i) => {
  const [x, y, z, color] = f;

  createStem(x, y, z);

  createTulip(
    x,
    y,
    z,
    color,
    i === 4 ? 1.2 : 1
  );
});

// =====================================
// 12. NAME INSIDE CENTRAL FLOWER
// =====================================

const textCanvas = document.createElement("canvas");
textCanvas.width = 512;
textCanvas.height = 256;

const ctx = textCanvas.getContext("2d");

ctx.clearRect(0, 0, 512, 256);

ctx.shadowColor = "#ff79c9";
ctx.shadowBlur = 35;
ctx.fillStyle = "#fff0f8";
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.font = "bold 115px Amiri, serif";
ctx.fillText("فطوم", 256, 128);

const textTexture = new THREE.CanvasTexture(textCanvas);
textTexture.colorSpace = THREE.SRGBColorSpace;

const nameMaterial = new THREE.MeshBasicMaterial({
  map: textTexture,
  transparent: true,
  side: THREE.DoubleSide,
  depthWrite: false
});

const namePlane = new THREE.Mesh(
  new THREE.PlaneGeometry(0.9, 0.45),
  nameMaterial
);

namePlane.position.set(0, 1.95, 0.72);
namePlane.scale.setScalar(0.001);

platform.add(namePlane);

// =====================================
// 13. PIXEL GIFT WRAPPER
// =====================================

const wrapper = new THREE.Group();
bouquet.add(wrapper);

for (let row = 0; row < 9; row++) {
  const width = 1.45 - row * 0.11;

  for (let col = -5; col <= 5; col++) {
    const x = col * 0.16;

    if (Math.abs(x) < width) {
      pixel(
        wrapper,
        x,
        -0.15 - row * 0.13,
        -0.3,
        0.16,
        (row + col) % 2 ? 0xf5c8df : 0xe9a0ca
      );
    }
  }
}

// Ribbon
for (let i = -3; i <= 3; i++) {
  pixel(
    wrapper,
    i * 0.15,
    -0.55,
    0.65,
    0.16,
    0xff70b9,
    true
  );
}

// =====================================
// 14. FLOATING PIXEL PARTICLES
// =====================================

const particles = [];

for (let i = 0; i < 65; i++) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.045, 0.045),
    new THREE.MeshBasicMaterial({
      color: i % 2 ? 0xff9ed0 : 0xc9b5ff
    })
  );

  mesh.position.set(
    (Math.random() - 0.5) * 10,
    Math.random() * 5 - 1,
    (Math.random() - 0.5) * 8
  );

  mesh.userData.phase = Math.random() * 10;
  scene.add(mesh);
  particles.push(mesh);
}

// =====================================
// 15. BUILD ANIMATION
// =====================================

let entered = false;
let spinning = true;
let building = false;
let buildStart = 0;
let textShown = false;

const intro = document.getElementById("intro");
const enterBtn = document.getElementById("enterBtn");
const hud = document.getElementById("hud");
const dedication = document.getElementById("dedication");

function startBuild() {
  buildStart = performance.now();
  building = true;
  textShown = false;

  dedication.classList.remove("show");

  buildItems.forEach(mesh => {
    mesh.scale.setScalar(0.001);
  });

  namePlane.scale.setScalar(0.001);
}

function enterSite() {
  if (entered) return;

  entered = true;

  intro.classList.add("hide");
  hud.classList.add("show");

  setTimeout(() => {
    intro.style.display = "none";
  }, 1300);

  startBuild();
  playMusic();
}

enterBtn.addEventListener("click", enterSite);

document.getElementById("replayBtn").addEventListener("click", startBuild);

document.getElementById("autoBtn").addEventListener("click", e => {
  spinning = !spinning;
  e.target.textContent = "الدوران: " + (spinning ? "تشغيل" : "إيقاف");
});

const ease = x => 1 - Math.pow(1 - x, 3);

// =====================================
// 16. OCEAN AND ANIMATION
// =====================================

function animate(now) {
  const time = now * 0.001;

  // Moving ocean
  for (let i = 0; i < waterPositions.count; i++) {
    const [x, , z] = originalWater[i];

    const wave =
      Math.sin(x * 0.22 + time * 0.8) * 0.055 +
      Math.cos(z * 0.3 + time * 0.65) * 0.045 +
      Math.sin((x + z) * 0.12 + time) * 0.025;

    waterPositions.setY(i, wave);
  }

  waterPositions.needsUpdate = true;
  waterGeometry.computeVertexNormals();

  // Floating platform
  platform.position.y = Math.sin(time * 0.8) * 0.08;

  // Water reflection shimmer
  reflection.children.forEach((piece, i) => {
    piece.material.opacity =
      0.2 + (Math.sin(time * 2 + i) + 1) * 0.15;
  });

  // Floating pixels
  particles.forEach((p, i) => {
    p.position.y += Math.sin(time * 1.3 + i) * 0.001;
    p.rotation.x += 0.003;
    p.rotation.y += 0.006;
  });

  // Flower construction
  if (building) {
    const elapsed = (now - buildStart) / 1000;

    const duration = 6;
    const progress = Math.min(1, elapsed / duration);

    const visible = Math.floor(
      ease(progress) * buildItems.length
    );

    buildItems.forEach((mesh, i) => {
      const local = Math.max(
        0,
        Math.min(1, visible - i)
      );

      mesh.scale.setScalar(
        ease(local)
      );
    });

    // Central name appears after flowers
    const nameProgress = ease(
      Math.max(0, Math.min(1, (elapsed - 5.2) / 1.1))
    );

    namePlane.scale.setScalar(nameProgress);

    if (elapsed > 7 && !textShown) {
      textShown = true;
      dedication.classList.add("show");
    }

    if (elapsed > 8.5) {
      building = false;
    }
  }

  if (entered && spinning) {
    bouquet.rotation.y += 0.0045;
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// =====================================
// 17. CAMERA
// =====================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 5;
controls.maxDistance = 16;
controls.target.set(0, 0.3, 0);

// =====================================
// 18. RESPONSIVE
// =====================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});
