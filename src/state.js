// Game state, event emitter, currency/scoring, and localStorage persistence.

const SAVE_KEY = 'redwood-hollow-save-v1';

export function createInitialState(debug = false) {
  return {
    wallet: debug ? 999 : 0,
    renown: debug ? 999 : 0,
    learned: {
      acorn: false,
      feather: false,
      pinecone: false,
      thimble: false,
      moss: false,
      compass: false,
    },
    collected: {
      acorn: 0,
      feather: 0,
      pinecone: 0,
      thimble: 0,
      moss: 0,
      compass: 0,
    },
    collectedIds: [],
    keys: {
      shears: debug,
      ink: debug,
      map: debug,
      compass: false,
    },
    gates: {
      G1: false, // briar thicket A->C
      G2: false, // stone door C->D
      G3: false, // cave mist D->E
      G4: false, // rope bridge B->F
      G5: false, // fairy root gate F->G
    },
    goals: {
      whispering_chain: false,
      lantern_lightup: false,
      camp_upgrade: false,
      fairy_ring: false,
      grove_restoration: false,
    },
    litLanterns: [],
    metNpcs: [],
    discoveredRegions: ['A'],
    flags: {
      riddleSolved: false,
      groveRestored: false,
      hootIntroSeen: false,
      muted: false,
      lowQuality: false,
    },
    playerPos: { x: 0, z: 10 },
    currentRegion: 'A',
    debug,
  };
}

class Store {
  constructor() {
    const params = new URLSearchParams(window.location.search);
    this.isDebug = params.get('debug') === '1';
    this.state = createInitialState(this.isDebug);
    this.listeners = new Map();
  }

  on(evt, fn) {
    if (!this.listeners.has(evt)) this.listeners.set(evt, new Set());
    this.listeners.get(evt).add(fn);
    return () => this.listeners.get(evt)?.delete(fn);
  }

  emit(evt, payload) {
    const set = this.listeners.get(evt);
    if (!set) return;
    for (const fn of set) fn(payload, this.state);
  }

  hasSave() {
    try {
      return !!localStorage.getItem(SAVE_KEY);
    } catch {
      return false;
    }
  }

  loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      const fresh = createInitialState(this.isDebug);
      this.state = {
        ...fresh,
        ...parsed,
        learned: { ...fresh.learned, ...(parsed.learned || {}) },
        collected: { ...fresh.collected, ...(parsed.collected || {}) },
        keys: { ...fresh.keys, ...(parsed.keys || {}) },
        gates: { ...fresh.gates, ...(parsed.gates || {}) },
        goals: { ...fresh.goals, ...(parsed.goals || {}) },
        flags: { ...fresh.flags, ...(parsed.flags || {}) },
      };
      if (this.isDebug) {
        this.state.wallet = Math.max(this.state.wallet, 999);
        this.state.keys.shears = true;
        this.state.keys.ink = true;
        this.state.keys.map = true;
      }
      this.emit('change');
      return true;
    } catch {
      return false;
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore storage errors
    }
  }

  reset(debug = false) {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    this.state = createInitialState(debug);
    this.emit('change');
  }

  earnPoints(amount, reason = '') {
    this.state.wallet += amount;
    this.state.renown += amount;
    this.emit('points', { delta: amount, reason });
    this.emit('change');
    this.save();
  }

  spendPoints(amount) {
    if (this.state.wallet < amount) return false;
    this.state.wallet -= amount;
    this.emit('change');
    this.save();
    return true;
  }

  learnItem(itemId, fromName = '') {
    if (this.state.learned[itemId]) return false;
    this.state.learned[itemId] = true;
    this.emit('learn', { itemId, fromName });
    this.emit('change');
    this.save();
    return true;
  }

  collectItem(instanceId, itemId, value) {
    if (this.state.collectedIds.includes(instanceId)) return false;
    this.state.collectedIds.push(instanceId);
    this.state.collected[itemId] = (this.state.collected[itemId] || 0) + 1;
    if (itemId === 'compass') this.state.keys.compass = true;
    this.earnPoints(value, itemId);
    this.emit('collect', { instanceId, itemId, value });
    return true;
  }

  completeGoal(goalId, { name, value, isCost }) {
    if (this.state.goals[goalId]) return false;
    if (isCost && !this.spendPoints(value)) return false;
    this.state.goals[goalId] = true;
    if (isCost) {
      // Restoration renown added when spending on landmark goals
      this.state.renown += value;
    } else {
      this.state.wallet += value;
      this.state.renown += value;
    }
    this.emit('goal', { goalId, name, value, isCost });
    this.emit('change');
    this.save();
    return true;
  }

  unlockGate(gateId) {
    if (this.state.gates[gateId]) return false;
    this.state.gates[gateId] = true;
    this.emit('gate', { gateId });
    this.emit('change');
    this.save();
    return true;
  }

  markMet(npcId) {
    if (!this.state.metNpcs.includes(npcId)) {
      this.state.metNpcs.push(npcId);
      this.emit('change');
      this.save();
    }
  }

  discoverRegion(regionId) {
    if (this.state.currentRegion !== regionId) {
      this.state.currentRegion = regionId;
      if (!this.state.discoveredRegions.includes(regionId)) {
        this.state.discoveredRegions.push(regionId);
      }
      this.emit('region', { regionId });
      this.emit('change');
    }
  }
}

export const store = new Store();
