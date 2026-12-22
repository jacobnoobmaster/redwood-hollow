// Sample-based audio engine — 100% real free CC0 / CC-BY recordings (zero synthesized sounds).
// Music: "Enchanted Valley" & "Evening Fall - Harp" by Kevin MacLeod (incompetech.com), CC BY 4.0.
// Ambience & SFX: OpenGameArt.org CC0 / CC-BY contributors (see README.md for full list).

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

const SFX_FILES = {
  // Footsteps (3 variants per surface)
  'step-grass-1': './assets/audio/sfx/step-grass-1.ogg',
  'step-grass-2': './assets/audio/sfx/step-grass-2.ogg',
  'step-grass-3': './assets/audio/sfx/step-grass-3.ogg',
  'step-dirt-1': './assets/audio/sfx/step-dirt-1.ogg',
  'step-dirt-2': './assets/audio/sfx/step-dirt-2.ogg',
  'step-dirt-3': './assets/audio/sfx/step-dirt-3.ogg',
  'step-stone-1': './assets/audio/sfx/step-stone-1.ogg',
  'step-stone-2': './assets/audio/sfx/step-stone-2.ogg',
  'step-stone-3': './assets/audio/sfx/step-stone-3.ogg',
  'step-water-1': './assets/audio/sfx/step-water-1.ogg',
  'step-water-2': './assets/audio/sfx/step-water-2.ogg',
  'step-water-3': './assets/audio/sfx/step-water-3.ogg',
  'step-wood-1': './assets/audio/sfx/step-wood-1.ogg',
  'step-wood-2': './assets/audio/sfx/step-wood-2.ogg',
  'step-wood-3': './assets/audio/sfx/step-wood-3.ogg',

  // Forest rattling / creaking one-shots
  'tree-creak': './assets/audio/ambience/tree-creak.ogg',
  'leaves-rustle': './assets/audio/ambience/leaves-rustle.ogg',

  // Pickups & progression
  'pickup-beep': './assets/audio/sfx/pickup-beep.mp3',
  'pickup-rare': './assets/audio/sfx/pickup-rare.mp3',
  'rune-chime': './assets/audio/sfx/rune-chime.mp3',
  'unlock-fanfare': './assets/audio/sfx/unlock-fanfare.mp3',
  'door-open': './assets/audio/sfx/door-open.ogg',
  'bramble-cut': './assets/audio/sfx/bramble-cut.ogg',
  'lantern-light': './assets/audio/sfx/lantern-light.wav',

  // Creatures & fairies
  'fox-yip': './assets/audio/sfx/fox-yip.ogg',
  'bunny-nibble': './assets/audio/sfx/bunny-nibble.mp3',
  'critter-1': './assets/audio/sfx/critter-1.ogg',
  'critter-2': './assets/audio/sfx/critter-2.ogg',
  'fairy-shimmer': './assets/audio/sfx/fairy-shimmer.mp3',

  // UI & books
  'ui-accept': './assets/audio/sfx/ui-accept.mp3',
  'ui-decline': './assets/audio/sfx/ui-decline.mp3',
  'page-flip': './assets/audio/sfx/page-flip.ogg',
  'book-open': './assets/audio/sfx/book-open.ogg',
  'lost-whoop': './assets/audio/sfx/lost-whoop.ogg',

  // Banjo-Kazooie-style voiced chatter recordings
  'voice-rodent': './assets/audio/sfx/voice-rodent.mp3',
  'voice-talk1': './assets/audio/sfx/voice-talk1.mp3',
  'voice-talk2': './assets/audio/sfx/voice-talk2.mp3',
  'voice-talk3': './assets/audio/sfx/voice-talk3.mp3',
  'voice-cute1': './assets/audio/sfx/voice-cute1.ogg',
  'voice-cute2': './assets/audio/sfx/voice-cute2.ogg',
  'voice-cute3': './assets/audio/sfx/voice-cute3.ogg',
  'voice-cute4': './assets/audio/sfx/voice-cute4.ogg',
  'voice-burble1': './assets/audio/sfx/voice-burble1.ogg',
  'voice-burble2': './assets/audio/sfx/voice-burble2.ogg',
  'voice-weird1': './assets/audio/sfx/voice-weird1.ogg',
};

const VOICE_PROFILES = {
  'Moss-Cloak Ranger':     { keys: ['voice-talk1'],                   rate: 0.94, dur: 0.15, vol: 0.86 },
  'Hollow-Log Tinker':     { keys: ['voice-talk2', 'voice-burble1'],  rate: 1.08, dur: 0.14, vol: 0.84 },
  'Dew-Song Bard':         { keys: ['voice-cute1', 'voice-cute4'],    rate: 1.10, dur: 0.14, vol: 0.80 },
  'Star-Dust Dryad':       { keys: ['voice-cute2', 'voice-cute3'],    rate: 1.24, dur: 0.13, vol: 0.78 },
  'Reed-Pipe Watcher':     { keys: ['voice-talk3', 'voice-burble2'],  rate: 0.86, dur: 0.16, vol: 0.82 },
  'Briar-Path Scout':      { keys: ['voice-cute3', 'voice-talk2'],    rate: 1.16, dur: 0.13, vol: 0.80 },
  'Lantern-Keeper Elder':  { keys: ['voice-talk2', 'voice-burble2'],  rate: 0.74, dur: 0.17, vol: 0.90 },
  'Whisper-Tree Hermit':   { keys: ['voice-talk1', 'voice-burble1'],  rate: 0.70, dur: 0.17, vol: 0.90 },
  'Barnaby Burrow':        { keys: ['voice-burble1', 'voice-talk3'],  rate: 0.78, dur: 0.16, vol: 0.92 },
  'Alderman Hoot':         { keys: ['voice-burble2', 'voice-talk1'],  rate: 0.68, dur: 0.17, vol: 0.90 },
  'Briar-Mask':            { keys: ['voice-rodent', 'voice-weird1'],  rate: 0.96, dur: 0.14, vol: 0.82 },
};

const PENTATONIC_RATES = [1.0, 1.1225, 1.26, 1.4983, 1.6818, 2.0];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function createAudio(store) {
  let ctx = null;
  let sfxMaster = null;
  let ambMaster = null;
  let voiceMaster = null;
  let muted = !!store.state.flags.muted;
  let musicVolume = typeof store.state.flags.musicVolume === 'number'
    ? clamp(store.state.flags.musicVolume, 0, 1)
    : 0.35;
  let ambienceVolume = typeof store.state.flags.ambienceVolume === 'number'
    ? clamp(store.state.flags.ambienceVolume, 0, 1)
    : 0.60;
  let sfxVolume = typeof store.state.flags.sfxVolume === 'number'
    ? clamp(store.state.flags.sfxVolume, 0, 1)
    : 0.70;
  let voiceVolume = typeof store.state.flags.voiceVolume === 'number'
    ? clamp(store.state.flags.voiceVolume, 0, 1)
    : 1.00;

  let started = false;
  let buffersLoading = false;
  const buffers = new Map();
  const failedSfx = [];

  let lastRegion = store.state.currentRegion || 'A';
  let forestMix = lastRegion === 'E' ? 0 : 1;
  let caveMix = lastRegion === 'E' ? 1 : 0;
  let campMix = 0;
  let riverMix = 0;

  let creakTimer = 6 + Math.random() * 6;
  let lastChatterMs = 0;

  // Looping music tracks
  const forestTrack = new Audio('./assets/audio/enchanted-valley.mp3');
  forestTrack.loop = true;
  forestTrack.preload = 'auto';
  forestTrack.volume = 0;

  const caveTrack = new Audio('./assets/audio/evening-fall-harp.mp3');
  caveTrack.loop = true;
  caveTrack.preload = 'auto';
  caveTrack.volume = 0;

  // Looping real ambience beds
  const forestWind = new Audio('./assets/audio/ambience/forest-wind.ogg');
  forestWind.loop = true;
  forestWind.preload = 'auto';
  forestWind.volume = 0;

  const distantBirds = new Audio('./assets/audio/ambience/distant-birds.ogg');
  distantBirds.loop = true;
  distantBirds.preload = 'auto';
  distantBirds.volume = 0;

  const caveDrips = new Audio('./assets/audio/ambience/cave-drips.mp3');
  caveDrips.loop = true;
  caveDrips.preload = 'auto';
  caveDrips.volume = 0;

  const campfireLoop = new Audio('./assets/audio/ambience/campfire.ogg');
  campfireLoop.loop = true;
  campfireLoop.preload = 'auto';
  campfireLoop.volume = 0;

  const riverLoop = new Audio('./assets/audio/ambience/river-flow.ogg');
  riverLoop.loop = true;
  riverLoop.preload = 'auto';
  riverLoop.volume = 0;

  const allLoops = [forestTrack, caveTrack, forestWind, distantBirds, caveDrips, campfireLoop, riverLoop];

  function edgeEnv(el) {
    if (!Number.isFinite(el.duration) || el.duration <= 6) return 1;
    const t = el.currentTime;
    const rem = el.duration - t;
    let env = 1;
    if (t < 1.2) env = Math.min(env, t / 1.2);
    if (rem < 1.8) env = Math.min(env, Math.max(0, rem / 1.8));
    return env;
  }

  function applyVolumes() {
    if (ctx) {
      if (sfxMaster) sfxMaster.gain.setTargetAtTime(muted ? 0 : sfxVolume, ctx.currentTime, 0.03);
      if (ambMaster) ambMaster.gain.setTargetAtTime(muted ? 0 : ambienceVolume, ctx.currentTime, 0.03);
      // Allow voiceMaster gain up to 1.5 so Banjo-Kazooie chatter cuts clearly over music
      if (voiceMaster) voiceMaster.gain.setTargetAtTime(muted ? 0 : voiceVolume * 1.5, ctx.currentTime, 0.02);
    }
    if (muted || !started) {
      for (const el of allLoops) el.volume = 0;
      return;
    }
    forestTrack.volume = clamp(forestMix * musicVolume * edgeEnv(forestTrack), 0, 1);
    caveTrack.volume = clamp(caveMix * musicVolume * edgeEnv(caveTrack), 0, 1);

    // Subtle, cozy ambience beds scaled by Ambience slider
    forestWind.volume = clamp(forestMix * ambienceVolume * 0.28 * edgeEnv(forestWind), 0, 1);
    distantBirds.volume = clamp(forestMix * ambienceVolume * 0.18 * edgeEnv(distantBirds), 0, 1);
    caveDrips.volume = clamp(caveMix * ambienceVolume * 0.38 * edgeEnv(caveDrips), 0, 1);
    campfireLoop.volume = clamp(campMix * ambienceVolume * 0.45 * edgeEnv(campfireLoop), 0, 1);
    riverLoop.volume = clamp(riverMix * ambienceVolume * 0.42 * edgeEnv(riverLoop), 0, 1);
  }

  function loadAllBuffers() {
    if (buffersLoading || !ctx) return;
    buffersLoading = true;
    for (const [key, url] of Object.entries(SFX_FILES)) {
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .then((ab) => ctx.decodeAudioData(ab))
        .then((buf) => buffers.set(key, buf))
        .catch(() => {
          if (!failedSfx.includes(key)) failedSfx.push(key);
        });
    }
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      sfxMaster = ctx.createGain();
      sfxMaster.gain.value = muted ? 0 : sfxVolume;
      sfxMaster.connect(ctx.destination);
      ambMaster = ctx.createGain();
      ambMaster.gain.value = muted ? 0 : ambienceVolume;
      ambMaster.connect(ctx.destination);
      voiceMaster = ctx.createGain();
      voiceMaster.gain.value = muted ? 0 : voiceVolume * 1.5;
      voiceMaster.connect(ctx.destination);
      loadAllBuffers();
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (!started) {
      started = true;
      for (const el of allLoops) el.play().catch(() => {});
      applyVolumes();
    } else {
      for (const el of allLoops) {
        if (el.paused) el.play().catch(() => {});
      }
    }
    return ctx;
  }

  function playBuffer(key, { volume = 0.5, rate = 1.0, rateJitter = 0, offset = 0, maxDur = null, lowpass = null, bus = 'sfx' } = {}) {
    const dest = bus === 'voice' ? voiceMaster : bus === 'amb' ? ambMaster : sfxMaster;
    if (muted || !ctx || !dest) return false;
    const buf = buffers.get(key);
    if (!buf) return false;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const actualRate = Math.max(0.4, rate + (Math.random() - 0.5) * 2 * rateJitter);
    src.playbackRate.value = actualRate;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const safeOffset = clamp(offset, 0, Math.max(0, buf.duration - 0.06));
    const avail = (buf.duration - safeOffset) / actualRate;
    const dur = maxDur ? Math.min(maxDur, avail) : avail;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, dur * 0.25));
    if (maxDur && dur > 0.04) {
      gain.gain.setValueAtTime(volume, now + dur - 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    }

    if (lowpass) {
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = lowpass;
      src.connect(filt).connect(gain).connect(dest);
    } else {
      src.connect(gain).connect(dest);
    }

    src.start(now, safeOffset, maxDur ? dur + 0.01 : undefined);
    return true;
  }

  return {
    unlock: ensure,
    setMuted(v) {
      muted = !!v;
      store.state.flags.muted = muted;
      applyVolumes();
      store.save();
    },
    isMuted: () => muted,
    setMusicVolume(v) {
      musicVolume = clamp(Number(v), 0, 1);
      store.state.flags.musicVolume = musicVolume;
      applyVolumes();
      store.save();
    },
    getMusicVolume: () => musicVolume,
    setAmbienceVolume(v) {
      ambienceVolume = clamp(Number(v), 0, 1);
      store.state.flags.ambienceVolume = ambienceVolume;
      applyVolumes();
      store.save();
    },
    getAmbienceVolume: () => ambienceVolume,
    setSfxVolume(v) {
      sfxVolume = clamp(Number(v), 0, 1);
      store.state.flags.sfxVolume = sfxVolume;
      applyVolumes();
      store.save();
    },
    getSfxVolume: () => sfxVolume,
    setVoiceVolume(v) {
      voiceVolume = clamp(Number(v), 0, 1);
      store.state.flags.voiceVolume = voiceVolume;
      applyVolumes();
      store.save();
    },
    getVoiceVolume: () => voiceVolume,
    getTrackState: () => ({
      started,
      muted,
      musicVolume,
      ambienceVolume,
      sfxVolume,
      voiceVolume,
      region: lastRegion,
      loadedSfxCount: buffers.size,
      totalSfxCount: Object.keys(SFX_FILES).length,
      failedSfx,
      forestVol: Number(forestTrack.volume.toFixed(4)),
      caveVol: Number(caveTrack.volume.toFixed(4)),
      windVol: Number(forestWind.volume.toFixed(4)),
      birdsVol: Number(distantBirds.volume.toFixed(4)),
      dripsVol: Number(caveDrips.volume.toFixed(4)),
      campfireVol: Number(campfireLoop.volume.toFixed(4)),
      forestPlaying: !forestTrack.paused && !forestTrack.ended,
      cavePlaying: !caveTrack.paused && !caveTrack.ended,
    }),

    playStep(surface = 'grass') {
      const s = ['grass', 'dirt', 'stone', 'water', 'wood'].includes(surface) ? surface : 'grass';
      const variant = 1 + Math.floor(Math.random() * 3);
      const volMap = { grass: 0.34, dirt: 0.36, stone: 0.40, water: 0.48, wood: 0.44 };
      playBuffer(`step-${s}-${variant}`, { volume: volMap[s], rate: 1.0, rateJitter: 0.08 });
    },

    playPickup(value = 10) {
      // Crisp high beep pickup sound pitched softly by item value
      const rate = 1.0 + Math.min(0.28, (value - 10) * 0.008);
      playBuffer('pickup-beep', { volume: 0.48, rate, rateJitter: 0.03 });
      if (value >= 25) {
        setTimeout(() => playBuffer('pickup-rare', { volume: 0.42, rate: 1.05 }), 90);
      }
    },

    playNote(n) {
      const r = PENTATONIC_RATES[(n - 1) % PENTATONIC_RATES.length];
      playBuffer('rune-chime', { volume: 0.56, rate: r, rateJitter: 0.01 });
    },

    playLantern(count = 1) {
      playBuffer('lantern-light', { volume: 0.55, rate: 1.05, rateJitter: 0.05, maxDur: 0.85 });
      const r = PENTATONIC_RATES[(count - 1) % PENTATONIC_RATES.length];
      setTimeout(() => playBuffer('rune-chime', { volume: 0.44, rate: r }), 110);
    },

    playUnlock() {
      playBuffer('unlock-fanfare', { volume: 0.52, rate: 1.0 });
      setTimeout(() => playBuffer('door-open', { volume: 0.5, rate: 0.92 }), 120);
    },

    playCut() {
      playBuffer('bramble-cut', { volume: 0.58, rate: 1.0, rateJitter: 0.08 });
    },

    playBuzz() {
      playBuffer('ui-decline', { volume: 0.46, rate: 0.95 });
    },

    playVoiceChatter(speakerName = '') {
      const nowMs = performance.now();
      if (nowMs - lastChatterMs < 100) return;
      lastChatterMs = nowMs;
      const prof = VOICE_PROFILES[speakerName] || { keys: ['voice-talk1'], rate: 1.0, dur: 0.14, vol: 0.72 };
      const key = pick(prof.keys);
      const buf = buffers.get(key);
      if (!buf) return;
      const maxStart = Math.max(0, buf.duration - prof.dur - 0.05);
      const offset = maxStart > 0.05 ? Math.random() * maxStart : 0;
      playBuffer(key, {
        volume: prof.vol,
        rate: prof.rate,
        rateJitter: 0.11,
        offset,
        maxDur: prof.dur,
        bus: 'voice',
      });
    },

    playYip() {
      playBuffer('fox-yip', { volume: 0.46, rate: 1.38, rateJitter: 0.08 });
    },

    playBunny() {
      const buf = buffers.get('bunny-nibble');
      const maxStart = buf ? Math.max(0, buf.duration - 1.0) : 0;
      playBuffer('bunny-nibble', {
        volume: 0.26,
        rate: 1.0,
        rateJitter: 0.06,
        offset: Math.random() * maxStart,
        maxDur: 0.9,
        lowpass: 3200,
      });
    },

    playCritter() {
      const key = Math.random() > 0.5 ? 'critter-1' : 'critter-2';
      playBuffer(key, { volume: 0.22, rate: 1.05, rateJitter: 0.12, lowpass: 3600 });
    },

    playFairy() {
      playBuffer('fairy-shimmer', { volume: 0.36, rate: 1.02, rateJitter: 0.06 });
    },

    playUiClick() {
      playBuffer('ui-accept', { volume: 0.35, rate: 1.05, rateJitter: 0.03 });
    },

    playUiBack() {
      playBuffer('ui-decline', { volume: 0.32, rate: 1.05, rateJitter: 0.02 });
    },

    playPageFlip() {
      const key = Math.random() > 0.35 ? 'page-flip' : 'book-open';
      playBuffer(key, { volume: 0.42, rate: 1.0, rateJitter: 0.06 });
    },

    playWhoop() {
      playBuffer('lost-whoop', { volume: 0.72, rate: 1.0, bus: 'sfx' });
    },

    update(dt, regionId = lastRegion, playerPos = null, riverDist = 999) {
      lastRegion = regionId;
      const inCave = regionId === 'E';
      const targetForest = inCave ? 0 : 1;
      const targetCave = inCave ? 1 : 0;
      const step = Math.min(1, dt * 0.55);
      forestMix += (targetForest - forestMix) * step;
      caveMix += (targetCave - caveMix) * step;

      if (playerPos) {
        const campDist = Math.hypot(playerPos.x + 70, playerPos.z + 50);
        const targetCamp = clamp(1 - (campDist - 2) / 18, 0, 1);
        campMix += (targetCamp - campMix) * Math.min(1, dt * 3);
      }

      const targetRiver = inCave ? 0 : clamp(1 - (riverDist - 4) / 22, 0, 1);
      riverMix += (targetRiver - riverMix) * Math.min(1, dt * 3);

      applyVolumes();

      // Occasional distant redwood creaking & leaves rattling outside the cave
      if (muted || !started || inCave) return;
      creakTimer -= dt;
      if (creakTimer <= 0) {
        creakTimer = 8.5 + Math.random() * 9.0;
        if (Math.random() < 0.55) {
          playBuffer('tree-creak', { volume: 0.28, rate: 0.88, rateJitter: 0.08, lowpass: 1400, bus: 'amb' });
        } else {
          playBuffer('leaves-rustle', { volume: 0.32, rate: 0.96, rateJitter: 0.08, lowpass: 2400, bus: 'amb' });
        }
      }
    },
  };
}
