// --- Theme Toggle Logic ---
const themeBtn = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const body = document.body;

// Check local storage for saved theme, otherwise use dark
const savedTheme = localStorage.getItem("theme") || "dark";
body.setAttribute("data-theme", savedTheme);
updateIcon(savedTheme);

themeBtn.addEventListener("click", () => {
  const currentTheme = body.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  body.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  updateIcon(newTheme);

  // Update Three.js particles color based on theme
  updateParticlesColor(newTheme);
});

function updateIcon(theme) {
  if (theme === "dark") {
    themeIcon.classList.remove("fa-moon");
    themeIcon.classList.add("fa-sun");
  } else {
    themeIcon.classList.remove("fa-sun");
    themeIcon.classList.add("fa-moon");
  }
}

// --- Three.js 3D Background Logic ---
const canvas = document.getElementById("bg-canvas");
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 30;

// Renderer setup
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Particles geometry
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 700; // Number of tech nodes
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
  // Spread particles over a large area
  posArray[i] = (Math.random() - 0.5) * 100;
}

particlesGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(posArray, 3)
);

// Determine initial particle color based on theme
const getParticleColor = (theme) => {
  return theme === "dark" ? 0x00ffcc : 0x2563eb;
};

// Particles material
const particlesMaterial = new THREE.PointsMaterial({
  size: 0.15,
  color: getParticleColor(savedTheme),
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Add some floating connecting lines to simulate an "AI / Microservices Network"
const linesMaterial = new THREE.LineBasicMaterial({
  color: getParticleColor(savedTheme),
  transparent: true,
  opacity: 0.1,
});
const linesMesh = new THREE.LineSegments(particlesGeometry, linesMaterial);
scene.add(linesMesh);

function updateParticlesColor(theme) {
  const newColor = new THREE.Color(getParticleColor(theme));
  particlesMaterial.color = newColor;
  linesMaterial.color = newColor;
}

// Mouse interaction tracking
let mouseX = 0;
let mouseY = 0;

document.addEventListener("mousemove", (event) => {
  mouseX = event.clientX / window.innerWidth - 0.5;
  mouseY = event.clientY / window.innerHeight - 0.5;
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();

  // Slowly rotate the entire network
  particlesMesh.rotation.y = elapsedTime * 0.05;
  particlesMesh.rotation.x = elapsedTime * 0.02;

  linesMesh.rotation.y = elapsedTime * 0.05;
  linesMesh.rotation.x = elapsedTime * 0.02;

  // React to mouse movement (parallax effect)
  camera.position.x += (mouseX * 10 - camera.position.x) * 0.05;
  camera.position.y += (-mouseY * 10 - camera.position.y) * 0.05;
  camera.lookAt(scene.position);

  renderer.render(scene, camera);
}

animate();

// Handle window resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
