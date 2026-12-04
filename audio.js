/* Three stems share one Web Audio clock so they stay in sync.
   Text, images, videos and the gallery work without this script. */
const playButton = document.querySelector('#play-audio');
const progress = document.querySelector('#audio-progress');
const status = document.querySelector('#audio-status');
const layers = [...document.querySelectorAll('[data-audio]')];
let context;
let buffers;
let sources = [];
let gains = [];
let playing = false;
let offset = 0;
let startedAt = 0;
let duration = 0;

async function loadAudio() {
  context ??= new AudioContext();
  await context.resume();
  if (buffers) return;
  status.textContent = 'Chargement des trois pistes…';
  buffers = await Promise.all(layers.map(async (layer) => {
    const response = await fetch(layer.dataset.audio);
    if (!response.ok) throw new Error('Audio unavailable');
    return context.decodeAudioData(await response.arrayBuffer());
  }));
  duration = Math.max(...buffers.map(buffer => buffer.duration));
  status.textContent = '';
}

function stopSources() {
  sources.forEach(source => { source.stop(); source.disconnect(); });
  gains.forEach(gain => gain.disconnect());
  sources = [];
  gains = [];
}

function pause() {
  offset = Math.min(duration, Math.max(0, context.currentTime - startedAt));
  stopSources();
  playing = false;
  playButton.textContent = 'Reprendre';
}

function play() {
  if (offset >= duration) offset = 0;
  const when = context.currentTime + 0.05;
  startedAt = when - offset;
  buffers.forEach((buffer, index) => {
    const gain = context.createGain();
    gain.gain.value = layers[index].checked ? 1 : 0;
    gain.connect(context.destination);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    source.start(when, Math.min(offset, buffer.duration));
    sources.push(source);
    gains.push(gain);
  });
  playing = true;
  playButton.textContent = 'Mettre en pause';
  requestAnimationFrame(updateProgress);
}

function updateProgress() {
  if (!playing) return;
  const position = Math.max(0, context.currentTime - startedAt);
  progress.value = Math.min(100, position / duration * 100);
  if (position >= duration) {
    stopSources();
    playing = false;
    offset = 0;
    playButton.textContent = 'Réécouter';
    return;
  }
  requestAnimationFrame(updateProgress);
}

playButton.addEventListener('click', async () => {
  if (playing) { pause(); return; }
  playButton.disabled = true;
  try {
    await loadAudio();
    play();
  } catch (error) {
    status.textContent = 'Impossible de charger l’audio. Ouvrez la page via un serveur HTTP, ou utilisez les liens vers les pistes ci-dessous.';
  } finally {
    playButton.disabled = false;
  }
});

layers.forEach((layer, index) => {
  layer.addEventListener('change', () => {
    // A short fade avoids clicks when a stem is muted or restored.
    gains[index]?.gain.setTargetAtTime(layer.checked ? 1 : 0, context.currentTime, 0.02);
  });
});
