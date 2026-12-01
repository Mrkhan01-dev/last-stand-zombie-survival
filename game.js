
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ========================================
// LAST STAND 3D - GAME ENGINE
// ========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x687078);
scene.fog = new THREE.FogExp2(0x687078, 0.018);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

document.body.appendChild(renderer.domElement);

// ========================================
// LIGHTING
// ========================================

const ambient = new THREE.HemisphereLight(
  0xb8c5d0,
  0x252322,
  1.7
);
scene.add(ambient);

const sunlight = new THREE.DirectionalLight(0xffd5ad, 2.2);
sunlight.position.set(-25, 45, 20);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);
sunlight.shadow.camera.left = -45;
sunlight.shadow.camera.right = 45;
sunlight.shadow.camera.top = 45;
sunlight.shadow.camera.bottom = -45;
scene.add(sunlight);

// ========================================
// MATERIALS
// ========================================

const materials = {
  ground: new THREE.MeshStandardMaterial({
    color: 0x55534f,
    roughness: 1
  }),
  road: new THREE.MeshStandardMaterial({
    color: 0x292c2d,
    roughness: 0.95
  }),
  concrete: new THREE.MeshStandardMaterial({
    color: 0x77736c,
    roughness: 0.95
  }),
  dark: new THREE.MeshStandardMaterial({
    color: 0x242729,
    roughness: 0.9
  }),
  metal: new THREE.MeshStandardMaterial({
    color: 0x454b4d,
    metalness: 0.65,
    roughness: 0.55
  }),
  clothing: new THREE.MeshStandardMaterial({
    color: 0x333b36,
    roughness: 1
  }),
  skin: new THREE.MeshStandardMaterial({
    color: 0x8d7566,
    roughness: 1
  }),
  zombieSkin: new THREE.MeshStandardMaterial({
    color: 0x71806b,
    roughness: 1
  }),
  red: new THREE.MeshStandardMaterial({
    color: 0x701f1b,
    roughness: 0.9
  })
};

// ========================================
// GROUND AND MAIN ROAD
// ========================================

const asphaltTexture = new THREE.TextureLoader().load(
  "./assets/textures/asphalt_02_diff_1k.jpg",
  () => console.log("Asphalt texture loaded"),
  undefined,
  (error) => console.error("Asphalt texture failed to load", error)
);

asphaltTexture.colorSpace = THREE.SRGBColorSpace;
asphaltTexture.wrapS = THREE.RepeatWrapping;
asphaltTexture.wrapT = THREE.RepeatWrapping;
asphaltTexture.repeat.set(2, 28);

const asphaltMaterial = new THREE.MeshStandardMaterial({
  map: asphaltTexture,
  color: 0xffffff,
  roughness: 0.96,
  metalness: 0
});

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(11, 230),
  asphaltMaterial
);

road.rotation.x = -Math.PI / 2;
road.position.y = 0.015;
road.receiveShadow = true;
scene.add(road);

// Main road markings
for (let z = -105; z < 110; z += 12) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.025, 5),
    new THREE.MeshBasicMaterial({ color: 0xb6aa87 })
  );

  line.position.set(0, 0.04, z);
  scene.add(line);
}

// ========================================
// CONCRETE TEXTURE
// ========================================

const concreteTexture = new THREE.TextureLoader().load(
  "./assets/textures/concrete_wall_008_diff_1k.jpg",
  () => console.log("Concrete texture loaded"),
  undefined,
  (error) => console.error("Concrete texture failed", error)
);

concreteTexture.colorSpace = THREE.SRGBColorSpace;
concreteTexture.wrapS = THREE.RepeatWrapping;
concreteTexture.wrapT = THREE.RepeatWrapping;
concreteTexture.repeat.set(2, 3);

const concreteMaterial = new THREE.MeshStandardMaterial({
  map: concreteTexture,
  color: 0xffffff,
  roughness: 0.96,
  metalness: 0
});

// ========================================
// BUILDING SYSTEM
// ========================================

function createBuilding(x, z, width, height, depth) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    concreteMaterial
  );

  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x11191b,
    roughness: 0.7,
    metalness: 0.2
  });

  const columns = Math.max(2, Math.floor(width / 3));

  for (let floor = 0; floor < Math.floor(height / 3); floor++) {
    for (let col = 0; col < columns; col++) {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.2, 0.08),
        windowMaterial
      );

      win.position.set(
        -width / 2 + (col + 0.5) * (width / columns),
        2 + floor * 3,
        depth / 2 + 0.05
      );

      group.add(win);
    }
  }

  group.position.set(x, 0, z);
  scene.add(group);
}

// ========================================
// RUBBLE SYSTEM
// ========================================

function createRubble(x, z, amount = 12) {
  const rubbleGroup = new THREE.Group();

  const rubbleMaterials = [
    new THREE.MeshStandardMaterial({
      color: 0x77736c,
      roughness: 1
    }),
    new THREE.MeshStandardMaterial({
      color: 0x55534f,
      roughness: 1
    }),
    new THREE.MeshStandardMaterial({
      color: 0x99938a,
      roughness: 1
    })
  ];

  for (let i = 0; i < amount; i++) {
    const size = 0.25 + Math.random() * 0.65;

    const piece = new THREE.Mesh(
      new THREE.BoxGeometry(
        size,
        size * (0.4 + Math.random() * 0.5),
        size
      ),
      rubbleMaterials[
        Math.floor(Math.random() * rubbleMaterials.length)
      ]
    );

    piece.position.set(
      (Math.random() - 0.5) * 5,
      size * 0.25,
      (Math.random() - 0.5) * 5
    );

    piece.rotation.set(
      Math.random() * 0.5,
      Math.random() * Math.PI,
      Math.random() * 0.5
    );

    piece.castShadow = true;
    piece.receiveShadow = true;

    rubbleGroup.add(piece);
  }

  rubbleGroup.position.set(x, 0, z);
  scene.add(rubbleGroup);
}

// ========================================
// ORIGINAL CITY BUILDINGS
// ========================================

createBuilding(-12, -12, 10, 19, 10);
createBuilding(13, -24, 12, 24, 12);
createBuilding(-14, -42, 13, 28, 12);
createBuilding(14, -55, 11, 20, 11);
createBuilding(-13, 18, 12, 17, 12);
createBuilding(14, 20, 13, 25, 12);
createBuilding(-16, 50, 15, 22, 14);
createBuilding(15, 55, 14, 26, 14);

// ========================================
// STREET LIGHTS
// ========================================

function createStreetLight(x, z) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.2, 7, 8),
    materials.metal
  );

  pole.position.set(x, 3.5, z);
  pole.castShadow = true;
  scene.add(pole);

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.12, 0.12),
    materials.metal
  );

  arm.position.set(x + 0.8, 6.8, z);
  scene.add(arm);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xd6b982 })
  );

  bulb.position.set(x + 1.6, 6.6, z);
  scene.add(bulb);
}

for (let z = -45; z <= 45; z += 30) {
  createStreetLight(-6.7, z);
  createStreetLight(6.7, z + 12);
}

// ========================================
// ORIGINAL CITY RUBBLE
// ========================================

createRubble(-5, -12, 15);
createRubble(5, -25, 18);
createRubble(-4, -42, 12);
createRubble(5, -58, 16);
createRubble(-5, -75, 14);
createRubble(4, -95, 18);

// ========================================
// DENSE ABANDONED CITY EXPANSION
// ========================================

function createCityStreet(x, z, width, length) {
  const street = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.08, length),
    asphaltMaterial
  );

  street.position.set(x, 0.025, z);
  street.receiveShadow = true;
  scene.add(street);
}

function createCityExpansion() {

  // Cross streets
  createCityStreet(0, -72, 48, 7);
  createCityStreet(0, -98, 48, 7);

  // Narrow side alleys
  createCityStreet(-14, -85, 3.5, 19);
  createCityStreet(14, -85, 3.5, 19);

  // Additional connecting street sections
  createCityStreet(-23, -72, 3.5, 7);
  createCityStreet(23, -98, 3.5, 7);

  // Additional buildings
  createBuilding(-26, -55, 11, 19, 13);
  createBuilding(26, -55, 11, 16, 13);

  createBuilding(-26, -85, 12, 23, 14);
  createBuilding(26, -85, 12, 20, 14);

  // Additional rubble
  createRubble(-14, -72, 12);
  createRubble(14, -98, 14);
  createRubble(-25, -85, 10);
  createRubble(25, -72, 10);

  console.log("Dense abandoned city expansion loaded");
}

createCityExpansion();

// ========================================
// STREET DEBRIS
// ========================================

function createDebris(x, z, size) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(size, 0),
    materials.concrete
  );

  rock.position.set(x, size * 0.5, z);
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  rock.castShadow = true;
  scene.add(rock);
}

for (let i = 0; i < 65; i++) {
  const x = (Math.random() - 0.5) * 34;
  const z = (Math.random() - 0.5) * 125;

  if (Math.abs(x) > 6) {
    createDebris(x, z, 0.2 + Math.random() * 0.65);
  }
}

// ========================================
// CHARACTER CREATION
// ========================================

function createCharacter(isZombie = false) {
  const group = new THREE.Group();

  const skin = isZombie ? materials.zombieSkin : materials.skin;
  const shirt = isZombie ? materials.red : materials.clothing;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 1.15, 0.48),
    shirt
  );

  body.position.y = 1.55;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 12),
    skin
  );

  head.position.y = 2.35;
  head.castShadow = true;
  group.add(head);

  // Arms
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.95, 0.25),
      shirt
    );

    arm.position.set(side * 0.57, 1.45, 0);
    arm.rotation.z = side * -0.12;
    arm.castShadow = true;
    group.add(arm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 8, 8),
      skin
    );

    hand.position.set(side * 0.59, 0.94, 0);
    group.add(hand);
  }

  // Legs
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.9, 0.34),
      materials.dark
    );

    leg.position.set(side * 0.22, 0.55, 0);
    leg.castShadow = true;
    group.add(leg);
  }

  // Survivor weapon
  if (!isZombie) {
    const gun = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.17, 0.85),
      materials.dark
    );

    gun.position.set(0.45, 1.55, -0.55);
    group.add(gun);
  }

  group.userData.body = body;
  return group;
}

// ========================================
// PLAYER
// ========================================

const player = createCharacter(false);
player.position.set(0, 0, 5);
scene.add(player);

const playerPosition = player.position;
let health = 100;

// ========================================
// ZOMBIES
// ========================================

const zombies = [];

function spawnZombie(x, z) {
  const zombie = createCharacter(true);

  zombie.position.set(x, 0, z);
  scene.add(zombie);

  zombies.push({
    mesh: zombie,
    speed: 0.8 + Math.random() * 0.35,
    damageTimer: 0
  });
}

spawnZombie(-4, -18);
spawnZombie(5, -32);
spawnZombie(-7, -48);
spawnZombie(8, -65);
spawnZombie(0, -85);

// ========================================
// KEYBOARD CONTROLS
// ========================================

const keys = {};

window.addEventListener("keydown", (event) => {
  keys[event.key.toLowerCase()] = true;

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
    .includes(event.key.toLowerCase())
  ) {
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  keys[event.key.toLowerCase()] = false;
});

// ========================================
// CAMERA ROTATION
// ========================================

let cameraYaw = 0;
let cameraPitch = 0.22;
let dragging = false;
let lastX = 0;
let lastY = 0;

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (
    event.clientX < window.innerWidth * 0.38 &&
    event.clientY > window.innerHeight * 0.55
  ) return;

  dragging = true;
  lastX = event.clientX;
  lastY = event.clientY;
});

window.addEventListener("pointerup", () => {
  dragging = false;
});

window.addEventListener("pointermove", (event) => {
  if (!dragging) return;

  cameraYaw -= (event.clientX - lastX) * 0.006;
  cameraPitch += (event.clientY - lastY) * 0.003;

  cameraPitch = THREE.MathUtils.clamp(
    cameraPitch, -0.05, 0.65
  );

  lastX = event.clientX;
  lastY = event.clientY;
});

// ========================================
// MOBILE JOYSTICK
// ========================================

const joystick = document.createElement("div");
const knob = document.createElement("div");

joystick.style.cssText = `
  position:fixed;
  bottom:35px;
  left:22px;
  width:115px;
  height:115px;
  border-radius:50%;
  background:rgba(220,220,220,0.12);
  border:2px solid rgba(255,255,255,0.3);
  z-index:5;
  touch-action:none;
  display:flex;
  align-items:center;
  justify-content:center;
`;

knob.style.cssText = `
  width:48px;
  height:48px;
  border-radius:50%;
  background:rgba(210,210,210,0.5);
  border:2px solid rgba(255,255,255,0.7);
`;

joystick.appendChild(knob);
document.body.appendChild(joystick);

let joyX = 0;
let joyY = 0;
let joyActive = false;

joystick.addEventListener("pointerdown", (event) => {
  joyActive = true;
  joystick.setPointerCapture(event.pointerId);
  updateJoystick(event);
});

joystick.addEventListener("pointermove", (event) => {
  if (joyActive) updateJoystick(event);
});

function updateJoystick(event) {
  const rect = joystick.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;

  const distance = Math.hypot(dx, dy);
  const limit = 34;

  if (distance > limit) {
    dx = dx / distance * limit;
    dy = dy / distance * limit;
  }

  joyX = dx / limit;
  joyY = dy / limit;

  knob.style.transform = `translate(${dx}px, ${dy}px)`;
}

function resetJoystick() {
  joyActive = false;
  joyX = 0;
  joyY = 0;
  knob.style.transform = "translate(0, 0)";
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);

// ========================================
// CAMERA
// ========================================

const cameraTarget = new THREE.Vector3();

function updateCamera() {
  const distance = 7;
  const horizontal = Math.cos(cameraPitch) * distance;

  camera.position.set(
    playerPosition.x + Math.sin(cameraYaw) * horizontal,
    playerPosition.y + 3.1 + Math.sin(cameraPitch) * distance,
    playerPosition.z + Math.cos(cameraYaw) * horizontal
  );

  cameraTarget.set(
    playerPosition.x,
    playerPosition.y + 1.6,
    playerPosition.z
  );

  camera.lookAt(cameraTarget);
}

updateCamera();

// ========================================
// PLAYER UPDATE
// ========================================

const clock = new THREE.Clock();
let walkTime = 0;

function updatePlayer(delta) {
  let forward = 0;
  let sideways = 0;

  if (keys["w"] || keys["arrowup"]) forward += 1;
  if (keys["s"] || keys["arrowdown"]) forward -= 1;
  if (keys["a"] || keys["arrowleft"]) sideways -= 1;
  if (keys["d"] || keys["arrowright"]) sideways += 1;

  forward += -joyY;
  sideways += joyX;

  const inputLength = Math.hypot(forward, sideways);

  if (inputLength > 1) {
    forward /= inputLength;
    sideways /= inputLength;
  }

  const speed = 4.2;

  const directionX =
    Math.sin(cameraYaw) * forward +
    Math.cos(cameraYaw) * sideways;

  const directionZ =
    -Math.cos(cameraYaw) * forward +
    Math.sin(cameraYaw) * sideways;

  playerPosition.x += directionX * speed * delta;
  playerPosition.z += directionZ * speed * delta;

  playerPosition.x = THREE.MathUtils.clamp(
    playerPosition.x, -85, 85
  );

  playerPosition.z = THREE.MathUtils.clamp(
    playerPosition.z, -105, 105
  );

  if (inputLength > 0.08) {
    player.rotation.y = Math.atan2(directionX, directionZ);
    walkTime += delta * 8;
    player.position.y = Math.abs(Math.sin(walkTime)) * 0.06;
  } else {
    player.position.y = 0;
  }
}

// ========================================
// ZOMBIE UPDATE
// ========================================

function updateZombies(delta) {
  for (const enemy of zombies) {
    const mesh = enemy.mesh;

    const dx = playerPosition.x - mesh.position.x;
    const dz = playerPosition.z - mesh.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance > 1.35) {
      mesh.position.x += dx / distance * enemy.speed * delta;
      mesh.position.z += dz / distance * enemy.speed * delta;

      mesh.rotation.y = Math.atan2(dx, dz);
    } else {
      enemy.damageTimer += delta;

      if (enemy.damageTimer > 1.2) {
        health = Math.max(0, health - 8);
        enemy.damageTimer = 0;

        const bar = document.getElementById("health-fill");
        if (bar) bar.style.width = health + "%";

        if (health <= 0) {
          showGameOver();
        }
      }
    }
  }
}

// ========================================
// GAME OVER
// ========================================

let gameOver = false;

function showGameOver() {
  if (gameOver) return;
  gameOver = true;

  const screen = document.createElement("div");

  screen.style.cssText = `
    position:fixed;
    inset:0;
    z-index:20;
    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:center;
    background:rgba(0,0,0,0.88);
    color:white;
    font-family:Arial;
    text-align:center;
  `;

  screen.innerHTML = `
    <h1 style="font-size:42px;color:#c33b31;letter-spacing:5px">
      YOU DIED
    </h1>
    <p style="margin:18px;color:#ccc">
      THE CITY HAS FALLEN.
    </p>
    <button id="restart" style="
      padding:15px 28px;
      background:#8c2924;
      color:white;
      border:0;
      font-size:15px;
      letter-spacing:2px;
      cursor:pointer
    ">RESTART</button>
  `;

  document.body.appendChild(screen);

  document.getElementById("restart").onclick = () => {
    window.location.reload();
  };
}

// ========================================
// LOADING SCREEN
// ========================================

const loading = document.getElementById("loading");

setTimeout(() => {
  if (loading) {
    loading.style.opacity = "0";

    setTimeout(() => loading.remove(), 850);
  }
}, 1500);

// ========================================
// MAIN GAME LOOP
// ========================================

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (!gameOver) {
    updatePlayer(delta);
    updateZombies(delta);
    updateCamera();
  }

  renderer.render(scene, camera);
}

animate();

// ========================================
// RESIZE
// ========================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

console.log("LAST STAND 3D ENGINE INITIALIZED");
