// --- Theme Toggle ---
const themeBtn = document.getElementById("theme-toggle");
const body = document.body;
const themeIcon = document.getElementById("theme-icon");

const savedTheme = localStorage.getItem("theme") || "dark";
body.setAttribute("data-theme", savedTheme);
updateIcon(savedTheme);

themeBtn.addEventListener("click", () => {
  const currentTheme = body.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  body.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  updateIcon(newTheme);
  updateParticlesColor(newTheme);
});

function updateIcon(theme) {
  themeIcon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon";
}

// --- Card 3D Tilt Effect (UI Interactivity) ---
const cards = document.querySelectorAll(".tilt-card");
cards.forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5; // Max 5 deg tilt
    const rotateY = ((x - centerX) / centerX) * 5;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  });
});

// --- High-End Interactive 3D Physics Background (Three.js) ---
const canvas = document.getElementById("bg-canvas");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 50;

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

const particlesCount = 900;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(particlesCount * 3);
const basePositions = new Float32Array(particlesCount * 3); // Store original positions for spring effect
const velocities = new Float32Array(particlesCount * 3); // For physics

// Spread particles in a wide 3D space
for (let i = 0; i < particlesCount * 3; i++) {
  const val = (Math.random() - 0.5) * 120;
  positions[i] = val;
  basePositions[i] = val;
  velocities[i] = 0;
}

geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const getParticleColor = (theme) => (theme === "dark" ? 0x00ffcc : 0x2563eb);

const material = new THREE.PointsMaterial({
  size: 0.3,
  color: getParticleColor(savedTheme),
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
});

const particlesMesh = new THREE.Points(geometry, material);
scene.add(particlesMesh);

function updateParticlesColor(theme) {
  material.color = new THREE.Color(getParticleColor(theme));
}

// Mouse Tracking for Physics in 3D Space
const mouse = new THREE.Vector2();
const mouse3D = new THREE.Vector3();
let isClicking = false;

window.addEventListener("mousemove", (event) => {
  // Normalize mouse coordinates (-1 to +1)
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Shockwave effect on click
window.addEventListener("mousedown", () => (isClicking = true));
window.addEventListener("mouseup", () => (isClicking = false));
window.addEventListener("touchstart", () => (isClicking = true));
window.addEventListener("touchend", () => (isClicking = false));

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const time = clock.getElapsedTime();

  // Map 2D mouse to 3D space approximate plane
  mouse3D.set(mouse.x * 60, mouse.y * 40, 0);

  const posAttribute = geometry.attributes.position;
  const posArray = posAttribute.array;

  // Apply Physics to each particle
  for (let i = 0; i < particlesCount; i++) {
    const ix = i * 3;
    const iy = i * 3 + 1;
    const iz = i * 3 + 2;

    // Current Position
    let px = posArray[ix];
    let py = posArray[iy];
    let pz = posArray[iz];

    // Base/Original Position (add slight sine wave for idle floating)
    const bx = basePositions[ix] + Math.sin(time + i) * 0.5;
    const by = basePositions[iy] + Math.cos(time + i) * 0.5;
    const bz = basePositions[iz];

    // Distance to Mouse
    const dx = mouse3D.x - px;
    const dy = mouse3D.y - py;
    const dz = mouse3D.z - pz;
    const distToMouse = Math.sqrt(dx * dx + dy * dy + dz * dz);

    // Interaction Force (Repel from mouse)
    let interactionRadius = isClicking ? 40 : 15; // Click makes a huge shockwave
    let force = 0;

    if (distToMouse < interactionRadius) {
      force = (interactionRadius - distToMouse) / interactionRadius;
      // Push away from mouse
      velocities[ix] -= (dx / distToMouse) * force * 2;
      velocities[iy] -= (dy / distToMouse) * force * 2;
      velocities[iz] -= (dz / distToMouse) * force * 2;
    }

    // Spring Force (Pull back to base position)
    velocities[ix] += (bx - px) * 0.05;
    velocities[iy] += (by - py) * 0.05;
    velocities[iz] += (bz - pz) * 0.05;

    // Apply friction/damping
    velocities[ix] *= 0.85;
    velocities[iy] *= 0.85;
    velocities[iz] *= 0.85;

    // Update positions based on velocity
    posArray[ix] += velocities[ix];
    posArray[iy] += velocities[iy];
    posArray[iz] += velocities[iz];
  }

  posAttribute.needsUpdate = true;

  // Slow cinematic rotation of the whole cloud
  particlesMesh.rotation.y = time * 0.05;
  particlesMesh.rotation.x = time * 0.02;

  renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
