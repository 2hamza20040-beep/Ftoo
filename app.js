
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";

/* =========================
   إعدادات الموقع والرمز
========================= */

const PASSWORD = "0306";

const lockScreen = document.getElementById("lockScreen");
const giftUI = document.getElementById("giftUI");
const lockMessage = document.getElementById("lockMessage");
const dots = [...document.querySelectorAll(".dot")];
const song = document.getElementById("song");
const statusText = document.getElementById("status");
const musicBtn = document.getElementById("musicBtn");
const rotateBtn = document.getElementById("rotateBtn");
const replayBtn = document.getElementById("replayBtn");

let enteredCode = "";
let unlocked = false;
let rotating = true;
let bouquetBuilt = false;

function updateDots() {
  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index < enteredCode.length);
  });
}

function resetCode(message = "") {
  enteredCode = "";
  updateDots();
  lockMessage.textContent = message;
}

function enterDigit(digit) {
  if (unlocked || enteredCode.length >= 4) return;

  enteredCode += digit;
  updateDots();

  if (enteredCode.length === 4) {
    if (enteredCode === PASSWORD) {
      unlocked = true;
      lockMessage.textContent = "صح عليج ❤️";

      // نحاول تشغيل الموسيقى مباشرة من ضغطة المستخدم
      const playPromise = song.play();
      if (playPromise) {
        playPromise.catch(() => {
          musicBtn.textContent = "▶ تشغيل الأغنية";
        });
      }

      setTimeout(showGift, 350);
    } else {
      lockMessage.textContent = "مو هذا الرمز، جربي مرة ثانية 🤭";
      setTimeout(() => resetCode(), 850);
    }
  }
}

// استقبال ضغطات الأرقام من لوحة المفاتيح
document.getElementById("keypad").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || unlocked) return;

  if (button.dataset.digit !== undefined) {
    enterDigit(button.dataset.digit);
  } else if (button.dataset.action === "delete") {
    enteredCode = enteredCode.slice(0, -1);
    updateDots();
    lockMessage.textContent = "";
  } else if (button.dataset.action === "clear") {
    resetCode();
  }
});

/* =========================
   إعداد مشهد Three.js
========================= */

const scene = new THREE.Scene();
scene.background = new THREE.Color("#100b27");
scene.fog = new THREE.FogExp2("#17102f", 0.012);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

camera.position.set(0, 7, 19);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

document.getElementById("scene").appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.enablePan = false;
controls.minDistance = 11;
controls.maxDistance = 29;
controls.maxPolarAngle = Math.PI * 0.48;
controls.target.set(0, 3.1, 0);

/* =========================
   الإضاءة
========================= */

scene.add(new THREE.AmbientLight("#a99bcf", 1.25));

const moonLight = new THREE.PointLight("#ffc6e9", 100, 90);
moonLight.position.set(-5, 10, -7);
scene.add(moonLight);

const pinkLight = new THREE.PointLight("#ff78c6", 65, 45);
pinkLight.position.set(4, 5, 5);
scene.add(pinkLight);

const frontLight = new THREE.DirectionalLight("#ffe3f3", 1.5);
frontLight.position.set(3, 8, 8);
scene.add(frontLight);

/* =========================
   أدوات مساعدة
========================= */

const materials = {};

function material(color, roughness = 0.65, metalness = 0) {
  const key = `${color}-${roughness}-${metalness}`;
  if (!materials[key]) {
    materials[key] = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness
    });
  }
  return materials[key];
}

function cube(parent, x, y, z, sx, sy, sz, color, options = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material(color, options.roughness ?? 0.65, options.metalness ?? 0)
  );

  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function sphere(parent, x, y, z, radius, color, segments = 20) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, segments, segments),
    material(color, 0.45)
  );

  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/* =========================
   النجوم
========================= */

const stars = new THREE.Group();
scene.add(stars);

for (let i = 0; i < 280; i++) {
  const star = new THREE.Mesh(
    new THREE.SphereGeometry(
      Math.random() * 0.035 + 0.012,
      6,
      6
    ),
    new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? "#fff0fa" : "#d9c6ff"
    })
  );

  star.position.set(
    (Math.random() - 0.5) * 75,
    Math.random() * 28 + 3,
    -25 - Math.random() * 35
  );

  stars.add(star);
}

/* =========================
   القمر
========================= */

const moon = sphere(scene, -6, 10, -17, 3.1, "#ffe3f2", 48);

const moonGlow = new THREE.Mesh(
  new THREE.SphereGeometry(3.7, 32, 32),
  new THREE.MeshBasicMaterial({
    color: "#ffb9e2",
    transparent: true,
    opacity: 0.12
  })
);

moonGlow.position.copy(moon.position);
scene.add(moonGlow);

/* =========================
   البحر المتحرك
========================= */

const waterGeometry = new THREE.PlaneGeometry(100, 100, 70, 70);
waterGeometry.rotateX(-Math.PI / 2);

const waterMaterial = new THREE.MeshStandardMaterial({
  color: "#3a2862",
  roughness: 0.23,
  metalness: 0.28,
  transparent: true,
  opacity: 0.94
});

const water = new THREE.Mesh(waterGeometry, waterMaterial);
water.position.set(0, -0.2, -8);
scene.add(water);

const waterPositions = waterGeometry.attributes.position;
const originalWater = Float32Array.from(waterPositions.array);

/* =========================
   الجزيرة والقلعة
========================= */

const island = new THREE.Group();
scene.add(island);

const islandBase = new THREE.Mesh(
  new THREE.CylinderGeometry(5.2, 6.5, 1.5, 8),
  material("#30234c")
);

islandBase.position.set(0, 0.3, -8);
island.add(islandBase);

const islandTop = new THREE.Mesh(
  new THREE.CylinderGeometry(5.1, 5.2, 0.5, 8),
  material("#51416a")
);

islandTop.position.set(0, 1.1, -8);
island.add(islandTop);

const castle = new THREE.Group();
castle.position.set(0, 1.35, -8);
island.add(castle);

cube(castle, 0, 1.2, 0, 4.8, 2.4, 3.2, "#b89bb9");
cube(castle, 0, 2.7, 0, 2.5, 1.1, 2.4, "#d7aecb");

for (const x of [-2.1, 2.1]) {
  for (const z of [-1.1, 1.1]) {
    cube(castle, x, 2.4, z, 0.85, 3.4, 0.85, "#d6b3cc");
    cube(castle, x, 4.2, z, 1.05, 0.35, 1.05, "#674c79");
    cube(castle, x, 4.6, z, 0.18, 0.7, 0.18, "#f6c8e6");
  }
}

cube(castle, 0, 3.6, 0, 0.5, 1.2, 0.5, "#f5d0e8");

for (let i = 0; i < 5; i++) {
  const windowMesh = cube(
    castle,
    -1.7 + i * 0.85,
    1.5,
    1.63,
    0.24,
    0.65,
    0.04,
    "#ffd4a8"
  );
}

/* =========================
   الشلالات
========================= */

const waterfalls = [];

for (const x of [-3.4, 3.4]) {
  const fall = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 5, 1, 18),
    new THREE.MeshBasicMaterial({
      color: "#a9ddff",
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide
    })
  );

  fall.position.set(x, -1.4, -8);
  scene.add(fall);
  waterfalls.push(fall);
}

/* =========================
   أشجار الكرز
========================= */

const trees = new THREE.Group();
scene.add(trees);

function makeTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  cube(tree, 0, 1.25, 0, 0.35, 2.5, 0.35, "#533047");

  const branches = [
    [-0.55, 2.1, 0],
    [0.55, 2.3, 0],
    [0, 2.65, 0.25]
  ];

  branches.forEach(([bx, by, bz]) => {
    cube(tree, bx / 2, by, bz, 0.18, 1.25, 0.18, "#70415b");
  });

  const blossomColors = ["#ff9fcf", "#ffc1e0", "#f58cbe"];

  for (let i = 0; i < 17; i++) {
    const px = (Math.random() - 0.5) * 2.3;
    const py = 2.3 + Math.random() * 1.4;
    const pz = (Math.random() - 0.5) * 1.8;

    const flower = sphere(
      tree,
      px,
      py,
      pz,
      0.25 + Math.random() * 0.15,
      blossomColors[i % blossomColors.length],
      8
    );

    flower.material = flower.material.clone();
    flower.material.emissive = new THREE.Color("#8d315d");
    flower.material.emissiveIntensity = 0.25;
  }

  trees.add(tree);
}

makeTree(-7, -3, 1.4);
makeTree(7, -4, 1.5);
makeTree(-8, -11, 1.0);
makeTree(8, -12, 1.0);

/* =========================
   منصة الورد
========================= */

const platform = new THREE.Group();
scene.add(platform);

const platformBase = new THREE.Mesh(
  new THREE.CylinderGeometry(3.8, 4.1, 0.42, 64),
  material("#4d285f", 0.28, 0.5)
);

platformBase.position.y = 0.25;
platform.add(platformBase);

const platformRing = new THREE.Mesh(
  new THREE.TorusGeometry(3.65, 0.055, 12, 100),
  new THREE.MeshBasicMaterial({ color: "#ff9ed5" })
);

platformRing.rotation.x = Math.PI / 2;
platformRing.position.y = 0.5;
platform.add(platformRing);

const innerRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.8, 0.025, 10, 100),
  new THREE.MeshBasicMaterial({ color: "#c9a7ff" })
);

innerRing.rotation.x = Math.PI / 2;
innerRing.position.y = 0.49;
platform.add(innerRing);

/* =========================
   باقة التوليب المكعبة
========================= */

const bouquet = new THREE.Group();
bouquet.position.set(0, 0.55, 0.4);
scene.add(bouquet);

const buildItems = [];

function addBuild(mesh) {
  mesh.visible = false;
  mesh.scale.setScalar(0.001);
  mesh.userData.targetScale = 1;
  buildItems.push(mesh);
  return mesh;
}

function voxelFlower(parent, x, y, z, color, size = 0.22) {
  const flower = new THREE.Group();
  flower.position.set(x, y, z);
  parent.add(flower);

  // الساق
  const stem = addBuild(
    cube(flower, 0, -0.75, 0, 0.14, 1.5, 0.14, "#54a66d")
  );

  // أوراق
  const leaf1 = addBuild(
    cube(flower, -0.25, -0.65, 0, 0.48, 0.16, 0.18, "#70bd7d")
  );
  leaf1.rotation.z = -0.35;

  const leaf2 = addBuild(
    cube(flower, 0.25, -0.4, 0, 0.48, 0.16, 0.18, "#438e62")
  );
  leaf2.rotation.z = 0.35;

  // بتلات مكعبة
  const petalPositions = [
    [-0.24, 0.08, 0],
    [0, 0.25, 0],
    [0.24, 0.08, 0],
    [-0.13, 0.4, 0],
    [0.13, 0.4, 0],
    [0, 0.55, 0]
  ];

  petalPositions.forEach(([px, py, pz], index) => {
    const petal = cube(
      flower,
      px,
      py,
      pz,
      size,
      size * 1.15,
      size,
      color
    );

    addBuild(petal);
  });

  // قلب الزهرة
  addBuild(
    cube(flower, 0, 0.28, 0.15, 0.17, 0.22, 0.17, "#ffe4a9")
  );

  return flower;
}

// زهور الباقة موزعة بشكل متوازن
voxelFlower(bouquet, -1.55, 2.0, 0, "#ff8fc4", 0.27);
voxelFlower(bouquet, -0.78, 2.65, 0, "#ffb1d6", 0.29);
voxelFlower(bouquet, 0, 3.0, 0, "#ff6eae", 0.32);
voxelFlower(bouquet, 0.85, 2.6, 0, "#f8a2d0", 0.29);
voxelFlower(bouquet, 1.55, 2.0, 0, "#d99bff", 0.27);

// غلاف الباقة
const wrapper = new THREE.Group();
bouquet.add(wrapper);

const wrapperLeft = addBuild(
  cube(wrapper, -0.55, 0.05, 0, 0.16, 1.6, 0.18, "#e8b6d4")
);
wrapperLeft.rotation.z = -0.18;

const wrapperRight = addBuild(
  cube(wrapper, 0.55, 0.05, 0, 0.16, 1.6, 0.18, "#e8b6d4")
);
wrapperRight.rotation.z = 0.18;

addBuild(
  cube(wrapper, 0, -0.3, 0, 1.3, 0.18, 0.22, "#f8d1e6")
);

// شريط الباقة
addBuild(
  cube(wrapper, 0, -0.45, 0.2, 0.7, 0.16, 0.12, "#ff6ead")
);

addBuild(
  cube(wrapper, -0.32, -0.65, 0.2, 0.4, 0.12, 0.12, "#ff9ccc")
);

addBuild(
  cube(wrapper, 0.32, -0.65, 0.2, 0.4, 0.12, 0.12, "#ff9ccc")
);

/* =========================
   اسم فطوم المضيء
========================= */

const nameGroup = new THREE.Group();
nameGroup.position.set(0, 2.25, 0.85);
bouquet.add(nameGroup);

async function createNameTexture() {
  try {
    await document.fonts.ready;
  } catch (error) {
    // نكمل بالخط المتاح إذا تعذر تحميل الخط
  }

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 180;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 112px Amiri, serif";
  ctx.shadowColor = "#ff70c5";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#fff0fa";
  ctx.fillText("فطوم", 256, 90);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const namePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.88),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );

  namePlane.position.z = 0.2;
  nameGroup.add(namePlane);
}

createNameTexture();

/* =========================
   قلوب وجزيئات مضيئة
========================= */

const particles = new THREE.Group();
scene.add(particles);

const particleObjects = [];

for (let i = 0; i < 90; i++) {
  const p = new THREE.Mesh(
    new THREE.SphereGeometry(0.035 + Math.random() * 0.04, 8, 8),
    new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? "#ffb5dc" : "#d6c2ff"
    })
  );

  p.position.set(
    (Math.random() - 0.5) * 15,
    Math.random() * 9,
    (Math.random() - 0.5) * 12
  );

  p.userData.speed = 0.003 + Math.random() * 0.009;
  particles.add(p);
  particleObjects.push(p);
}

/* =========================
   حركة الورد
========================= */

let buildProgress = 0;
let buildStarted = false;

function startBouquetBuild() {
  buildProgress = 0;
  buildStarted = true;
  bouquetBuilt = false;

  buildItems.forEach((item) => {
    item.visible = false;
    item.scale.setScalar(0.001);
  });

  statusText.textContent = "الورد يتكوّن لج حبة حبة 🌷";
}

function animateBuild() {
  if (!buildStarted) return;

  buildProgress = Math.min(buildProgress + 0.009, 1);

  const visibleCount = Math.floor(buildProgress * buildItems.length);

  buildItems.forEach((item, index) => {
    if (index < visibleCount) {
      item.visible = true;
      const target = item.userData.targetScale;
      item.scale.setScalar(
        THREE.MathUtils.lerp(item.scale.x, target, 0.18)
      );
    } else {
      item.visible = false;
    }
  });

  if (buildProgress >= 1) {
    buildStarted = false;
    bouquetBuilt = true;
    statusText.textContent = "هذي لج يا فطوم، بكل حب ❤️";
  }
}

/* =========================
   فتح الهدية
========================= */

function showGift() {
  lockScreen.classList.add("unlocked");
  giftUI.classList.add("visible");

  startBouquetBuild();

  // إظهار المشهد بعد فتح الرمز
  controls.enabled = true;
}

/* =========================
   أزرار التحكم
========================= */

musicBtn.addEventListener("click", async () => {
  if (song.paused) {
    try {
      await song.play();
      musicBtn.textContent = "⏸ إيقاف الأغنية";
    } catch (error) {
      musicBtn.textContent = "تعذر التشغيل، اضغطي مرة ثانية";
    }
  } else {
    song.pause();
    musicBtn.textContent = "▶ تشغيل الأغنية";
  }
});

song.addEventListener("play", () => {
  musicBtn.textContent = "⏸ إيقاف الأغنية";
});

song.addEventListener("pause", () => {
  musicBtn.textContent = "▶ تشغيل الأغنية";
});

rotateBtn.addEventListener("click", () => {
  rotating = !rotating;
  rotateBtn.textContent = rotating
    ? "⏸ إيقاف الدوران"
    : "🔄 تشغيل الدوران";
});

replayBtn.addEventListener("click", () => {
  startBouquetBuild();
});

/* =========================
   الحركة المستمرة
========================= */

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  // تموجات البحر
  for (let i = 0; i < waterPositions.count; i++) {
    const x = originalWater[i * 3];
    const z = originalWater[i * 3 + 2];

    const wave =
      Math.sin(x * 0.28 + time * 1.1) * 0.13 +
      Math.cos(z * 0.24 + time * 0.8) * 0.1;

    waterPositions.setY(i, wave);
  }

  waterPositions.needsUpdate = true;
  waterGeometry.computeVertexNormals();

  // الشلالات
  waterfalls.forEach((fall, index) => {
    fall.material.opacity = 0.48 + Math.sin(time * 3 + index) * 0.1;
    fall.position.y = -1.4 + Math.sin(time * 2 + index) * 0.05;
  });

  // الورد
  if (rotating && unlocked) {
    bouquet.rotation.y += 0.003;
  }

  bouquet.position.y = 0.55 + Math.sin(time * 1.2) * 0.08;

  // توهج القمر
  moonGlow.scale.setScalar(1 + Math.sin(time * 0.8) * 0.025);

  // حركة الجزيئات
  particleObjects.forEach((p) => {
    p.position.y += p.userData.speed;

    if (p.position.y > 10) {
      p.position.y = -1;
    }
  });

  // حلقات المنصة
  platformRing.rotation.z += 0.0015;
  innerRing.rotation.z -= 0.001;

  animateBuild();
  controls.update();
  renderer.render(scene, camera);
}

animate();

/* =========================
   توافق الشاشات
========================= */

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
});
