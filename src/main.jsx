import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import "./styles.css";

// Cozy Studio: a Three.js-only room. All visible controls are meshes in the scene.
const canvas = document.getElementById("studio-canvas");
const scene = new THREE.Scene(); // describe new three js scene 
scene.background = new THREE.Color("#201b19");
const camera = new THREE.PerspectiveCamera(
  75, // field of view
  innerWidth / innerHeight, // aspect ratio
  0.1, // near clipping plane
  50,
);
camera.position.set(0, 2.6, 6.2); // x , y , z scale 
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); // for rendering the scene
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
const orbit = new OrbitControls(camera, canvas);
orbit.target.set(0, 2, -1); // set the point to orbit around
orbit.enableDamping = true;
orbit.minDistance = 2.2;
orbit.maxDistance = 14;
orbit.maxPolarAngle = Math.PI * 0.49;
orbit.enablePan = false;

const studio = new THREE.Group();
scene.add(studio);
const material = (hex, roughness = 0.8) =>
  new THREE.MeshStandardMaterial({ color: hex, roughness });
const wood = material("#6e4528");
const darkWood = material("#3a2619");
const terracotta = material("#b4795a");
const cream = material("#f0dfca");
const brass = new THREE.MeshStandardMaterial({
  color: "#c89a62",
  metalness: 0.45,
  roughness: 0.35,
  aoMapIntensity: 0.5, // ambient occlusion map intensity
});
function box(width, height, depth, color, x, y, z, parent = studio) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    typeof color === "string" ? material(color) : color,
  );
  mesh.position.set(x, y, z);
  mesh.customDepthMaterial = true; // allows the mesh to cast shadows onto other objects
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(
  top,
  bottom,
  height,
  color,
  x,
  y,
  z,
  parent = studio,
  segments = 24,
) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(top, bottom, height, segments),
    typeof color === "string" ? material(color) : color,
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Floor and walls.
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(8, 8),
  material("#8a5a3a", 0.5),
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
studio.add(floor);
box(8, 3.6, 0.08, terracotta, 0, 1.8, -4);
box(0.08, 3.6, 8, "#a86c50", -4, 1.8, 0);
box(0.08, 3.6, 8, "#a86c50", 4, 1.8, 0);
for (let plank = 0; plank < 16; plank += 1)
  box(0.02, 0.004, 8, "#00", -3.75 + plank * 0.5, 0.004, 0);
for (let ring = 0; ring < 4; ring += 1)
  cylinder(
    2.1 - ring * 0.3,
    2.1 - ring * 0.3,
    0.018,
    ring % 2 ? "#d9a066" : "#8e3b46",
    0,
    0.02 + ring * 0.004,
    -0.6,
    studio,
    88,
  );

// Wall frames, art, record shelf, and warm bulbs.
function wallFrame(x, y, width, height, art, accent) {
  box(width, height, 0.05, darkWood, x, y, -3.94);
  box(width - 0.12, height - 0.12, 0.025, art, x, y, -3.91);
  box(width * 0.65, 0.025, 0.035, accent, x, y - 0.1, -3.87);
}
wallFrame(-3.1, 2.2, 0.8, 1.2, "#5a3d4a", "#d9a066");
wallFrame(-2.2, 2.2, 0.8, 1.2, "#6f4e42", "#d9a066");
wallFrame(2.2, 2.2, 0.8, 1.2, "#5a3d4a", "#d9a066");
wallFrame(3.1, 2.2, 0.8, 1.2, "#6f4e42", "#d9a066");
wallFrame(0, 2.6, 1.5, 1, "#2a1d18", "#e9c58d");
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(0.22, 16, 12),
  new THREE.MeshBasicMaterial({ color: "#d9603b" }),
);
sun.position.set(0, 2.55, -3.86);
sun.scale.z = 0.2;
studio.add(sun);
box(1.6, 0.08, 0.65, wood, 2.6, 1.1, -3.45);
for (let shelf = 0; shelf < 3; shelf += 1)
  box(0.06, 0.8, 0.06, darkWood, 2.0 + shelf * 0.55, 1.5, -3.42);
for (let record = 0; record < 5; record += 1)
  box(
    0.18,
    0.48,
    0.035,
    record % 2 ? "#b77959" : "#40534b",
    2.1 + record * 0.16,
    1.2,
    -3.39,
  );
box(7.7, 0.04, 0.04, brass, 0, 3.45, -3.86);
for (let bulb = 0; bulb < 13; bulb += 1) {
  const x = -3.5 + bulb * 0.58;
  box(0.018, 0.28, 0.018, brass, x, 3.3, -3.86);
  const glow = new THREE.MeshStandardMaterial({
    color: "#ffe0a0",
    emissive: "#f59a50",
    emissiveIntensity: 1.5,
  });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), glow);
  lamp.position.set(x, 3.13, -3.86);
  studio.add(lamp);
}

// Framed plaques on the side walls.
function sidePlaque(x, y, z, artColor, accentColor) {
  const outward = x < 0 ? 1 : -1;
  const frame = material("#3a2619");
  box(0.07, 0.07, 1.15, frame, x, y + 0.52, z);
  box(0.07, 0.07, 1.15, frame, x, y - 0.52, z);
  box(0.07, 1.1, 0.07, frame, x, y, z - 0.54);
  box(0.07, 1.1, 0.07, frame, x, y, z + 0.54);
  box(0.035, 0.88, 0.9, artColor, x + outward * 0.035, y, z);
  box(0.04, 0.04, 0.6, accentColor, x + outward * 0.06, y - 0.1, z);
}
sidePlaque(-3.91, 2.35, -0.9, "#73504b", "#d9a066");
sidePlaque(-3.91, 2.35, 1.6, "#516c62", "#e9c58d");
sidePlaque(3.91, 2.35, -0.9, "#51606d", "#d9a066");
sidePlaque(3.91, 2.35, 1.6, "#795449", "#e9c58d");

// Desk, monitors, keyboard, and chair.
box(3.6, 0.1, 1.2, wood, 0, 1, -3.3);
for (const x of [-1.7, 1.7])
  for (const z of [-2.8, -3.8]) box(0.1, 0.95, 0.1, darkWood, x, 0.475, z);
for (const x of [-0.55, 0.55]) {
  box(0.1, 0.3, 0.1, darkWood, x, 1.2, -3.55);
  box(0.95, 0.6, 0.05, "#1a1a1f", x, 1.65, -3.5);
}
const monitorSynthBars = [];
const monitorSynth = new THREE.Group();
monitorSynth.position.set(-0.55, 1.65, -3.4);
studio.add(monitorSynth);
for (let barIndex = 0; barIndex < 8; barIndex += 1) {
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.28, 0.018),
    new THREE.MeshStandardMaterial({
      color: barIndex % 2 ? "#d9a066" : "#9bc4a5",
      emissive: barIndex % 2 ? "#0000" : "#315b4c",
      emissiveIntensity: 0.5,
    }),
  );
  bar.position.set(-0.32 + barIndex * 0.09, -0.03, 0);
  monitorSynth.add(bar);
  monitorSynthBars.push(bar);
}
for (let knobIndex = 0; knobIndex < 3; knobIndex += 1) {
  const knob = new THREE.Mesh(
    new THREE.CylinderGeometry(0., 0.025, 0.02, 12),
    brass,
  );
  knob.rotation.x = Math.PI / 2;
  knob.position.set(-0.28 + knobIndex * 0.18, 0.2, 0.02);
  monitorSynth.add(knob);
}
box(1, 0.04, 0.3, "#22202c", 0, 1.07, -2.9);
for (let key = 0; key < 12; key += 1)
  box(0.13, 0.035, 0.25, cream, -0.78 + key * 0.14, 1.12, -2.9);
const chair = new THREE.Group();
chair.position.set(0, 0, -2.1);
chair.rotation.y = 0.3;
studio.add(chair);
cylinder(0.36, 0.36, 0.1, "#3b4a5a", 0, 0.55, 0, chair);
cylinder(0.05, 0.05, 0.5, "#555555", 0, 0.27, 0, chair, 12);
cylinder(0.3, 0.3, 0.04, "#333333", 0, 0.03, 0, chair);
box(0.6, 0.55, 0.08, "#3b4a5a", 0, 0.95, 0.3, chair);

// Relaxation corner: a soft sofa, coffee table, books, and floor cushion.
const sofa = new THREE.Group();
sofa.position.set(2.35, 0, 1.55);
studio.add(sofa);
box(2.45, 0.42, 0.95, "#76564d", 0, 0.72, 0, sofa);
box(2.35, 0.9, 0.28, "#805f55", 0, 1.28, 0.32, sofa);
box(0.22, 0.82, 1.05, "#6b4b45", -1.12, 1.02, 0, sofa);
box(0.22, 0.82, 1.05, "#6b4b45", 1.12, 1.02, 0, sofa);
box(0.18, 0.48, 0.18, darkWood, -0.92, 0.28, -0.28, sofa);
box(0.18, 0.48, 0.18, darkWood, 0.92, 0.28, -0.28, sofa);
box(0.42, 0.3, 0.14, "#d09a78", -0.55, 1.13, 0.1, sofa).rotation.z = -0.12;
box(0.42, 0.3, 0.14, "#a9b39a", 0.52, 1.13, 0.1, sofa).rotation.z = 0.12;

const coffeeTable = new THREE.Group();
coffeeTable.position.set(1.05, 0, 0.72);
studio.add(coffeeTable);
cylinder(0.62, 0.62, 0.12, wood, 0, 0.62, 0, coffeeTable, 52);
cylinder(0.08, 0.08, 0.55, brass, 0, 0.3, 0, coffeeTable, 26);
for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
  box(0.48, 0.035, 0.28, angle ? "#b77959" : "#40534b", Math.cos(angle) * 0.18, 0.7, Math.sin(angle) * 0.18, coffeeTable).rotation.y = angle;
}

const floorCushion = box(0.85, 0.18, 0.65, "#b77959", 3.2, 0.2, 1.85);
floorCushion.rotation.y = -0.18;
box(0.42, 0.06, 0.2, cream, 3.2, 0.34, 1.85).rotation.y = -0.18;

// Speakers and synth.
const woofers = [];
function speaker(x) {
  const group = new THREE.Group();
  group.position.set(x, 1.45, -3.4);
  studio.add(group);
  box(0.5, 0.8, 0.45, "#2a211e", 0, 0, 0, group);
  const woofer = cylinder(0.16, 0.16, 0.04, "#111111", 0, -0.1, 0.23, group);
  woofer.rotation.x = Math.PI / 2;
  woofers.push(woofer);
  const tweeter = cylinder(0.05, 0.05, 0.04, "#111111", 0, 0.22, 0.23, group);
  tweeter.rotation.x = Math.PI / 5;
  return group;
}
const leftSpeaker = speaker(-1.5);
const rightSpeaker = speaker(1.5);
const synth = new THREE.Group();
synth.position.set(2.7, 0, -1.2);
synth.rotation.y = -0.5;
studio.add(synth);
box(1.5, 0.12, 0.5, "#1b1b22", 0, 1, 0, synth);
box(1.3, 0.04, 0.25, "#f3ede2", 0, 1.08, 0.1, synth);
for (let key = 0; key < 7; key += 1)
  box(0.05, 0.05, 0.14, "#111111", -0.55 + key * 0.18, 1.1, 0.05, synth);
for (let knob = 0; knob < 4; knob += 1)
  cylinder(
    0.03,
    0.03,
    0.03,
    knob % 2 ? "#e5484d" : "#d9a066",
    -0.5 + knob * 0.15,
    1.07,
    -0.15,
    synth,
    12,
  );

// Guitar, plant, lamp, and lighting.
const guitar = new THREE.Group();
guitar.position.set(-3.6, 0, -2.4);
studio.add(guitar);
const guitarBody = new THREE.Mesh(
  new THREE.SphereGeometry(0.4, 24, 16),
  material("#c47a2c", 0.5),
);
guitarBody.scale.set(0.8, 1, 0.3);
guitarBody.position.y = 0.55;
guitar.add(guitarBody);
cylinder(0.04, 0.04, 1.1, "#3a2a1e", 0, 1.7, 0, guitar, 12);
box(0.1, 0.22, 0.04, "#2a1a10", 0, 2.32, 0, guitar);
cylinder(0.3, 0.22, 0.45, "#9a5a3c", 3.3, 0.22, -3.2);
for (let leaf = 0; leaf < 7; leaf += 1) {
  const angle = (leaf / 7) * Math.PI * 2;
  const leafMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 8),
    material("#3f7a45"),
  );
  leafMesh.scale.set(0.5, 1.4, 0.5);
  leafMesh.position.set(
    3.3 + Math.cos(angle) * 0.22,
    0.9,
    -3.2 + Math.sin(angle) * 0.22,
  );
  studio.add(leafMesh);
}
cylinder(0.03, 0.03, 1.8, "#2a2a2a", -3.3, 0.9, -3.4, studio, 12);
cylinder(0.25, 0.25, 0.03, "#2a2a2a", -3.3, 0.02, -3.4);
const shade = new THREE.Mesh(
  new THREE.CylinderGeometry(0.3, 0.45, 0.45, 24, 1, true),
  new THREE.MeshStandardMaterial({
    color: "#ffd8a0",
    emissive: "#ffa050",
    emissiveIntensity: 0.9,
    side: THREE.DoubleSide,
  }),
);
shade.position.set(-3.3, 1.9, -3.4);
studio.add(shade);
scene.add(new THREE.AmbientLight("#ffd7b0", 0.55));
const lampLight = new THREE.PointLight("#ffa860", 1.3, 10, 2);
lampLight.position.set(-3.3, 1.9, -3.1);
lampLight.castShadow = true;
scene.add(lampLight);
scene.add(new THREE.PointLight("#ff8f5a", 0.7, 9, 2));

// Local audio library and 3D transport controls.
const audio = new Audio();
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const analyser = audioContext.createAnalyser();
analyser.fftSize = 128;
audioContext.createMediaElementSource(audio).connect(analyser);
analyser.connect(audioContext.destination);
const frequencyData = new Uint8Array(analyser.frequencyBinCount);
let songs = [];
let songIndex = 0;
let playing = false;
const interactive = [];
function labelSprite(text, scale = 0.75) {
  const textCanvas = document.createElement("canvas");
  textCanvas.width = 600;
  textCanvas.height = 100;
  const context = textCanvas.getContext("2d");
  context.font = "50px Arial";
  context.fillStyle = "#f1e6d8";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, 300, 50);
  const texture = new THREE.CanvasTexture(textCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true }),
  );
  sprite.scale.set(scale, scale * 0.17, 1);
  return sprite;
}
function control(text, x, action) {
  const group = new THREE.Group();
  group.position.set(x, 0.25, 2.7);
  const body = box(1.08, 0.28, 0.14, "#3a2e30", 0, 0, 0, group);
  body.userData.action = action;
  const label = labelSprite(text);
  label.position.z = 0.1;
  group.add(label);
  group.userData.action = action;
  interactive.push(group);
  scene.add(group);
  return group;
}
let statusLabel = labelSprite("ADD SONGS TO BEGIN", 2.0);

statusLabel.position.set(0, 3.15, 0.25);
scene.add(statusLabel);
const playControl = control("▶ PLAY", -0.55, togglePlayback);
control("◀ PREV", -1.75, previousSong);
control("REPLAY", 0.65, replaySong);
control("NEXT ▶", 1.85, nextSong);
control("＋ SONGS", 3.05, addSongs);
function updatePlayLabel(text) {
  playControl.remove(playControl.children[1]);
  const label = labelSprite(text);
  label.position.z = 0.1;
  playControl.add(label);
}
function updateStatus(text) {
  scene.remove(statusLabel);
  statusLabel = labelSprite(text, 2.0);
  statusLabel.position.set(0, 3.15, 0.25);
  scene.add(statusLabel);
}
function loadSong(index) {
  if (!songs.length) return;
  songIndex = (index + songs.length) % songs.length;
  audio.pause();
  audio.src = URL.createObjectURL(songs[songIndex].file);
  updateStatus(` ${songs[songIndex].name}`);
  audio.play();
}
function addSongs() {
  const picker = document.createElement("input");
  picker.type = "file";
  picker.accept = ".mp3,audio/mpeg,audio/*";
  picker.multiple = true;
  picker.onchange = () => {
    const files = [...picker.files];
    songs.push(
      ...files.map((file) => ({
        name: file.name.replace(/\.[^.]+$/, ""),
        file,
      })),
    );
    audioContext.resume();
    if (songs.length === files.length) loadSong(0);
  };
  picker.click();
}
function togglePlayback() {
  audioContext.resume();
  if (!songs.length) return addSongs();
  if (playing) audio.pause();
  else if (audio.src) audio.play();
  else loadSong(songIndex);
}
function replaySong() {
  if (songs.length) {
    audio.currentTime = 0;
    audio.play();
  }
}
function nextSong() {
  if (songs.length) loadSong(songIndex + 1);
}
function previousSong() {
  if (songs.length) loadSong(songIndex - 1);
}
audio.addEventListener("play", () => {
  playing = true;
  updatePlayLabel("Ⅱ PAUSE");
});
audio.addEventListener("pause", () => {
  playing = false;
  updatePlayLabel("▶ PLAY");
});
audio.addEventListener("ended", nextSong);

function playChord() {
  const now = audioContext.currentTime;
  [261.6, 329.6, 392, 523.3].forEach((frequency) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(now + 1.3);
  });
}
leftSpeaker.userData.action = togglePlayback;
rightSpeaker.userData.action = togglePlayback;
synth.userData.action = () => {
  audioContext.resume();
  playChord();
};
interactive.push(leftSpeaker, rightSpeaker, synth);
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
canvas.addEventListener("pointerup", (event) => {
  const bounds = canvas.getBoundingClientRect();
  pointer.set(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -(((event.clientY - bounds.top) / bounds.height) * 2 - 1),
  );
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(interactive, true)[0];
  if (!hit) return;
  let target = hit.object;
  while (target.parent && !target.userData.action) target = target.parent;
  target.userData.action?.();
});

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  orbit.update();
  analyser.getByteFrequencyData(frequencyData);
  const bass = playing
    ? (frequencyData[0] + frequencyData[1] + frequencyData[2]) / 765
    : 0;
  woofers.forEach((woofer) => woofer.scale.setScalar(1 + bass * 0.25));
  monitorSynthBars.forEach((bar, index) => {
    const frequency = frequencyData[(index * 2) % frequencyData.length] / 255;
    const targetScale = playing
      ? 0.5 + frequency * 2.5
      : 0.55 + Math.sin(clock.getElapsedTime() + index) * 0.08;
    bar.scale.y += (targetScale - bar.scale.y) * 0.18;
  });
  synth.rotation.z = Math.sin(clock.getElapsedTime() * 1.8) * bass * 0.025;
  lampLight.intensity = 1.3 + bass * 0.7;
  renderer.render(scene, camera);
}
animate();
