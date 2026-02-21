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

// --- Card UI 3D Tilt Effect ---
const cards = document.querySelectorAll(".tilt-card");
cards.forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  });
});

// --- High-End SCROLL-LINKED 3D Three.js Engine ---
const canvas = document.getElementById("bg-canvas");
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
// Start camera outside the tunnel
camera.position.set(0, 0, 80);

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Generate a deep 3D Data Tunnel
const particlesCount = 2000;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(particlesCount * 3);
const basePositions = new Float32Array(particlesCount * 3);
const velocities = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount; i++) {
  // Math to create a cylindrical spiral / tunnel stretching deep on Z-axis
  const t = i * 0.1;
  const radius = 20 + Math.random() * 25; // Hollow center radius
  const x = Math.cos(t) * radius;
  const y = Math.sin(t) * radius;
  const z = -(i * 0.4) + 60; // Deep tunnel stretching backwards

  positions[i * 3] = x;
  positions[i * 3 + 1] = y;
  positions[i * 3 + 2] = z;

  basePositions[i * 3] = x;
  basePositions[i * 3 + 1] = y;
  basePositions[i * 3 + 2] = z;

  velocities[i * 3] = 0;
  velocities[i * 3 + 1] = 0;
  velocities[i * 3 + 2] = 0;
}

geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const getParticleColor = (theme) => (theme === "dark" ? 0x00ffcc : 0x2563eb);

const material = new THREE.PointsMaterial({
  size: 0.25,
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

// --- Scroll Tracking Logic ---
let scrollPercent = 0;
let targetScrollPercent = 0;
const scrollProgressBar = document.getElementById("scroll-progress");

document.body.onscroll = () => {
  // Calculate how far down the user has scrolled (0.0 to 1.0)
  targetScrollPercent =
    (document.documentElement.scrollTop || document.body.scrollTop) /
    ((document.documentElement.scrollHeight || document.body.scrollHeight) -
      document.documentElement.clientHeight);

  // Update top progress bar
  scrollProgressBar.style.width = `${targetScrollPercent * 100}%`;
};

// --- Mouse Interaction Physics ---
const mouse = new THREE.Vector2();
window.addEventListener("mousemove", (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();

  // 1. Smoothly interpolate current scroll to target scroll (Lerping)
  scrollPercent += (targetScrollPercent - scrollPercent) * 0.05;

  // 2. Camera Scroll Animation (Fly through the tunnel)
  // Starts at Z=80, flies deep into Z=-400 based on scroll
  camera.position.z = 80 - scrollPercent * 500;
  // Slight camera tilt down as you scroll
  camera.rotation.x = -scrollPercent * 0.3;

  // 3. Twist the tunnel based on scroll and time
  particlesMesh.rotation.z = time * 0.05 + scrollPercent * Math.PI * 1.5;

  // 4. Node Physics (Mouse Repel)
  const posAttribute = geometry.attributes.position;
  const posArray = posAttribute.array;

  // Raycaster to find 3D position of mouse in the world
  const vector = new THREE.Vector3(mouse.x, mouse.y, 0.5);
  vector.unproject(camera);
  const dir = vector.sub(camera.position).normalize();
  const distance = -camera.position.z / dir.z;
  // Approximate mouse position in the 3D space near the camera
  const mouse3D = camera.position
    .clone()
    .add(dir.multiplyScalar(Math.abs(distance || 50)));

  for (let i = 0; i < particlesCount; i++) {
    const ix = i * 3;
    const iy = i * 3 + 1;
    const iz = i * 3 + 2;

    let px = posArray[ix];
    let py = posArray[iy];
    let pz = posArray[iz];

    // Base position with sine wave idle floating
    const bx = basePositions[ix] + Math.sin(time + i) * 0.5;
    const by = basePositions[iy] + Math.cos(time + i) * 0.5;
    const bz = basePositions[iz];

    // Distance from particle to approximate mouse 3D position
    const dx = mouse3D.x - px;
    const dy = mouse3D.y - py;
    const dz = mouse3D.z - pz;
    const distToMouse = Math.sqrt(dx * dx + dy * dy + dz * dz);

    // Repel force
    const interactionRadius = 25;
    if (distToMouse < interactionRadius) {
      const force = (interactionRadius - distToMouse) / interactionRadius;
      velocities[ix] -= (dx / distToMouse) * force * 1.5;
      velocities[iy] -= (dy / distToMouse) * force * 1.5;
      // velocities[iz] -= (dz / distToMouse) * force * 1.5; // Optional: Keep Z stable so tunnel doesn't break
    }

    // Spring force pulling back to original geometry
    velocities[ix] += (bx - px) * 0.05;
    velocities[iy] += (by - py) * 0.05;
    velocities[iz] += (bz - pz) * 0.05;

    // Friction
    velocities[ix] *= 0.85;
    velocities[iy] *= 0.85;
    velocities[iz] *= 0.85;

    posArray[ix] += velocities[ix];
    posArray[iy] += velocities[iy];
    posArray[iz] += velocities[iz];
  }

  posAttribute.needsUpdate = true;
  renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
