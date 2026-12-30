
import * as THREE from "three";

// ======================================
// SETTINGS
// ======================================

const PASSWORD = "0306";
const SONG_URL = "./v14044g50000d9gkigfog65gidgurl1g.mp3";

const lockScreen = document.getElementById("lockScreen");
const message = document.getElementById("message");
const loading = document.getElementById("loading");
const dots = [...document.querySelectorAll(".dot")];

const audio = new Audio(SONG_URL);
audio.loop = true;
audio.volume = 0.7;

let enteredCode = "";
let unlocked = false;
let spinning = true;
let building = false;
let buildStart = 0;
let finished = false;

// ======================================
// THREE SCENE
// ======================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11142f);
scene.fog = new THREE.FogExp2(0x171735, 0.014);

const camera = new THREE.PerspectiveCamera(
  45,
  innerWidth / innerHeight,
  0.1,
  150
);

camera.position.set(0, 3.5, 12);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.getElementById("app").appendChild(renderer.domElement);

// ======================================
// LIGHTS
// ======================================

scene.add(new THREE.HemisphereLight(0xaaa9e8, 0x1b1939, 2));

const moonLight = new THREE.DirectionalLight(0xffd8ee, 2.5);
moonLight.position.set(-6, 10, 5);
scene.add(moonLight);

const pinkLight = new THREE.PointLight(0xff73c8, 5, 18);
pinkLight.position.set(0, 4, 3);
scene.add(pinkLight);

const blueLight = new THREE.PointLight(0x557eff, 3, 25);
blueLight.position.set(5, 3, -8);
scene.add(blueLight);

// ======================================
// MOON AND STARS
// ======================================

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.85, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xffe6f4 })
);

moon.position.set(-5, 5.5, -13);
scene.add(moon);

const moonHalo = new THREE.Mesh(
  new THREE.SphereGeometry(1.1, 32, 32),
  new THREE.MeshBasicMaterial({
    color: 0xf5b8e3,
    transparent: true,
    opacity: 0.12
  })
);

moonHalo.position.copy(moon.position);
scene.add(moonHalo);

const starPositions = [];

for (let i = 0; i < 550; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 65,
    Math.random() * 18 + 1,
    -Math.random() * 35 - 5
  );
}

const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xffe9fa,
    size: 0.06,
    transparent: true,
    opacity: 0.9
  })
);

scene.add(stars);

// ======================================
// DISTANT ISLANDS AND CASTLE
// ======================================

const scenery = new THREE.Group();
scene.add(scenery);

const islandMaterial = new THREE.MeshStandardMaterial({
  color: 0x25234a,
  roughness: 0.9
});

function box(parent, x, y, z, sx, sy, sz, color, glow = false) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.7,
    emissive: glow ? color : 0x000000,
    emissiveIntensity: glow ? 0.35 : 0
  });

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );

  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

box(scenery, -7, 0.3, -11, 5, 1.4, 3, 0x28234d);
box(scenery, 7, 0.2, -13, 5, 1.3, 3, 0x29264f);

// Castle body
const castle = new THREE.Group();
scenery.add(castle);

box(castle, -6, 2.2, -11, 3.3, 3.2, 2.4, 0x49416c);
box(castle, -6, 4, -11, 3.7, 0.4, 2.7, 0x72618d);

for (let i = 0; i < 4; i++) {
  const x = -7.3 + i * 0.85;

  box(castle, x, 4.5, -11, 0.55, 1.2, 0.55, 0x6e5b90);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.48, 1, 4),
    new THREE.MeshStandardMaterial({ color: 0xd38ac0 })
  );

  roof.position.set(x, 5.6, -11);
  castle.add(roof);
}

// Castle glowing windows
for (let i = 0; i < 5; i++) {
  box(
    castle,
    -7.1 + i * 0.55,
    2.4,
    -9.77,
    0.16,
    0.35,
    0.05,
    0xffd5a8,
    true
  );
}

// Waterfall-like light strips
for (let i = 0; i < 3; i++) {
  const fall = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 2.5),
    new THREE.MeshBasicMaterial({
      color: 0x89baff,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    })
  );

  fall.position.set(-8 + i * 1.3, 0.7, -9.2);
  scenery.add(fall);
}

// ======================================
// PIXEL CHERRY TREES
// ======================================

const treeMaterial = new THREE.MeshStandardMaterial({
  color: 0x28664c
});

function makeTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  tree.position.set(x, -0.8, z);
  tree.scale.setScalar(scale);
  scene.add(tree);

  box(tree, 0, 1.3, 0, 0.35, 2.7, 0.35, 0x604052);

  const petals = [
    [-0.8, 2.5, 0],
    [0, 3.1, 0],
    [0.8, 2.5, 0],
    [-0.4, 2.9, 0.5],
    [0.4, 2.9, -0.5],
    [0, 2.2, 0.6],
    [-0.9, 2.1, -0.3],
    [0.9, 2.1, 0.3]
  ];

  petals.forEach((p, i) => {
    box(
      tree,
      p[0],
      p[1],
      p[2],
      0.85,
      0.75,
      0.85,
      i % 2 ? 0xf28cbd : 0xc96ab0,
      true
    );
  });

  return tree;
}

makeTree(-5, 1, 1.1);
makeTree(5, 0, 0.9);
makeTree(7, 3, 0.65);

// ======================================
// OCEAN
// ======================================

const waterGeometry = new THREE.PlaneGeometry(
  100, 100, 100, 100
);

waterGeometry.rotateX(-Math.PI / 2);

const waterMaterial = new THREE.MeshStandardMaterial({
  color: 0x183b70,
  roughness: 0.2,
  metalness: 0.5,
  emissive: 0x091d4c,
  emissiveIntensity: 0.5,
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

for (let i = 0; i < 45; i++) {
  const width = 0.1 + Math.random() * 0.45;

  const piece = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.018, 0.08),
    new THREE.MeshBasicMaterial({
      color: i % 2 ? 0xffb8e0 : 0xbacaff,
      transparent: true,
      opacity: 0.35
    })
  );

  piece.position.set(
    -3.8 + (Math.random() - 0.5) * 1.8,
    -1.72,
    2 - i * 0.3
  );

  reflection.add(piece);
}

// ======================================
// GIFT PLATFORM
// ======================================

const platform = new THREE.Group();
scene.add(platform);

const base = new THREE.Mesh(
  new THREE.CylinderGeometry(1.8, 2, 0.32, 48),
  new THREE.MeshStandardMaterial({
    color: 0x443456,
    metalness: 0.6,
    roughness: 0.3
  })
);

base.position.y = -1.25;
platform.add(base);

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(1.75, 0.04, 12, 64),
  new THREE.MeshStandardMaterial({
    color: 0xffc3e3,
    emissive: 0x8c366e,
    emissiveIntensity: 0.7
  })
);

ring.rotation.x = Math.PI / 2;
ring.position.y = -1.07;
platform.add(ring);

// ======================================
// VOXEL BOUQUET
// ======================================

const bouquet = new THREE.Group();
platform.add(bouquet);

const buildItems = [];

function pixel(parent, x, y, z, size, color, glow = false) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    emissive: glow ? color : 0x000000,
    emissiveIntensity: glow ? 0.3 : 0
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

// Stems and leaves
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
}

// Pixel tulips
function createTulip(x, y, z, color, size = 1) {
  const group = new THREE.Group();
  bouquet.add(group);
  group.position.set(x, y, z);

  const s = 0.14 * size;

  const petals = [
    [-2, 0], [2, 0],
    [-1, 1], [0, 1], [1, 1],
    [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2],
    [-1, 3], [0, 3], [1, 3]
  ];

  petals.forEach(([px, py], i) => {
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

  for (let i = -1; i <= 1; i++) {
    pixel(group, i * s, 2 * s, s, s, color, true);
  }

  pixel(group, 0, 2 * s, s * 1.8, s, 0xffe5a6, true);
}

const flowers = [
  [-1.25,0.85,0.1,0xf472b6],
  [1.25,0.85,0.1,0xf472b6],
  [-0.65,1.35,0.15,0xf9a8d4],
  [0.65,1.35,0.15,0xf9a8d4],
  [0,1.75,0.2,0xff80bd],
  [-0.45,0.85,0.7,0xfbcfe8],
  [0.45,0.85,0.7,0xfbcfe8]
];

flowers.forEach((f, i) => {
  createStem(f[0], f[1], f[2]);
  createTulip(f[0], f[1], f[2], f[3], i === 4 ? 1.2 : 1);
});

// Wrapper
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

for (let i = -3; i <= 3; i++) {
  pixel(wrapper, i * 0.15, -0.55, 0.65, 0.16, 0xff70b9, true);
}

// ======================================
// FATOOM NAME INSIDE MAIN FLOWER
// ======================================

const textCanvas = document.createElement("canvas");
textCanvas.width = 512;
textCanvas.height = 256;

const ctx = textCanvas.getContext("2d");
ctx.clearRect(0, 0, 512, 256);
ctx.direction = "rtl";
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.font = "bold 115px Amiri, serif";
ctx.shadowColor = "#ff79c9";
ctx.shadowBlur = 35;
ctx.fillStyle = "#fff0f8";
ctx.fillText("فطوم", 256, 128);

const textTexture = new THREE.CanvasTexture(textCanvas);
textTexture.colorSpace = THREE.SRGBColorSpace;

const namePlane = new THREE.Mesh(
  new THREE.PlaneGeometry(0.9, 0.45),
  new THREE.MeshBasicMaterial({
    map: textTexture,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);

namePlane.position.set(0, 1.95, 0.72);
namePlane.scale.setScalar(0.001);
platform.add(namePlane);

// ======================================
// FLOATING PIXEL PARTICLES
// ======================================

const particles = [];

for (let i = 0; i < 75; i++) {
  const particle = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.045, 0.045),
    new THREE.MeshBasicMaterial({
      color: i % 2 ? 0xff9ed0 : 0xc9b5ff
    })
  );

  particle.position.set(
    (Math.random() - 0.5) * 11,
    Math.random() * 5 - 1,
    (Math.random() - 0.5) * 8
  );

  particle.userData.phase = Math.random() * 10;
  scene.add(particle);
  particles.push(particle);
}

// ======================================
// BUILD THE GIFT
// ======================================

function startBuild() {
  buildStart = performance.now();
  building = true;
  finished = false;

  document.getElementById("dedication").classList.remove("show");

  buildItems.forEach(mesh => {
    mesh.scale.setScalar(0.001);
  });

  namePlane.scale.setScalar(0.001);
}

function showGift() {
  if (unlocked) return;
  unlocked = true;

  lockScreen.classList.add("unlocked");
  document.getElementById("hud").classList.add("show");
  document.getElementById("status").classList.add("show");

  startBuild();

  // محاولة تشغيل الموسيقى بعد ضغط المستخدم
  audio.play().then(() => {
    document.getElementById("audioBtn").textContent = "إيقاف الأغنية ♫";
  }).catch(() => {
    document.getElementById("audioBtn").textContent = "تشغيل الأغنية ♫";
  });
}

// ======================================
// PASSWORD KEYPAD
// ======================================

function updateDots() {
  dots.forEach((dot, i) => {
    dot.classList.toggle("filled", i < enteredCode.length);
  });
}

function submitDigit(number) {
  if (unlocked || enteredCode.length >= 4) return;

  enteredCode += number;
  updateDots();

  if (enteredCode.length === 4) {
    if (enteredCode === PASSWORD) {
      message.textContent = "الهدية تنتظرج يا فطوم ♥";
      loading.style.display = "block";

      setTimeout(showGift, 450);
    } else {
      message.textContent = "مو هذا الرمز، حاولي مرة ثانية 🤭";

      setTimeout(() => {
        enteredCode = "";
        updateDots();
        message.textContent = "أربع أرقام تفصلج عن هديتج ♥";
      }, 850);
    }
  }
}

document.querySelectorAll("[data-number]").forEach(button => {
  button.addEventListener("click", () => {
    submitDigit(button.dataset.number);
  });
});

document.getElementById("deleteBtn").addEventListener("click", () => {
  if (unlocked) return;
  enteredCode = enteredCode.slice(0, -1);
  updateDots();
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (unlocked) return;
  enteredCode = "";
  updateDots();
});

// ======================================
// BUTTONS
// ======================================

document.getElementById("replayBtn").addEventListener("click", () => {
  if (unlocked) startBuild();
});

document.getElementById("autoBtn").addEventListener("click", event => {
  spinning = !spinning;
  event.target.textContent =
    "الدوران: " + (spinning ? "تشغيل" : "إيقاف");
});

document.getElementById("audioBtn").addEventListener("click", async event => {
  if (audio.paused) {
    try {
      await audio.play();
      event.target.textContent = "إيقاف الأغنية ♫";
    } catch {
      event.target.textContent = "تعذر تشغيل الأغنية";
    }
  } else {
    audio.pause();
    event.target.textContent = "تشغيل الأغنية ♫";
  }
});

// ======================================
// ANIMATION
// ======================================

const ease = x => 1 - Math.pow(1 - x, 3);

function animate(now) {
  const time = now * 0.001;

  // Ocean waves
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
  platform.position.y = Math.sin(time * 0.8) * 0.06;

  // Shimmering reflection
  reflection.children.forEach((piece, i) => {
    piece.material.opacity =
      0.2 + (Math.sin(time * 2 + i) + 1) * 0.15;
  });

  // Floating particles
  particles.forEach((p, i) => {
    p.position.y += Math.sin(time * 1.3 + i) * 0.001;
    p.rotation.x += 0.003;
    p.rotation.y += 0.006;
  });

  // Build sequence
  if (building) {
    const elapsed = (now - buildStart) / 1000;
    const progress = Math.min(1, elapsed / 7);

    const visible = Math.floor(
      ease(progress) * buildItems.length
    );

    buildItems.forEach((mesh, i) => {
      const local = Math.max(0, Math.min(1, visible - i));
      mesh.scale.setScalar(ease(local));
    });

    const nameProgress = ease(
      Math.max(0, Math.min(1, (elapsed - 5.8) / 1.1))
    );

    namePlane.scale.setScalar(nameProgress);

    if (elapsed > 8 && !finished) {
      finished = true;
      document.getElementById("dedication").classList.add("show");
    }

    if (elapsed > 9) building = false;
  }

  if (unlocked && spinning) {
    bouquet.rotation.y += 0.0035;
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// ======================================
// RESPONSIVE
// ======================================

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
