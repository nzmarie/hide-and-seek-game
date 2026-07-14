/**
 * AudioManager — procedurally generated sounds using the Web Audio API.
 * No audio files needed. All sounds are synthesized at runtime.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

/** Resume the AudioContext (must be called from a user gesture) */
export function resumeAudio() {
  getCtx().resume();
}

// ---------------------------------------------------------------------------
// Footsteps
// ---------------------------------------------------------------------------
let footstepInterval: ReturnType<typeof setInterval> | null = null;

function playFootstep(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.15);
  gain.connect(ac.destination);

  const buf = ac.createBuffer(1, ac.sampleRate * 0.12, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.03));
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.connect(gain);
  src.start();
}

export function startFootsteps(isRunning: boolean, muted: boolean) {
  stopFootsteps();
  const interval = isRunning ? 280 : 450;
  footstepInterval = setInterval(() => playFootstep(muted), interval);
}

export function stopFootsteps() {
  if (footstepInterval !== null) {
    clearInterval(footstepInterval);
    footstepInterval = null;
  }
}

// ---------------------------------------------------------------------------
// Heartbeat — plays when seeker is within proximity
// ---------------------------------------------------------------------------
let heartbeatInterval: ReturnType<typeof setInterval> | null = null;

function playHeartbeat(intensity: number) {
  const ac = getCtx();
  const now = ac.currentTime;

  const beat = (time: number) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(60, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.08);
    gain.gain.setValueAtTime(intensity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(time);
    osc.stop(time + 0.12);
  };

  beat(now);
  beat(now + 0.15);
}

export function startHeartbeat(proximityFactor: number) {
  // proximityFactor: 0 = far, 1 = very close
  stopHeartbeat();
  const interval = Math.max(400, 1200 - proximityFactor * 800);
  const volume = 0.1 + proximityFactor * 0.4;
  heartbeatInterval = setInterval(() => playHeartbeat(volume), interval);
}

export function stopHeartbeat() {
  if (heartbeatInterval !== null) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
}

// ---------------------------------------------------------------------------
// One-shot sound effects
// ---------------------------------------------------------------------------

export function playSmokeBomb() {
  const ac = getCtx();
  const bufDuration = 0.6;
  const buf = ac.createBuffer(1, ac.sampleRate * bufDuration, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.2));
  }

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.3, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + bufDuration);

  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;

  const src = ac.createBufferSource();
  src.buffer = buf;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start();
}

export function playTeleport() {
  const ac = getCtx();
  const now = ac.currentTime;

  const osc = ac.createOscillator();
  const gain = ac.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(200, now);
  osc.frequency.exponentialRampToValueAtTime(1200, now + 0.3);

  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.35);
}

export function playFreezeTrap() {
  const ac = getCtx();
  const now = ac.currentTime;

  for (let i = 0; i < 5; i++) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = now + i * 0.05;

    osc.type = 'sine';
    osc.frequency.value = 800 + i * 150;
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  }
}

export function playItemPickup() {
  const ac = getCtx();
  const now = ac.currentTime;

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.setValueAtTime(660, now + 0.1);
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.25);
}

export function playPlayerFound() {
  const ac = getCtx();
  const now = ac.currentTime;

  [440, 554, 659].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = now + i * 0.12;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  });
}

export function playNoiseAlert() {
  const ac = getCtx();
  const now = ac.currentTime;
  [880, 880, 660].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = now + i * 0.1;
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  });
}

export function playAmbience() {
  const ac = getCtx();

  // Low rumble loop
  const buf = ac.createBuffer(2, ac.sampleRate * 4, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.015;
    }
  }

  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 200;

  const gain = ac.createGain();
  gain.gain.value = 0.4;

  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start();

  return src; // caller can call src.stop() to end ambience
}
