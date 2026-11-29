const canvas = document.getElementById("field");
const ctx = canvas.getContext("2d");
const densityInput = document.getElementById("density");
const particleCount = document.getElementById("particleCount");
const soundButton = document.getElementById("soundButton");
const fieldId = document.getElementById("fieldId");

let width = 0;
let height = 0;
let dpr = 1;
let particles = [];
let speed = 0.75;
let audioContext = null;
let soundEnabled = false;

const pointer = { x: -1000, y: -1000, active: false };

class Particle {
  constructor(burst = false) {
    this.reset(burst);
  }

  reset(burst = false) {
    this.x = burst ? pointer.x : Math.random() * width;
    this.y = burst ? pointer.y : Math.random() * height;
    this.vx = (Math.random() - 0.5) * 0.18;
    this.vy = (Math.random() - 0.5) * 0.18;
    this.base = 0.45 + Math.random() * 1.15;
    this.phase = Math.random() * Math.PI * 2;
    this.life = burst ? 1 : 0.72 + Math.random() * 0.28;
  }

  update() {
    this.phase += 0.008 * speed;
    this.vx += Math.cos(this.phase + this.y * 0.003) * 0.002 * speed;
    this.vy += Math.sin(this.phase + this.x * 0.003) * 0.002 * speed;

    const dx = pointer.x - this.x;
    const dy = pointer.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (pointer.active && distance < 180) {
      const force = (1 - distance / 180) * 0.018;
      this.vx += dx * force * 0.012;
      this.vy += dy * force * 0.012;
    }

    this.vx *= 0.995;
    this.vy *= 0.995;
    this.x += this.vx * speed;
    this.y += this.vy * speed;

    if (this.x < -20) this.x = width + 20;
    if (this.x > width + 20) this.x = -20;
    if (this.y < -20) this.y = height + 20;
    if (this.y > height + 20) this.y = -20;
  }

  draw() {
    const glow = 0.38 + Math.sin(this.phase) * 0.12;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.base, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(213, 222, 195, ${glow * this.life})`;
    ctx.fill();
  }
}

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  setDensity(Number(densityInput.value));
}

function setDensity(count) {
  densityInput.style.setProperty("--fill", `${((count - 30) / 150) * 100}%`);
  particleCount.textContent = count;
  while (particles.length < count) particles.push(new Particle());
  if (particles.length > count) particles.length = count;
}

function drawConnections() {
  const maxDistance = width < 700 ? 72 : 92;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < maxDistance) {
        const alpha = (1 - distance / maxDistance) * 0.09;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(198, 205, 183, ${alpha})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, width, height);
  for (const particle of particles) {
    particle.update();
    particle.draw();
  }
  drawConnections();
  requestAnimationFrame(animate);
}

function playTone(x, y) {
  if (!soundEnabled) return;
  if (!audioContext) audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  const frequency = 180 + (x / width) * 420;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.35, audioContext.currentTime + 0.35);
  filter.type = "lowpass";
  filter.frequency.value = 900;
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.055, audioContext.currentTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.5);
  oscillator.connect(filter).connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.52);
}

window.addEventListener("resize", resize);
window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.active = true;
});
window.addEventListener("pointerleave", () => {
  pointer.active = false;
});
window.addEventListener("pointerdown", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  for (let i = 0; i < 14; i++) particles.push(new Particle(true));
  if (particles.length > 220) particles.splice(0, particles.length - 220);
  playTone(pointer.x, pointer.y);
});

densityInput.addEventListener("input", (event) => setDensity(Number(event.target.value)));

document.querySelectorAll("[data-speed]").forEach((button) => {
  button.addEventListener("click", () => {
    speed = Number(button.dataset.speed);
    document.querySelectorAll("[data-speed]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});

soundButton.addEventListener("click", async () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.setAttribute("aria-label", soundEnabled ? "Disable sound" : "Enable sound");
  if (soundEnabled) {
    audioContext ||= new AudioContext();
    await audioContext.resume();
  }
});

const fieldNames = ["A-047", "N-218", "V-613", "K-804"];
fieldId.textContent = fieldNames[Math.floor(Math.random() * fieldNames.length)];

resize();
animate();
