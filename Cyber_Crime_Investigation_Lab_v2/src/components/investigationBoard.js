// ============================================================
// Investigation Board
// ------------------------------------------------------------
// A lightweight node-linking canvas. Each evidence item becomes
// a draggable-position chip; the player clicks two chips in a
// row to draw a connection between them, then writes a
// hypothesis. State is per-case and persisted to localStorage
// directly (this is scratch-pad state, not scored data, so it
// doesn't go through StorageService/the results pipeline).
// ============================================================

import { escapeHtml } from '../utils/helpers.js';

function boardKey(caseId) {
  return `cyberLab_board_case_${caseId}`;
}

function loadBoardState(caseId, evidenceIds) {
  try {
    const raw = JSON.parse(localStorage.getItem(boardKey(caseId)) || 'null');
    if (raw && Array.isArray(raw.links) && typeof raw.hypothesis === 'string') return raw;
  } catch (e) { /* ignore */ }
  return { links: [], hypothesis: '' };
}

function saveBoardState(caseId, state) {
  localStorage.setItem(boardKey(caseId), JSON.stringify(state));
}

export function renderInvestigationBoard(container, caseData) {
  const evidence = caseData.evidence;
  const state = loadBoardState(caseData.id, evidence.map((e) => e.id));
  let selected = null; // first-clicked chip id, awaiting second click

  container.innerHTML = `
    <div class="board-wrap">
      <p class="board-hint">Click two evidence nodes in sequence to link them. Click a link to remove it.</p>
      <div class="board-canvas" role="group" aria-label="Investigation board — connect related evidence">
        <svg class="board-lines" aria-hidden="true"></svg>
        <div class="board-nodes"></div>
      </div>
      <div class="board-hypothesis">
        <label for="hypothesisInput">HYPOTHESIS</label>
        <textarea id="hypothesisInput" maxlength="160" placeholder="e.g. Credential theft through phishing">${escapeHtml(state.hypothesis)}</textarea>
      </div>
    </div>
  `;

  const nodesEl = container.querySelector('.board-nodes');
  const svg = container.querySelector('.board-lines');
  const hypothesisInput = container.querySelector('#hypothesisInput');

  const positions = {};
  const cols = Math.min(3, evidence.length);
  evidence.forEach((e, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    positions[e.id] = { x: 90 + col * 190, y: 60 + row * 110 };
  });

  function chipEl(id) {
    return nodesEl.querySelector(`[data-node="${CSS.escape(id)}"]`);
  }

  function drawLines() {
    svg.innerHTML = state.links
      .map(([a, b], idx) => {
        const pa = positions[a];
        const pb = positions[b];
        if (!pa || !pb) return '';
        return `<line data-link-idx="${idx}" x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}" class="board-link-line" />`;
      })
      .join('');
    svg.querySelectorAll('.board-link-line').forEach((line) => {
      line.addEventListener('click', () => {
        const idx = Number(line.dataset.linkIdx);
        state.links.splice(idx, 1);
        saveBoardState(caseData.id, state);
        drawLines();
      });
    });
  }

  function renderNodes() {
    nodesEl.innerHTML = evidence
      .map((e) => {
        const p = positions[e.id];
        return `<button type="button" class="board-node" data-node="${e.id}" style="left:${p.x}px;top:${p.y}px" aria-pressed="false">
          <span class="board-node-id">${e.id}</span>
          <span class="board-node-type">${escapeHtml(e.type)}</span>
        </button>`;
      })
      .join('');

    nodesEl.querySelectorAll('.board-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.node;
        if (!selected) {
          selected = id;
          btn.classList.add('selected');
          btn.setAttribute('aria-pressed', 'true');
          return;
        }
        if (selected === id) {
          selected = null;
          btn.classList.remove('selected');
          btn.setAttribute('aria-pressed', 'false');
          return;
        }
        const exists = state.links.some(
          ([a, b]) => (a === selected && b === id) || (a === id && b === selected)
        );
        if (!exists) state.links.push([selected, id]);
        saveBoardState(caseData.id, state);
        chipEl(selected)?.classList.remove('selected');
        chipEl(selected)?.setAttribute('aria-pressed', 'false');
        selected = null;
        drawLines();
      });
    });
  }

  hypothesisInput.addEventListener('input', () => {
    state.hypothesis = hypothesisInput.value;
    saveBoardState(caseData.id, state);
  });

  renderNodes();
  drawLines();
}
