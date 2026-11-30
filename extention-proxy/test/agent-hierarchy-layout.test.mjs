// Layout-engine regression: nodes must never overlap at any hierarchy shape.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'desktop', 'renderer.js'), 'utf8');
const start = source.indexOf('function renderCoordinationSnapshot(snapshot) {');
const end = source.indexOf('async function perform(action, successMessage)', start);
assert.ok(start > 0 && end > start);

function element() {
  return {
    textContent: '', hidden: false, children: [], style: {}, attrs: {},
    listeners: new Map(),
    addEventListener(type, cb) { this.listeners.set(type, cb); },
    append(c) { this.children.push(c); },
    appendChild(c) { this.children.push(c); return c; },
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k]; },
    getBoundingClientRect() { return { width: 900, height: 600, left: 0, top: 0, right: 900 }; },
    remove() {},
  };
}

function renderGraph(entries) {
  const controls = new Map();
  const ns = (tag) => { const e = element(); e.tagName = tag; return e; };
  const document = {
    getElementById(id) { if (!controls.has(id)) controls.set(id, element()); return controls.get(id); },
    createElement: () => element(),
    createElementNS: (_ns, tag) => ns(tag),
    body: element(),
  };
  const g = { document, window: { addEventListener() {} } };
  runInNewContext(
    'const $=(id)=>document.getElementById(id);\n' +
    'let showSavedTabHistory=false; let lastCoordinationSnapshot=null;\n' +
    'let graphView={scale:1,tx:0,ty:0,user:false,fitted:false};\n' +
    'function applyGraphView(){}\nfunction fitGraphView(){}\n' +
    'let openAgentMenu=()=>{};\nfunction showAgentDetails(){}\n' +
    'const notify=()=>{};\n' +
    source.slice(start, end) + '\n' +
    'globalThis.render=renderCoordinationSnapshot;\n',
    g
  );
  const snapshot = {
    storageReady: true, phases: {}, hiddenPending: 0,
    browserTabs: { status: 'observed', tabs: entries.map(e => ({ tabId: e.tabId, site: 'chatgpt' })) },
    tabHierarchy: entries.map(e => ({
      tabId: e.tabId, parentTabId: e.parentTabId, rootTabId: e.rootTabId ?? e.tabId,
      site: 'chatgpt', presence: 'open_unverified', phase: 'started',
      browserSessionId: '00000000-0000-4000-8000-000000000001',
    })),
    seats: [], queue: [], toolCalls: [],
  };
  g.render(snapshot);
  const graphEl = controls.get('agent-graph');
  const out = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.tagName === 'g' && String(node.attrs && node.attrs.class || '').startsWith('agent-node')) {
      const rect = (node.children || []).find(c => c.tagName === 'rect');
      if (rect) out.push({
        x: Number(rect.attrs.x), y: Number(rect.attrs.y),
        w: Number(rect.attrs.width), h: Number(rect.attrs.height),
      });
    }
    for (const c of node.children || []) walk(c);
  };
  for (const c of graphEl.children) walk(c);
  return out;
}

function assertNoOverlap(boxes, label) {
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      const overlapX = a.x < b.x + b.w && b.x < a.x + a.w;
      const overlapY = a.y < b.y + b.h && b.y < a.y + a.h;
      assert.ok(!(overlapX && overlapY), `${label}: nodes ${i} and ${j} overlap`);
    }
  }
}

const mk = (tabId, parentTabId) => ({ tabId, parentTabId });

test('one parent one child', () => assertNoOverlap(renderGraph([mk(1, null), mk(2, 1)]), 'p1c1'));
test('one parent many children', () => assertNoOverlap(renderGraph([mk(1, null), mk(2, 1), mk(3, 1), mk(4, 1), mk(5, 1)]), 'p1cN'));
test('parent with grandchildren', () => assertNoOverlap(renderGraph([mk(1, null), mk(2, 1), mk(3, 1), mk(4, 2), mk(5, 2), mk(6, 3)]), 'grandchildren'));
test('multiple independent branches', () => assertNoOverlap(renderGraph([mk(10, null), mk(11, 10), mk(12, 10), mk(20, null), mk(21, 20), mk(30, null)]), 'branches'));
test('deep hierarchy', () => {
  const chain = [mk(1, null)];
  for (let i = 2; i <= 10; i++) chain.push(mk(i, i - 1));
  assertNoOverlap(renderGraph(chain), 'deep');
});
test('wide hierarchy', () => {
  const wide = [mk(1000, null)];
  for (let i = 0; i < 20; i++) wide.push(mk(1001 + i, 1000));
  assertNoOverlap(renderGraph(wide), 'wide');
});
