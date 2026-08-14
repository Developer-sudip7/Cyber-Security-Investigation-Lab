// ============================================================
// StorageService
// ------------------------------------------------------------
// Every read/write to the leaderboard/results data goes through
// this one module. Right now it's backed by localStorage (demo
// mode, single-device). To go live with Firebase/Supabase/a
// Node API later, rewrite the five methods below to call your
// backend instead — nothing else in the app needs to change,
// because app.js never touches localStorage directly.
// ============================================================

const RESULTS_KEY = 'cyberLab_results_v2';
const LEGACY_KEY = 'cyberLab'; // v1 key, migrated on first load

function readRaw(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch (e) {
    console.error('StorageService: failed to parse', key, e);
    return [];
  }
}

function migrateLegacyIfNeeded() {
  const already = localStorage.getItem(RESULTS_KEY);
  if (already) return;
  const legacy = readRaw(LEGACY_KEY);
  if (!legacy.length) return;
  // legacy shape: {name, case, score, time, id}
  const migrated = legacy.map((r) => ({
    investigatorId: r.investigatorId || `INV-LEGACY${r.id ?? ''}`,
    name: r.name,
    caseId: r.case,
    score: r.score,
    accuracy: r.accuracy ?? null,
    time: r.time,
    timestamp: r.id || Date.now(),
  }));
  localStorage.setItem(RESULTS_KEY, JSON.stringify(migrated));
}

export const StorageService = {
  /**
   * Persist one completed-case result.
   * @param {{investigatorId:string,name:string,caseId:number,score:number,accuracy:number,time:number}} result
   */
  async saveResult(result) {
    migrateLegacyIfNeeded();
    const all = readRaw(RESULTS_KEY);
    const entry = { ...result, timestamp: Date.now() };
    all.push(entry);
    // keep most recent 500 to bound storage size
    const trimmed = all.slice(-500);
    localStorage.setItem(RESULTS_KEY, JSON.stringify(trimmed));
    return entry;
  },

  /**
   * Fetch all results, most recent unbounded (caller sorts/filters as needed).
   * @returns {Promise<Array>}
   */
  async getResults() {
    migrateLegacyIfNeeded();
    return readRaw(RESULTS_KEY);
  },

  /** Wipe all stored results (admin "reset leaderboard"). */
  async clearResults() {
    localStorage.removeItem(RESULTS_KEY);
    localStorage.removeItem(LEGACY_KEY);
  },

  /** Persist the current player/session locally (survives refresh). */
  async saveSession(session) {
    localStorage.setItem('cyberLab_session', JSON.stringify(session));
  },

  async getSession() {
    try {
      return JSON.parse(localStorage.getItem('cyberLab_session') || 'null');
    } catch (e) {
      return null;
    }
  },

  async clearSession() {
    localStorage.removeItem('cyberLab_session');
  },
};

export default StorageService;
