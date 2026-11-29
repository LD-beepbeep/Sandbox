const stage = document.getElementById("stage");
const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d", { alpha: false });
const audioPlayer = document.getElementById("audio-player");
const fileInput = document.getElementById("audio-file");
const playButton = document.getElementById("play-button");
const playSymbol = document.getElementById("play-symbol");
const seekBar = document.getElementById("seek-bar");
const engineStatus = document.getElementById("engine-status");
const stageEmpty = document.getElementById("stage-empty");
const visualTitle = document.getElementById("visual-title");
const exportButton = document.getElementById("export-video");
const exportProgress = document.getElementById("export-progress");
const exportResult = document.getElementById("export-result");
const downloadVideo = document.getElementById("download-video");
const toast = document.getElementById("toast");

const palettes = {
  afterglow: { a: 28, b: 346, c: 47, bg: 258 },
  ultraviolet: { a: 184, b: 286, c: 326, bg: 247 },
  deepsea: { a: 168, b: 207, c: 253, bg: 212 },
  acid: { a: 79, b: 141, c: 185, bg: 129 },
};

let width = 0;
let height = 0;
let pixelRatio = 1;
let audioUrl = "";
let audioContext = null;
let audioSource = null;
let analyser = null;
let spectrumBuffer = null;
let waveformBuffer = null;
let recordingDestination = null;
let recorder = null;
let recorderChunks = [];
let recordingStream = null;
let exportDuration = 0;
let exportObjectUrl = "";
let frameObjectUrl = "";
let toastTimeout = 0;
let mode = "bloom";
let palette = "afterglow";
let response = 0.68;
let loadedFile = null;

const pointer = { x: 0.5, y: 0.5, active: false };
const ripples = [];
const stars = Array.from({ length: 170 }, () => ({
  x: Math.random(),
  y: Math.random(),
  size: 0.35 + Math.random() * 1.15,
  phase: Math.random() * Math.PI * 2,
}));
const smoothSpectrum = new Float32Array(128);

function resizeCanvas() {
  const bounds = stage.getBoundingClientRect();
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = Math.max(1, bounds.width);
  height = Math.max(1, bounds.height);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function getSpectrum(time) {
  if (analyser && spectrumBuffer) {
    analyser.getByteFrequencyData(spectrumBuffer);
    for (let i = 0; i < smoothSpectrum.length; i++) {
      const sourceIndex = Math.floor((i / smoothSpectrum.length) * spectrumBuffer.length);
      const value = spectrumBuffer[sourceIndex] / 255;
      smoothSpectrum[i] += (value - smoothSpectrum[i]) * 0.24;
    }
    return smoothSpectrum;
  }

  for (let i = 0; i < smoothSpectrum.length; i++) {
    const position = i / smoothSpectrum.length;
    const movingWave = Math.sin(time * 0.0007 - position * 13);
    const overtone = Math.sin(time * 0.00031 + position * 37);
    const distantPulse = Math.sin(time * 0.00019 + position * 8);
    const value = 0.035 + Math.max(0, movingWave) * 0.11 + Math.max(0, overtone) * 0.055 + Math.max(0, distantPulse) * 0.04;
    smoothSpectrum[i] += (value - smoothSpectrum[i]) * 0.035;
  }
  return smoothSpectrum;
}

function averageBand(spectrum, start, end) {
  let total = 0;
  for (let i = start; i < end; i++) total += spectrum[i] || 0;
  return total / Math.max(1, end - start);
}

function drawBackground(time, colors, bass) {
  ctx.fillStyle = "#08090e";
  ctx.fillRect(0, 0, width, height);

  const cx = width * (0.5 + (pointer.x - 0.5) * 0.075);
  const cy = height * (0.49 + (pointer.y - 0.5) * 0.07);
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.68);
  glow.addColorStop(0, `hsla(${colors.a}, 55%, 28%, ${0.08 + bass * 0.17})`);
  glow.addColorStop(0.48, `hsla(${colors.b}, 52%, 18%, 0.12)`);
  glow.addColorStop(1, `hsla(${colors.bg}, 44%, 5%, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  for (const star of stars) {
    const twinkle = 0.28 + (Math.sin(time * 0.001 + star.phase) + 1) * 0.23;
    const drift = Math.sin(time * 0.00016 + star.phase) * 3;
    ctx.beginPath();
    ctx.arc(star.x * width + drift, star.y * height, star.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(239, 230, 216, ${twinkle})`;
    ctx.fill();
  }
}

function drawBloom(cx, cy, radius, spectrum, colors, beat, time) {
  const count = 156;
  const base = radius * 0.24;
  const energyScale = radius * response;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.000025);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const value = spectrum[Math.floor((i / count) * spectrum.length)] || 0;
    const length = radius * (0.1 + value * 0.88) * (0.5 + response);
    const inner = base + radius * value * 0.13;
    const outer = inner + length;
    const hue = i % 3 === 0 ? colors.a : i % 3 === 1 ? colors.b : colors.c;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.strokeStyle = `hsla(${hue}, 94%, ${62 + value * 14}%, ${0.38 + value * 0.58})`;
    ctx.lineWidth = 0.65 + value * 1.1;
    ctx.lineCap = "round";
    ctx.shadowColor = `hsl(${hue}, 100%, 66%)`;
    ctx.shadowBlur = 3 + value * 11;
    ctx.stroke();
  }
  ctx.restore();

  const coreRadius = radius * (0.082 + beat * 0.08 + energyScale * 0.025);
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius * 2.5);
  core.addColorStop(0, `hsla(${colors.c}, 95%, 89%, .87)`);
  core.addColorStop(0.13, `hsla(${colors.a}, 96%, 68%, .57)`);
  core.addColorStop(0.48, `hsla(${colors.b}, 95%, 57%, .12)`);
  core.addColorStop(1, `hsla(${colors.b}, 95%, 57%, 0)`);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, coreRadius * 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, coreRadius * 0.52, 0, Math.PI * 2);
  ctx.fillStyle = `hsla(${colors.c}, 94%, 84%, .85)`;
  ctx.fill();
}

function drawOrbit(cx, cy, radius, spectrum, colors, beat, time) {
  const paths = [
    { x: radius * 0.87, y: radius * 0.34, rotation: time * 0.00011, hue: colors.a },
    { x: radius * 0.74, y: radius * 0.53, rotation: -time * 0.000085, hue: colors.b },
    { x: radius * 0.55, y: radius * 0.78, rotation: time * 0.00006, hue: colors.c },
    { x: radius * 0.96, y: radius * 0.2, rotation: -time * 0.000045, hue: colors.a },
  ];

  for (let p = 0; p < paths.length; p++) {
    const orbit = paths[p];
    ctx.beginPath();
    ctx.ellipse(cx, cy, orbit.x, orbit.y, orbit.rotation, 0, Math.PI * 2);
    ctx.strokeStyle = `hsla(${orbit.hue}, 78%, 67%, ${0.14 + p * 0.045})`;
    ctx.lineWidth = p === 1 ? 1 : 0.65;
    ctx.stroke();

    const points = 3 + p;
    for (let j = 0; j < points; j++) {
      const value = spectrum[(p * 19 + j * 13) % spectrum.length] || 0;
      const angle = time * (0.00025 + p * 0.000055) * (j % 2 ? -1 : 1) + (j / points) * Math.PI * 2 + p;
      const ex = orbit.x * Math.cos(angle);
      const ey = orbit.y * Math.sin(angle);
      const x = cx + ex * Math.cos(orbit.rotation) - ey * Math.sin(orbit.rotation);
      const y = cy + ex * Math.sin(orbit.rotation) + ey * Math.cos(orbit.rotation);
      const dotRadius = 1.5 + value * 7 + beat * 2;
      ctx.beginPath();
      ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${j % 2 ? colors.c : orbit.hue}, 94%, ${66 + value * 15}%, .86)`;
      ctx.shadowColor = `hsl(${orbit.hue}, 100%, 70%)`;
      ctx.shadowBlur = 6 + value * 13;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  drawBloom(cx, cy, radius * (0.28 + beat * 0.06), spectrum, colors, beat * 0.35, time * 0.22);
}

function drawSignal(cx, cy, radius, spectrum, colors, beat, time) {
  const amplitude = radius * (0.29 + response * 0.37);
  const points = waveformBuffer ? waveformBuffer.length : 512;

  if (analyser && waveformBuffer) analyser.getByteTimeDomainData(waveformBuffer);
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points; i++) {
    const x = (i / (points - 1)) * width;
    let sample;
    if (waveformBuffer) {
      sample = (waveformBuffer[i] - 128) / 128;
    } else {
      const u = i / points;
      sample = Math.sin(u * 18 + time * 0.0014) * 0.19
        + Math.sin(u * 47 - time * 0.0008) * 0.1
        + Math.sin(u * 8 + time * 0.0005) * 0.08;
    }
    const y = cy + sample * amplitude * (1 + beat * 0.55);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  const line = ctx.createLinearGradient(0, cy - amplitude, width, cy + amplitude);
  line.addColorStop(0, `hsla(${colors.a}, 95%, 71%, .9)`);
  line.addColorStop(0.52, `hsla(${colors.c}, 100%, 83%, .95)`);
  line.addColorStop(1, `hsla(${colors.b}, 94%, 68%, .88)`);
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.5 + beat * 1.8;
  ctx.shadowBlur = 17;
  ctx.shadowColor = `hsl(${colors.a}, 100%, 67%)`;
  ctx.stroke();
  ctx.restore();

  const barY = height * 0.78;
  const barCount = 104;
  const gap = Math.max(1.3, width / (barCount * 8));
  const barWidth = (width * 0.76) / barCount;
  for (let i = 0; i < barCount; i++) {
    const value = spectrum[Math.floor((i / barCount) * spectrum.length)] || 0;
    const barHeight = 2 + value * height * 0.16;
    const x = width * 0.12 + i * (barWidth + gap);
    ctx.fillStyle = `hsla(${colors.a + (i / barCount) * (colors.b - colors.a)}, 86%, 67%, ${0.25 + value * 0.65})`;
    ctx.fillRect(x, barY - barHeight / 2, barWidth, barHeight);
  }
}

function drawRipples(time) {
  for (let i = ripples.length - 1; i >= 0; i--) {
    const ripple = ripples[i];
    const progress = (time - ripple.start) / 1150;
    if (progress >= 1) {
      ripples.splice(i, 1);
      continue;
    }
    ctx.beginPath();
    ctx.arc(ripple.x * width, ripple.y * height, progress * Math.min(width, height) * 0.28, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 224, 172, ${(1 - progress) * 0.58})`;
    ctx.lineWidth = 1.2 - progress * 0.6;
    ctx.stroke();
  }
}

function drawCanvasType(time) {
  ctx.save();
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(241, 233, 220, .46)";
  ctx.font = "9px SFMono-Regular, Consolas, monospace";
  ctx.letterSpacing = "1px";
  ctx.fillText("AFTERTONE  /  SIGNAL STUDY", 20, 17);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(241, 233, 220, .52)";
  ctx.fillText(`${mode.toUpperCase()}  ·  ${palette.toUpperCase()}`, width - 20, 17);

  const label = loadedFile ? loadedFile.name.replace(/\.[^.]+$/, "") : "A WORLD IS WAITING FOR A SOUND";
  ctx.textAlign = "left";
  ctx.textBaseline = "bottom";
  ctx.fillStyle = "rgba(241, 233, 220, .58)";
  ctx.font = "8px SFMono-Regular, Consolas, monospace";
  ctx.fillText(label.slice(0, 64).toUpperCase(), 20, height - 18, width * 0.58);
  ctx.textAlign = "right";
  ctx.fillText(`${formatTime(audioPlayer.currentTime || 0)}  /  ${formatTime(audioPlayer.duration || 0)}`, width - 20, height - 18);

  const title = visualTitle.value.trim();
  if (title) {
    const maxWidth = width * 0.7;
    const fontSize = Math.min(42, Math.max(20, width * 0.052));
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.font = `600 ${fontSize}px "Avenir Next", Avenir, "Segoe UI", sans-serif`;
    ctx.shadowBlur = 16;
    ctx.shadowColor = "rgba(0,0,0,.7)";
    ctx.fillStyle = "#fff6e8";
    ctx.fillText(title, width * 0.055, height * 0.86, maxWidth);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffb478";
    ctx.fillRect(width * 0.055, height * 0.87, 28, 2);
  }
  ctx.restore();
}

function draw(time) {
  if (!width || !height) return;
  const colors = palettes[palette];
  const spectrum = getSpectrum(time);
  const bass = averageBand(spectrum, 0, 13);
  const mids = averageBand(spectrum, 13, 66);
  const beat = Math.min(1, bass * (1.1 + response) + mids * 0.22);
  const cx = width * (0.5 + (pointer.x - 0.5) * 0.025);
  const cy = height * 0.51;
  const radius = Math.min(width, height) * 0.44;

  drawBackground(time, colors, bass);
  if (mode === "bloom") drawBloom(cx, cy, radius, spectrum, colors, beat, time);
  else if (mode === "orbit") drawOrbit(cx, cy, radius, spectrum, colors, beat, time);
  else drawSignal(cx, cy, radius, spectrum, colors, beat, time);
  drawRipples(time);
  drawCanvasType(time);

  if (recorder && recorder.state === "recording" && exportDuration) {
    const progress = Math.min(1, (audioPlayer.currentTime || 0) / exportDuration);
    document.getElementById("export-fill").style.width = `${progress * 100}%`;
    document.getElementById("export-clock").textContent = formatTime(audioPlayer.currentTime || 0);
  }
  animationId = requestAnimationFrame(draw);
}

let animationId = requestAnimationFrame(draw);

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "00:00";
  const value = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(value / 60).toString().padStart(2, "0");
  const remainder = (value % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function setEngineState(isPlaying) {
  engineStatus.classList.toggle("is-playing", isPlaying);
  engineStatus.innerHTML = isPlaying ? "<i></i> SIGNAL IN MOTION" : "<i></i> AUDIO STANDING BY";
}

function showError(message) {
  const error = document.getElementById("error-message");
  error.textContent = message;
  error.hidden = false;
}

function clearError() {
  const error = document.getElementById("error-message");
  error.textContent = "";
  error.hidden = true;
}

async function loadAudioFile(file) {
  clearError();
  if (!file) return;
  if (file.size > 500 * 1024 * 1024) {
    showError("That file is over 500 MB. Try a shorter or compressed audio file.");
    return;
  }

  if (audioPlayer.src) {
    audioPlayer.pause();
    URL.revokeObjectURL(audioUrl);
  }
  loadedFile = file;
  audioUrl = URL.createObjectURL(file);
  audioPlayer.src = audioUrl;
  audioPlayer.load();
  document.getElementById("track-name").textContent = file.name;
  document.getElementById("track-subtitle").textContent = `${(file.size / (1024 * 1024)).toFixed(1)} MB · loaded locally`;
  stageEmpty.classList.add("is-hidden");
  playSymbol.textContent = "▶";
  playButton.setAttribute("aria-label", "Play audio");
  seekBar.disabled = false;
  exportButton.disabled = false;
  setEngineState(false);
  document.getElementById("export-result").hidden = true;
  document.getElementById("export-progress").hidden = true;
  if (visualTitle.value.trim() === "") {
    visualTitle.value = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 42);
  }
}

async function createAudioGraph() {
  if (!audioContext) audioContext = new AudioContext();
  if (!audioSource) {
    audioSource = audioContext.createMediaElementSource(audioPlayer);
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.78;
    spectrumBuffer = new Uint8Array(analyser.frequencyBinCount);
    waveformBuffer = new Uint8Array(analyser.fftSize);
    audioSource.connect(analyser);
    analyser.connect(audioContext.destination);
  }
  if (audioContext.state === "suspended") await audioContext.resume();
}

async function togglePlayback() {
  if (!loadedFile) {
    fileInput.click();
    return;
  }
  try {
    await createAudioGraph();
    if (audioPlayer.paused) {
      if (audioPlayer.ended) audioPlayer.currentTime = 0;
      await audioPlayer.play();
    } else if (recorder && recorder.state === "recording") {
      notify("Finish or cancel the video export before pausing.");
    } else {
      audioPlayer.pause();
    }
  } catch (error) {
    showError(`Could not play this audio file: ${error.message}`);
  }
}

function updateTransport() {
  const current = audioPlayer.currentTime || 0;
  const duration = audioPlayer.duration || 0;
  document.getElementById("current-time").textContent = formatTime(current);
  document.getElementById("duration-time").textContent = formatTime(duration);
  seekBar.value = duration ? Math.round((current / duration) * 1000) : 0;
}

function setPalette(nextPalette) {
  palette = nextPalette;
  document.querySelectorAll("[data-palette]").forEach((button) => {
    const selected = button.dataset.palette === palette;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function setMode(nextMode) {
  mode = nextMode;
  document.querySelectorAll("[data-mode]").forEach((button) => {
    const selected = button.dataset.mode === mode;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

document.getElementById("frame-format").addEventListener("change", (event) => {
  stage.dataset.format = event.target.value;
});

function saveStillFrame() {
  canvas.toBlob((blob) => {
    if (!blob) {
      notify("The frame could not be saved. Try again.");
      return;
    }
    if (frameObjectUrl) URL.revokeObjectURL(frameObjectUrl);
    frameObjectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const baseName = (visualTitle.value.trim() || "aftertone-frame").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    anchor.href = frameObjectUrl;
    anchor.download = `${baseName || "aftertone-frame"}.png`;
    anchor.click();
    const flash = document.getElementById("stage-flash");
    flash.classList.remove("flash");
    void flash.offsetWidth;
    flash.classList.add("flash");
    notify("Still frame saved as a PNG.");
  }, "image/png");
}

function setExportButton(isRecording) {
  if (isRecording) {
    exportButton.innerHTML = '<span class="export-glyph" aria-hidden="true">■</span><span><b>STOP EXPORT</b><small>Finish this video now</small></span><span class="export-arrow" aria-hidden="true">×</span>';
  } else {
    exportButton.innerHTML = '<span class="export-glyph" aria-hidden="true">◉</span><span><b>EXPORT VIDEO</b><small>Audio + image · WebM</small></span><span class="export-arrow" aria-hidden="true">↗</span>';
  }
}

function stopRecording(cancelled = false) {
  if (!recorder || recorder.state === "inactive") return;
  recorder.cancelled = cancelled;
  if (audioPlayer && !audioPlayer.paused) audioPlayer.pause();
  recorder.stop();
}

async function startVideoExport() {
  if (!loadedFile) {
    notify("Choose an audio file before exporting.");
    return;
  }
  if (!canvas.captureStream || !window.MediaRecorder) {
    showError("Video export is not supported in this browser. You can still save a PNG frame.");
    return;
  }
  const duration = audioPlayer.duration;
  if (!Number.isFinite(duration) || duration <= 0) {
    notify("Wait for the audio file to finish loading, then try again.");
    return;
  }

  try {
    await createAudioGraph();
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    recordingDestination = audioContext.createMediaStreamDestination();
    audioSource.connect(recordingDestination);
    const videoStream = canvas.captureStream(30);
    recordingStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...recordingDestination.stream.getAudioTracks(),
    ]);

    const mimeTypes = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type));
    recorder = new MediaRecorder(recordingStream, mimeType ? { mimeType } : undefined);
    recorderChunks = [];
    exportDuration = duration;
    recorder.cancelled = false;
    recorder.ondataavailable = (event) => {
      if (event.data.size) recorderChunks.push(event.data);
    };
    recorder.onerror = (event) => {
      showError(`Video export failed: ${event.error?.message || "recording error"}`);
      stopRecording(true);
    };
    recorder.onstop = finishVideoExport;
    recorder.start(500);
    exportProgress.hidden = false;
    exportResult.hidden = true;
    document.getElementById("export-message").textContent = "RENDERING YOUR WORLD…";
    document.getElementById("export-fill").style.width = "0%";
    setExportButton(true);
    exportButton.classList.add("is-recording");
    await audioPlayer.play();
  } catch (error) {
    showError(`Could not start video export: ${error.message}`);
    if (recorder && recorder.state !== "inactive") stopRecording(true);
    else if (recordingStream) recordingStream.getTracks().forEach((track) => track.stop());
  }
}

function finishVideoExport() {
  const cancelled = recorder.cancelled;
  if (recordingStream) recordingStream.getTracks().forEach((track) => track.stop());
  if (recordingDestination && audioSource) {
    try { audioSource.disconnect(recordingDestination); } catch { /* Already disconnected. */ }
  }
  recordingDestination = null;
  recordingStream = null;
  exportProgress.hidden = true;
  exportButton.classList.remove("is-recording");
  setExportButton(false);
  document.getElementById("export-fill").style.width = "100%";

  if (cancelled) {
    recorderChunks = [];
    notify("Video export cancelled.");
    return;
  }

  const blob = new Blob(recorderChunks, { type: recorder.mimeType || "video/webm" });
  recorderChunks = [];
  if (!blob.size) {
    showError("No video data was captured. Try playing the audio and exporting again.");
    return;
  }
  if (exportObjectUrl) URL.revokeObjectURL(exportObjectUrl);
  exportObjectUrl = URL.createObjectURL(blob);
  const name = (visualTitle.value.trim() || "aftertone").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  downloadVideo.href = exportObjectUrl;
  downloadVideo.download = `${name || "aftertone"}.webm`;
  document.getElementById("export-result-text").textContent = `Your ${formatTime(exportDuration)} audio-reactive video is ready.`;
  exportResult.hidden = false;
  notify("Your video is rendered. Save it from the download link.");
}

function handleDrop(event) {
  event.preventDefault();
  stage.classList.remove("is-dragging");
  const file = [...event.dataTransfer.files].find((item) => item.type.startsWith("audio/") || /\.(mp3|wav|m4a|ogg|flac|aac)$/i.test(item.name));
  if (file) loadAudioFile(file);
  else notify("Drop an audio file to make a visual.");
}

fileInput.addEventListener("change", (event) => {
  loadAudioFile(event.target.files[0]);
  event.target.value = "";
});

document.getElementById("change-audio").addEventListener("click", () => fileInput.click());
playButton.addEventListener("click", togglePlayback);
audioPlayer.addEventListener("play", () => {
  playSymbol.textContent = "Ⅱ";
  playButton.setAttribute("aria-label", "Pause audio");
  setEngineState(true);
});
audioPlayer.addEventListener("pause", () => {
  playSymbol.textContent = "▶";
  playButton.setAttribute("aria-label", loadedFile ? "Play audio" : "Choose an audio file");
  setEngineState(false);
});
audioPlayer.addEventListener("ended", () => {
  if (recorder && recorder.state === "recording") {
    document.getElementById("export-fill").style.width = "100%";
    stopRecording(false);
  }
});
audioPlayer.addEventListener("timeupdate", updateTransport);
audioPlayer.addEventListener("durationchange", updateTransport);
audioPlayer.addEventListener("error", () => {
  if (loadedFile) showError("This audio format could not be decoded by the browser. Try a WAV, MP3 or M4A file.");
});

seekBar.addEventListener("input", () => {
  if (Number.isFinite(audioPlayer.duration)) audioPlayer.currentTime = (Number(seekBar.value) / 1000) * audioPlayer.duration;
});

document.querySelectorAll("[data-mode]").forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
document.querySelectorAll("[data-palette]").forEach((button) => button.addEventListener("click", () => setPalette(button.dataset.palette)));

const energySlider = document.getElementById("energy-slider");
energySlider.addEventListener("input", () => {
  response = Number(energySlider.value) / 100;
  energySlider.style.setProperty("--fill", `${energySlider.value}%`);
  document.getElementById("energy-value").textContent = `${energySlider.value}%`;
});

visualTitle.addEventListener("input", () => {
  visualTitle.value = visualTitle.value.replace(/[\r\n]/g, " ");
});

document.getElementById("save-frame").addEventListener("click", saveStillFrame);
exportButton.addEventListener("click", () => {
  if (recorder && recorder.state === "recording") stopRecording(true);
  else startVideoExport();
});
document.getElementById("dismiss-export").addEventListener("click", () => { exportResult.hidden = true; });

stage.addEventListener("dragover", (event) => {
  event.preventDefault();
  stage.classList.add("is-dragging");
});
stage.addEventListener("dragleave", (event) => {
  if (!stage.contains(event.relatedTarget)) stage.classList.remove("is-dragging");
});
stage.addEventListener("drop", handleDrop);
stage.addEventListener("pointermove", (event) => {
  const bounds = stage.getBoundingClientRect();
  pointer.x = (event.clientX - bounds.left) / bounds.width;
  pointer.y = (event.clientY - bounds.top) / bounds.height;
  pointer.active = true;
});
stage.addEventListener("pointerleave", () => { pointer.active = false; });
stage.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button, a")) return;
  const bounds = stage.getBoundingClientRect();
  ripples.push({
    x: (event.clientX - bounds.left) / bounds.width,
    y: (event.clientY - bounds.top) / bounds.height,
    start: performance.now(),
  });
  const flash = document.getElementById("stage-flash");
  flash.classList.remove("flash");
  void flash.offsetWidth;
  flash.classList.add("flash");
});

window.addEventListener("resize", resizeCanvas);
if ("ResizeObserver" in window) new ResizeObserver(resizeCanvas).observe(stage);
resizeCanvas();
energySlider.dispatchEvent(new Event("input"));

window.addEventListener("beforeunload", () => {
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  if (exportObjectUrl) URL.revokeObjectURL(exportObjectUrl);
  if (frameObjectUrl) URL.revokeObjectURL(frameObjectUrl);
  if (animationId) cancelAnimationFrame(animationId);
  if (audioContext && audioContext.state !== "closed") audioContext.close();
});
