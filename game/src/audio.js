// Momo and the Firefly Jar — small sounds, made with the Web Audio API.
// No sound file is loaded: every chime is an oscillator started on a click,
// so the game stays a handful of static files with no network request.

let audio = null;

function context() {
  if (audio === null) {
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      audio = Ctor ? new Ctor() : false;
    } catch {
      audio = false;
    }
  }
  return audio || null;
}

// One soft note: a sine tone that fades out, like a struck glass.
function note(freq, delay, length, volume) {
  const ctx = context();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export function playPickup() {
  note(880, 0, 0.35, 0.12);
  note(1318, 0.07, 0.4, 0.09);
}

export function playLantern() {
  note(523, 0, 0.5, 0.1);
  note(659, 0.1, 0.5, 0.1);
  note(784, 0.2, 0.7, 0.11);
}

export function playUnlock() {
  note(392, 0, 0.25, 0.12);
  note(587, 0.12, 0.6, 0.12);
}

export function playEnding() {
  const tune = [523, 659, 784, 1046, 784, 1046];
  tune.forEach((freq, i) => note(freq, i * 0.16, 0.55, 0.1));
}

export function playClick() {
  note(660, 0, 0.12, 0.05);
}
