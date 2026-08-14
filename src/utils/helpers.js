// ============================================================
// Shared helpers
// ============================================================

export function fmtTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  }[m]));
}

/** Generate a display-only investigator ID, e.g. INV-7F29A. Not cryptographic. */
export function generateInvestigatorId() {
  const chars = '0123456789ABCDEF';
  let code = '';
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `INV-${code}`;
}

/** Generate a display-only evidence "hash" — a visual identifier, not real cryptography. */
export function fakeHash(seed) {
  let h = 0;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const hex = h.toString(16).padStart(8, '0');
  return `${hex.slice(0, 4)}...${hex.slice(4, 8)}`;
}

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function difficultyRank(d) {
  return { Easy: 1, Medium: 2, Hard: 3 }[d] || 0;
}
