
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.querySelector("#world");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080615);
scene.fog = new THREE.FogExp2(0x100a24, 0.012);

const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 500);
camera.position.set(0, 13, 34);
camera.lookAt(0, 5, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

scene.add(new THREE.HemisphereLight(0xaaaaff, 0x24102b, 1.8));

const moonLight = new THREE.PointLight(0xffb9f1, 180, 100);
moonLight.position.set(-15, 19, -18);
scene.add(moonLight);

const pinkLight = new THREE.PointLight(0xff4edb, 85, 45);
pinkLight.position.set(0, 7, 3);
scene.add(pinkLight);

const blueLight = new THREE.PointLight(0x687dff, 100, 60);
blueLight.position.set(15, 8, -12);
scene.add(blueLight);

const world = new THREE.Group();
scene.add(world);

const material = (color, roughness = 0.6, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

function addMesh(geometry, mat, parent, x, y, z) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// النجوم
const starPositions = [];
for (let i = 0; i < 650; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 150,
    8 + Math.random() * 55,
    -35 - Math.random() * 90
  );
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({ color: 0xffe4ff, size: 0.18, transparent: true, opacity: 0.9 })
);
scene.add(stars);

// القمر وهالته
const moon = addMesh(
  new THREE.SphereGeometry(4.1, 48, 48),
  new THREE.MeshBasicMaterial({ color: 0xffd8f2 }),
  scene, -15, 19, -35
);
const moonHalo = addMesh(
  new THREE.SphereGeometry(5.4, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xe98ce5, transparent: true, opacity: 0.11, side: THREE.BackSide }),
  scene, -15, 19, -35
);

// البحر المتموج
const waterGeometry = new THREE.PlaneGeometry(180, 120, 110, 90);
waterGeometry.rotateX(-Math.PI / 2);
const waterMaterial = new THREE.MeshStandardMaterial({
  color: 0x171b50, roughness: 0.22, metalness: 0.55,
  emissive: 0x17103f, emissiveIntensity: 0.35
});
const water = addMesh(waterGeometry, waterMaterial, scene, 0, -1.2, -15);
const waterBase = waterGeometry.attributes.position.array.slice();

const reflection = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 32),
  new THREE.MeshBasicMaterial({
    color: 0xffa8eb, transparent: true, opacity: 0.12,
    blending: THREE.AdditiveBlending, depthWrite: false
  })
);
reflection.rotation.x = -Math.PI / 2;
reflection.position.set(-15, -1.08, -12);
scene.add(reflection);

// جزر صخرية
const islandMat = material(0x252044, 0.9);
const island = addMesh(new THREE.ConeGeometry(12, 9, 7), islandMat, scene, 4, 2.7, -24);
island.scale.set(1.6, 1, 0.8);

// قلعة خيالية
const castle = new THREE.Group();
scene.add(castle);
castle.position.set(4, 5.2, -24);

const stone = material(0x5a477d, 0.65, 0.2);
const darkStone = material(0x302346, 0.8);
const roofMat = material(0xc56ba9, 0.42, 0.3);
const gold = new THREE.MeshStandardMaterial({
  color: 0xffd4a8, emissive: 0xff8cbd, emissiveIntensity: 0.65
});

addMesh(new THREE.BoxGeometry(12, 7, 7), stone, castle, 0, 1.5, 0);
addMesh(new THREE.BoxGeometry(5, 9, 5), darkStone, castle, 0, 7.5, -0.5);

function tower(x, z, height = 8) {
  addMesh(new THREE.CylinderGeometry(1.25, 1.5, height, 12), stone, castle, x, height / 2, z);
  const roof = addMesh(new THREE.ConeGeometry(1.8, 3.5, 12), roofMat, castle, x, height + 1.7, z);
  roof.rotation.y = 0.2;
  addMesh(new THREE.SphereGeometry(0.22, 12, 12), gold, castle, x, height + 3.5, z);
}
tower(-5, -2, 8);
tower(5, -2, 9);
tower(-5, 2, 7);
tower(5, 2, 8);

const gate = addMesh(new THREE.BoxGeometry(2.2, 3.5, 0.25), darkStone, castle, 0, 0.4, 3.62);
const gateGlow = addMesh(new THREE.BoxGeometry(1.4, 2.7, 0.08), gold, castle, 0, 0.55, 3.78);
gateGlow.material.transparent = true;
gateGlow.material.opacity = 0.3;

// نوافذ القلعة المضيئة
for (let x of [-4, -1.7, 1.7, 4]) {
  for (let y of [1.2, 3.2]) {
    const win = addMesh(new THREE.BoxGeometry(0.45, 1.05, 0.12), gold, castle, x, y, 3.58);
    win.material.emissiveIntensity = 1.2;
  }
}

// الشلالات المتوهجة
const waterfallMaterial = new THREE.MeshBasicMaterial({
  color: 0x8deaff, transparent: true, opacity: 0.55,
  blending: THREE.AdditiveBlending, side: THREE.DoubleSide
});
const falls = [];
for (let x of [-10, 10]) {
  const fall = addMesh(new THREE.PlaneGeometry(2.5, 10), waterfallMaterial, scene, 4 + x, -0.2, -22);
  fall.rotation.y = x < 0 ? 0.12 : -0.12;
  falls.push(fall);
}

// منصة الباقة
const platform = new THREE.Group();
world.add(platform);
platform.position.set(0, 0.15, 3);

const platformMat = new THREE.MeshStandardMaterial({
  color: 0x37234d, metalness: 0.75, roughness: 0.25,
  emissive: 0x4b1557, emissiveIntensity: 0.65
});
addMesh(new THREE.CylinderGeometry(5.8, 6.2, 0.65, 80), platformMat, platform, 0, 0, 0);
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(5.55, 0.055, 12, 100),
  new THREE.MeshBasicMaterial({ color: 0xff8ee7 })
);
ring.rotation.x = Math.PI / 2;
ring.position.y = 0.36;
platform.add(ring);

const ring2 = ring.clone();
ring2.scale.set(0.82, 0.82, 0.82);
ring2.material = new THREE.MeshBasicMaterial({ color: 0x8ddfff });
ring2.position.y = 0.38;
platform.add(ring2);

// باقة طيب
const bouquet = new THREE.Group();
world.add(bouquet);
bouquet.position.set(0, 0.5, 3.2);

const stemMat = material(0x287c58, 0.55);
const leafMat = new THREE.MeshStandardMaterial({
  color: 0x42b879, roughness: 0.4,
  emissive: 0x0d5c3a, emissiveIntensity: 0.6,
  side: THREE.DoubleSide
});
const petalMat = new THREE.MeshPhysicalMaterial({
  color: 0xff8bdc, roughness: 0.18, metalness: 0.15,
  transmission: 0.25, thickness: 0.6,
  transparent: true, opacity: 0.88,
  emissive: 0x9d267c, emissiveIntensity: 0.75,
  side: THREE.DoubleSide
});
const veinMat = new THREE.LineBasicMaterial({
  color: 0xffd6f8, transparent: true, opacity: 0.8
});
const flowerGroups = [];

function makePetal() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.65, 0.35, -0.9, 1.25, 0, 1.85);
  shape.bezierCurveTo(0.9, 1.25, 0.65, 0.35, 0, 0);
  const geometry = new THREE.ShapeGeometry(shape, 18);
  geometry.computeVertexNormals();
  return geometry;
}
const petalGeometry = makePetal();

function makeFlower(x, z, height, scale = 1) {
  const flower = new THREE.Group();
  bouquet.add(flower);
  flower.position.set(x, 0, z);
  flower.scale.setScalar(scale);

  const stem = addMesh(new THREE.CylinderGeometry(0.075, 0.11, height, 10), stemMat, flower, 0, height / 2, 0);
  stem.rotation.z = -x * 0.018;

  // أوراق منحنية
  for (let side of [-1, 1]) {
    const leaf = addMesh(new THREE.SphereGeometry(0.65, 20, 12), leafMat, flower,
      side * 0.48, height * 0.38, 0.02);
    leaf.scale.set(0.95, 0.2, 0.42);
    leaf.rotation.z = side * -0.5;
    leaf.rotation.y = side * 0.45;
  }

  const head = new THREE.Group();
  flower.add(head);
  head.position.y = height;
  head.rotation.x = -0.15;

  // ست بتلات تفتح تدريجياً
  const petals = [];
  for (let i = 0; i < 6; i++) {
    const pivot = new THREE.Group();
    head.add(pivot);
    const angle = (i / 6) * Math.PI * 2;
    pivot.rotation.y = angle;
    pivot.rotation.x = 0.45;
    const petal = addMesh(petalGeometry, petalMat, pivot, 0, 0.03, 0);
    petal.rotation.x = -0.28;
    petal.scale.set(0.82, 0.82, 0.82);

    // عروق مضيئة داخل البتلة
    const points = [
      new THREE.Vector3(0, 0.08, 0.035),
      new THREE.Vector3(0, 0.55, 0.04),
      new THREE.Vector3(0, 1.2, 0.025),
      new THREE.Vector3(0, 1.72, 0.01)
    ];
    const vein = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      veinMat
    );
    pivot.add(vein);
    petals.push(pivot);
  }

  const center = addMesh(
    new THREE.SphereGeometry(0.28, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0xffd9a6, emissive: 0xff9d4f, emissiveIntensity: 1.5
    }),
    head, 0, 0.12, 0
  );

  flowerGroups.push({ flower, head, petals, center, offset: Math.random() * 5, height });
  return flower;
}

makeFlower(-2.8, 0.1, 4.5, 0.92);
makeFlower(-1.35, -0.4, 5.6, 1.05);
makeFlower(0.15, -0.55, 6.3, 1.12);
makeFlower(1.65, -0.35, 5.5, 1.04);
makeFlower(3.0, 0.15, 4.6, 0.9);
makeFlower(-0.9, 1.15, 4.3, 0.85);
makeFlower(1.0, 1.05, 4.4, 0.85);

// غلاف الباقة الوردي
const wrapMat = new THREE.MeshStandardMaterial({
  color: 0x9d477e, roughness: 0.35, metalness: 0.35,
  emissive: 0x42133c, emissiveIntensity: 0.6,
  side: THREE.DoubleSide
});
const wrap = addMesh(new THREE.ConeGeometry(3.3, 4.5, 7, 1, true), wrapMat, bouquet, 0, 1.35, 0);
wrap.rotation.x = Math.PI;
wrap.scale.set(1.05, 1, 0.75);

// شريط الباقة
const ribbon = new THREE.Mesh(
  new THREE.TorusGeometry(1.5, 0.13, 12, 60),
  new THREE.MeshStandardMaterial({ color: 0xffb5e7, metalness: 0.4, roughness: 0.25, emissive: 0x8b2c75 })
);
ribbon.position.set(0, 1.3, 0.1);
ribbon.rotation.x = Math.PI / 2;
bouquet.add(ribbon);

// لافتة اسم الباقة
function makeTextTexture(text, color = "#ffe5fa") {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.font = "bold 72px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#ff58d9";
  ctx.shadowBlur = 22;
  ctx.fillStyle = color;
  ctx.fillText(text, 256, 80);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const nameSign = new THREE.Mesh(
  new THREE.PlaneGeometry(4.2, 1.3),
  new THREE.MeshBasicMaterial({
    map: makeTextTexture("باقة طيب"), transparent: true, depthWrite: false
  })
);
nameSign.position.set(0, 2.0, 2.2);
bouquet.add(nameSign);

// أشجار الكرز
const treeTrunk = material(0x39213f, 0.9);
const blossomMat = new THREE.MeshStandardMaterial({
  color: 0xff9ee4, roughness: 0.5,
  emissive: 0xa82e89, emissiveIntensity: 0.55
});
const blossomLight = new THREE.MeshBasicMaterial({
  color: 0xffc9f4, transparent: true, opacity: 0.75
});

function makeTree(x, z, size = 1) {
  const tree = new THREE.Group();
  scene.add(tree);
  tree.position.set(x, -0.8, z);
  tree.scale.setScalar(size);

  const trunk = addMesh(new THREE.CylinderGeometry(0.25, 0.48, 6, 8), treeTrunk, tree, 0, 3, 0);
  trunk.rotation.z = -0.15;

  for (let i = 0; i < 5; i++) {
    const branch = addMesh(new THREE.CylinderGeometry(0.07, 0.16, 3, 7), treeTrunk,
      tree, (i - 2) * 0.75, 5 + (i % 2) * 0.5, 0);
    branch.rotation.z = (i - 2) * 0.3;
  }

  for (let i = 0; i < 34; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1 + Math.random() * 2.3;
    const y = 5 + Math.random() * 3;
    const puff = addMesh(
      new THREE.SphereGeometry(0.35 + Math.random() * 0.3, 10, 10),
      Math.random() > 0.45 ? blossomMat : blossomLight,
      tree,
      Math.cos(angle) * radius, y, Math.sin(angle) * radius
    );
    puff.scale.set(1.2, 0.8, 1);
  }
  return tree;
}
const trees = [
  makeTree(-12, 1, 1.25),
  makeTree(12, -2, 1.2),
  makeTree(-19, -12, 1.5),
  makeTree(19, -15, 1.4)
];

// فوانيس صغيرة
const lanterns = [];
for (let i = 0; i < 9; i++) {
  const lantern = addMesh(
    new THREE.SphereGeometry(0.22, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffc2e8 }),
    scene,
    (Math.random() - 0.5) * 28,
    2 + Math.random() * 7,
    -5 - Math.random() * 20
  );
  lanterns.push(lantern);
}

// جسيمات وردية متطايرة
const particleCount = 850;
const particlePositions = new Float32Array(particleCount * 3);
const particleSpeeds = [];
for (let i = 0; i < particleCount; i++) {
  particlePositions[i * 3] = (Math.random() - 0.5) * 30;
  particlePositions[i * 3 + 1] = Math.random() * 18;
  particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 35;
  particleSpeeds.push(0.15 + Math.random() * 0.55);
}
const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
const particles = new THREE.Points(
  particleGeometry,
  new THREE.PointsMaterial({
    color: 0xffa9e9, size: 0.11, transparent: true,
    opacity: 0.82, blending: THREE.AdditiveBlending
  })
);
scene.add(particles);

// حلقة ضوء حول الباقة
const halo = new THREE.PointLight(0xff65d9, 55, 20);
halo.position.set(0, 5, 4);
scene.add(halo);

const clock = new THREE.Clock();
let openedAt = null;
let bouquetRotation = 0;

document.querySelector("#replayBtn").addEventListener("click", () => {
  openedAt = clock.getElapsedTime();
  flowerGroups.forEach(f => {
    f.petals.forEach(p => {
      p.rotation.x = 0.45;
      p.rotation.z = 0;
    });
  });
});

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // تموج سطح البحر
  const positions = waterGeometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = waterBase[i * 3];
    const z = waterBase[i * 3 + 2];
    positions.array[i * 3 + 1] =
      Math.sin(x * 0.12 + t * 0.8) * 0.18 +
      Math.cos(z * 0.17 + t * 0.65) * 0.14 +
      Math.sin((x + z) * 0.08 + t) * 0.09;
  }
  positions.needsUpdate = true;
  waterGeometry.computeVertexNormals();

  reflection.material.opacity = 0.08 + Math.sin(t * 1.7) * 0.035;
  reflection.scale.x = 0.8 + Math.sin(t * 0.7) * 0.12;

  // فتح بتلات الزهور بالتدريج
  if (openedAt === null) openedAt = 0;
  flowerGroups.forEach((f, index) => {
    const progress = THREE.MathUtils.clamp((t - openedAt - index * 0.28) / 2.8, 0, 1);
    const openAngle = 0.45 + progress * 0.92;
    f.petals.forEach((petal, p) => {
      petal.rotation.x = THREE.MathUtils.lerp(petal.rotation.x, openAngle, 0.045);
      petal.rotation.z = Math.sin(t * 0.65 + p) * 0.035;
    });
    f.flower.rotation.z = Math.sin(t * 0.7 + f.offset) * 0.035;
    f.head.rotation.z = Math.sin(t * 0.8 + f.offset) * 0.04;
  });

  // حركة الباقة الهادئة
  bouquet.position.y = 0.5 + Math.sin(t * 0.8) * 0.12;
  bouquet.rotation.y = Math.sin(t * 0.22) * 0.09;

  // اهتزاز الأشجار والفوانيس
  trees.forEach((tree, i) => {
    tree.rotation.z = Math.sin(t * 0.45 + i) * 0.018;
  });
  lanterns.forEach((lantern, i) => {
    lantern.position.y += Math.sin(t * 1.2 + i) * 0.002;
  });

  // الجسيمات
  const p = particleGeometry.attributes.position;
  for (let i = 0; i < particleCount; i++) {
    p.array[i * 3 + 1] += particleSpeeds[i] * 0.012;
    p.array[i * 3] += Math.sin(t + i) * 0.0018;
    if (p.array[i * 3 + 1] > 19) {
      p.array[i * 3 + 1] = -1;
    }
  }
  p.needsUpdate = true;

  stars.rotation.y = t * 0.002;
  moonHalo.material.opacity = 0.09 + Math.sin(t * 0.7) * 0.025;
  pinkLight.intensity = 75 + Math.sin(t * 1.4) * 12;
  halo.intensity = 48 + Math.sin(t * 1.6) * 10;

  // حركة سينمائية خفيفة للكاميرا
  camera.position.x = Math.sin(t * 0.12) * 0.8;
  camera.position.y = 13 + Math.sin(t * 0.2) * 0.25;
  camera.lookAt(0, 5, 0);

  renderer.render(scene, camera);
}
animate();

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
});
