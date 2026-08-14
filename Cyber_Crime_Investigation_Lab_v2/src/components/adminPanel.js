// ============================================================
// Admin Panel (DEMO ADMIN MODE)
// ------------------------------------------------------------
// A simple PIN gate + results table for event organizers.
// The PIN is a convenience gate for a public demo, NOT security.
// Do not treat this as protecting sensitive data.
// ============================================================

import { StorageService } from '../services/storage.js';
import { escapeHtml, fmtTime } from '../utils/helpers.js';
import { CASES } from '../data/cases.js';

const DEMO_PIN = '1234'; // demo-only, intentionally not a secret

let unlocked = false;

function toCsv(rows) {
  const header = ['Rank', 'Investigator ID', 'Name', 'Case', 'Score', 'Accuracy', 'Time(s)', 'Timestamp'];
  const lines = [header.join(',')];
  rows.forEach((r, i) => {
    const caseTitle = CASES.find((c) => c.id === r.caseId)?.title || `Case ${r.caseId}`;
    lines.push([
      i + 1,
      r.investigatorId || '',
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${caseTitle.replace(/"/g, '""')}"`,
      r.score,
      r.accuracy ?? '',
      r.time,
      new Date(r.timestamp).toISOString(),
    ].join(','));
  });
  return lines.join('\n');
}

function downloadCsv(csv) {
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cyberlab_results_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function renderAdminPanel(container) {
  if (!unlocked) {
    container.innerHTML = `
      <div class="admin-gate panel">
        <div class="eyebrow-tag">DEMO ADMIN MODE</div>
        <h2>Admin Access</h2>
        <p class="muted">This is a demo-mode gate for event organizers only — not real security.</p>
        <label for="adminPin">PIN</label>
        <input id="adminPin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" />
        <button id="adminUnlock" class="btn-primary">Unlock</button>
        <p id="adminGateError" class="field-error" role="alert"></p>
      </div>
    `;
    container.querySelector('#adminUnlock').addEventListener('click', async () => {
      const val = container.querySelector('#adminPin').value.trim();
      if (val === DEMO_PIN) {
        unlocked = true;
        renderAdminPanel(container);
      } else {
        container.querySelector('#adminGateError').textContent = 'Incorrect PIN.';
      }
    });
    return;
  }

  let results = await StorageService.getResults();
  let query = '';
  let caseFilter = 'all';
  let sortKey = 'score';

  function computeRows() {
    let rows = [...results];
    if (query) {
      const q = query.toLowerCase();
      rows = rows.filter((r) => (r.name || '').toLowerCase().includes(q) || (r.investigatorId || '').toLowerCase().includes(q));
    }
    if (caseFilter !== 'all') {
      rows = rows.filter((r) => String(r.caseId) === caseFilter);
    }
    rows.sort((a, b) => {
      if (sortKey === 'score') return b.score - a.score;
      if (sortKey === 'time') return a.time - b.time;
      if (sortKey === 'recent') return b.timestamp - a.timestamp;
      return 0;
    });
    return rows;
  }

  function draw() {
    const rows = computeRows();
    const totalSolved = results.length;
    const avgScore = totalSolved ? Math.round(results.reduce((s, r) => s + r.score, 0) / totalSolved) : 0;
    const uniqueInvestigators = new Set(results.map((r) => r.investigatorId)).size;

    container.innerHTML = `
      <div class="admin-wrap">
        <div class="admin-header">
          <div class="eyebrow-tag">DEMO ADMIN MODE</div>
          <h2>Event Control — Results Dashboard</h2>
        </div>
        <div class="admin-stats">
          <div class="stat-card"><span class="stat-num">${uniqueInvestigators}</span><span class="stat-label">Investigators</span></div>
          <div class="stat-card"><span class="stat-num">${totalSolved}</span><span class="stat-label">Cases Solved</span></div>
          <div class="stat-card"><span class="stat-num">${avgScore}</span><span class="stat-label">Average Score</span></div>
        </div>
        <div class="admin-controls">
          <input id="adminSearch" placeholder="Search name or investigator ID" value="${escapeHtml(query)}" />
          <select id="adminCaseFilter">
            <option value="all">All cases</option>
            ${CASES.map((c) => `<option value="${c.id}" ${caseFilter === String(c.id) ? 'selected' : ''}>#${c.caseNumber} ${escapeHtml(c.title)}</option>`).join('')}
          </select>
          <select id="adminSort">
            <option value="score" ${sortKey === 'score' ? 'selected' : ''}>Sort: Score</option>
            <option value="time" ${sortKey === 'time' ? 'selected' : ''}>Sort: Time</option>
            <option value="recent" ${sortKey === 'recent' ? 'selected' : ''}>Sort: Most recent</option>
          </select>
          <button id="adminExport" class="btn-ghost">Export CSV</button>
          <button id="adminReset" class="btn-danger">Reset leaderboard</button>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>#</th><th>Investigator</th><th>ID</th><th>Case</th><th>Score</th><th>Accuracy</th><th>Time</th></tr></thead>
            <tbody>
              ${rows.length ? rows.map((r, i) => {
                const c = CASES.find((cc) => cc.id === r.caseId);
                return `<tr>
                  <td>${i + 1}</td>
                  <td>${escapeHtml(r.name || '—')}</td>
                  <td class="mono">${escapeHtml(r.investigatorId || '—')}</td>
                  <td>#${c ? c.caseNumber : r.caseId} ${c ? escapeHtml(c.title) : ''}</td>
                  <td><b>${r.score}</b></td>
                  <td>${r.accuracy != null ? r.accuracy + '%' : '—'}</td>
                  <td>${fmtTime(r.time)}</td>
                </tr>`;
              }).join('') : `<tr><td colspan="7" class="muted">No results yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#adminSearch').addEventListener('input', (e) => { query = e.target.value; draw(); });
    container.querySelector('#adminCaseFilter').addEventListener('change', (e) => { caseFilter = e.target.value; draw(); });
    container.querySelector('#adminSort').addEventListener('change', (e) => { sortKey = e.target.value; draw(); });
    container.querySelector('#adminExport').addEventListener('click', () => downloadCsv(toCsv(computeRows())));
    container.querySelector('#adminReset').addEventListener('click', async () => {
      if (!confirm('Reset the entire leaderboard? This cannot be undone.')) return;
      await StorageService.clearResults();
      results = await StorageService.getResults();
      draw();
    });
  }

  draw();
}
