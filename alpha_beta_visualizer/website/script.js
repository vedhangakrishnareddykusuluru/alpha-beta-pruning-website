/* ===== TREE STRUCTURE (matches Python version) ===== */
const tree = {
    'A': ['B', 'C', 'D'],
    'B': ['E', 'F'],
    'C': ['G', 'H'],
    'D': ['I', 'J'],
    'E': ['K', 'L'],
    'F': ['M'],
    'G': ['N', 'O'],
    'H': ['P'],
    'I': ['Q'],
    'J': ['R', 'S']
};

const LEAF_NODES = ['K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S'];

/* Node positions (precalculated for a nice layout) */
const NODE_POSITIONS = {
    // Level 0 — Root
    'A': { x: 550, y: 50 },
    // Level 1
    'B': { x: 200, y: 150 },
    'C': { x: 550, y: 150 },
    'D': { x: 900, y: 150 },
    // Level 2
    'E': { x: 120, y: 270 },
    'F': { x: 280, y: 270 },
    'G': { x: 470, y: 270 },
    'H': { x: 630, y: 270 },
    'I': { x: 820, y: 270 },
    'J': { x: 980, y: 270 },
    // Level 3 — Leaves
    'K': { x: 70,  y: 400 },
    'L': { x: 170, y: 400 },
    'M': { x: 280, y: 400 },
    'N': { x: 420, y: 400 },
    'O': { x: 520, y: 400 },
    'P': { x: 630, y: 400 },
    'Q': { x: 820, y: 400 },
    'R': { x: 930, y: 400 },
    'S': { x: 1030, y: 400 }
};

/* Node depth & type */
const NODE_DEPTH = {};
const NODE_IS_MAX = {};

function computeDepths(node, depth) {
    NODE_DEPTH[node] = depth;
    NODE_IS_MAX[node] = depth % 2 === 0; // even depth = MAX
    if (tree[node]) {
        tree[node].forEach(child => computeDepths(child, depth + 1));
    }
}
computeDepths('A', 0);

const NODE_RADIUS = 22;
const SVG_NS = 'http://www.w3.org/2000/svg';

/* ===== STATE ===== */
let steps = [];
let currentStep = -1;
let isPlaying = false;
let playInterval = null;
let animSpeed = 400; // ms per step

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
    createInputFields();
    createBackgroundParticles();
    renderTree();
});

/* ===== INPUT FIELDS ===== */
function createInputFields() {
    const grid = document.getElementById('inputGrid');
    LEAF_NODES.forEach(node => {
        const group = document.createElement('div');
        group.className = 'input-group';

        const label = document.createElement('label');
        label.setAttribute('for', `input-${node}`);
        label.textContent = `Node ${node}`;

        const input = document.createElement('input');
        input.type = 'number';
        input.id = `input-${node}`;
        input.placeholder = '0';
        input.setAttribute('aria-label', `Value for leaf node ${node}`);

        group.appendChild(label);
        group.appendChild(input);
        grid.appendChild(group);
    });
}

/* ===== BACKGROUND PARTICLES ===== */
function createBackgroundParticles() {
    const container = document.getElementById('bgParticles');
    const colors = ['#6366f1', '#22d3ee', '#a855f7', '#34d399', '#ec4899'];
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 6 + 2;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = Math.random() * 100 + '%';
        p.style.top = Math.random() * 100 + '%';
        p.style.background = colors[Math.floor(Math.random() * colors.length)];
        p.style.animationDelay = Math.random() * 12 + 's';
        p.style.animationDuration = (8 + Math.random() * 8) + 's';
        container.appendChild(p);
    }
}

/* ===== SVG TREE RENDERING ===== */
function renderTree() {
    const svg = document.getElementById('treeSvg');
    svg.innerHTML = '';

    // Add gradient definitions
    const defs = document.createElementNS(SVG_NS, 'defs');

    // Glow filter
    const glowFilter = createSVGFilter('glow', [
        { type: 'feGaussianBlur', attrs: { stdDeviation: '3', result: 'coloredBlur' } }
    ]);
    const feMerge = document.createElementNS(SVG_NS, 'feMerge');
    const feMerge1 = document.createElementNS(SVG_NS, 'feMergeNode');
    feMerge1.setAttribute('in', 'coloredBlur');
    const feMerge2 = document.createElementNS(SVG_NS, 'feMergeNode');
    feMerge2.setAttribute('in', 'SourceGraphic');
    feMerge.appendChild(feMerge1);
    feMerge.appendChild(feMerge2);
    glowFilter.appendChild(feMerge);
    defs.appendChild(glowFilter);
    svg.appendChild(defs);

    // Draw edges first (so they appear behind nodes)
    const allNodes = Object.keys(NODE_POSITIONS);
    allNodes.forEach(node => {
        if (tree[node]) {
            tree[node].forEach(child => {
                const line = createEdge(node, child);
                svg.appendChild(line);
            });
        }
    });

    // Draw nodes
    allNodes.forEach(node => {
        const g = createNodeGroup(node);
        svg.appendChild(g);
    });
}

function createSVGFilter(id, elements) {
    const filter = document.createElementNS(SVG_NS, 'filter');
    filter.setAttribute('id', id);
    filter.setAttribute('x', '-50%');
    filter.setAttribute('y', '-50%');
    filter.setAttribute('width', '200%');
    filter.setAttribute('height', '200%');
    elements.forEach(el => {
        const elem = document.createElementNS(SVG_NS, el.type);
        Object.entries(el.attrs).forEach(([k, v]) => elem.setAttribute(k, v));
        filter.appendChild(elem);
    });
    return filter;
}

function createEdge(parentNode, childNode) {
    const p = NODE_POSITIONS[parentNode];
    const c = NODE_POSITIONS[childNode];

    const path = document.createElementNS(SVG_NS, 'path');
    // Curved edge
    const midY = (p.y + c.y) / 2;
    const d = `M ${p.x} ${p.y + NODE_RADIUS} C ${p.x} ${midY}, ${c.x} ${midY}, ${c.x} ${c.y - NODE_RADIUS}`;
    path.setAttribute('d', d);
    path.classList.add('tree-edge');
    path.id = `edge-${parentNode}-${childNode}`;
    return path;
}

function createNodeGroup(node) {
    const pos = NODE_POSITIONS[node];
    const g = document.createElementNS(SVG_NS, 'g');
    g.classList.add('tree-node-group');
    g.id = `node-group-${node}`;

    // Circle
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', pos.x);
    circle.setAttribute('cy', pos.y);
    circle.setAttribute('r', NODE_RADIUS);
    circle.classList.add('node-circle');
    circle.id = `node-circle-${node}`;
    g.appendChild(circle);

    // Label (node name)
    const label = document.createElementNS(SVG_NS, 'text');
    label.setAttribute('x', pos.x);
    label.setAttribute('y', pos.y);
    label.classList.add('node-label');
    label.textContent = node;
    g.appendChild(label);

    // Value text (below circle)
    const valText = document.createElementNS(SVG_NS, 'text');
    valText.setAttribute('x', pos.x);
    valText.setAttribute('y', pos.y + NODE_RADIUS + 16);
    valText.classList.add('node-value');
    valText.id = `node-value-${node}`;
    valText.textContent = '';
    g.appendChild(valText);

    // Alpha-beta text (above circle)
    const abText = document.createElementNS(SVG_NS, 'text');
    abText.setAttribute('x', pos.x);
    abText.setAttribute('y', pos.y - NODE_RADIUS - 8);
    abText.classList.add('node-ab');
    abText.id = `node-ab-${node}`;
    abText.textContent = '';
    g.appendChild(abText);

    // Type badge (MAX/MIN) — top right
    const badge = document.createElementNS(SVG_NS, 'text');
    badge.setAttribute('x', pos.x);
    badge.setAttribute('y', pos.y - NODE_RADIUS - 22);
    badge.classList.add('node-type-badge');
    badge.id = `node-badge-${node}`;
    if (LEAF_NODES.includes(node)) {
        badge.setAttribute('fill', '#34d399');
        badge.textContent = 'LEAF';
    } else if (NODE_IS_MAX[node]) {
        badge.setAttribute('fill', '#22d3ee');
        badge.textContent = 'MAX';
    } else {
        badge.setAttribute('fill', '#a855f7');
        badge.textContent = 'MIN';
    }
    g.appendChild(badge);

    return g;
}

/* ===== ALPHA-BETA ALGORITHM (JS port) ===== */
function runAlphaBeta(node, values, alpha, beta, isMax, depth) {
    if (!tree[node]) {
        // Leaf
        steps.push({ type: 'leaf', node, value: values[node], depth });
        return values[node];
    }

    steps.push({ type: 'visit', node, alpha, beta, isMax, depth });

    if (isMax) {
        let value = -Infinity;
        for (let i = 0; i < tree[node].length; i++) {
            const child = tree[node][i];
            const val = runAlphaBeta(child, values, alpha, beta, false, depth + 1);
            value = Math.max(value, val);
            alpha = Math.max(alpha, value);

            steps.push({ type: 'update', node, value, alpha, beta, isMax: true, depth });

            if (beta <= alpha) {
                // Record which children are pruned
                const prunedChildren = tree[node].slice(i + 1);
                steps.push({ type: 'prune', node, depth, prunedChildren });
                break;
            }
        }
        return value;
    } else {
        let value = Infinity;
        for (let i = 0; i < tree[node].length; i++) {
            const child = tree[node][i];
            const val = runAlphaBeta(child, values, alpha, beta, true, depth + 1);
            value = Math.min(value, val);
            beta = Math.min(beta, value);

            steps.push({ type: 'update', node, value, alpha, beta, isMax: false, depth });

            if (beta <= alpha) {
                const prunedChildren = tree[node].slice(i + 1);
                steps.push({ type: 'prune', node, depth, prunedChildren });
                break;
            }
        }
        return value;
    }
}

/* ===== UI ACTIONS ===== */
function runAlgorithm() {
    // Collect values
    const values = {};
    let valid = true;
    LEAF_NODES.forEach(node => {
        const input = document.getElementById(`input-${node}`);
        const val = parseInt(input.value);
        if (isNaN(val)) {
            input.style.borderColor = '#ef4444';
            input.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.2)';
            valid = false;
        } else {
            input.style.borderColor = '';
            input.style.boxShadow = '';
            values[node] = val;
        }
    });

    if (!valid) return;

    // Reset state
    resetVisualization();
    steps = [];
    currentStep = -1;

    // Run algorithm (collects steps)
    const result = runAlphaBeta('A', values, -Infinity, Infinity, true, 0);
    steps.push({ type: 'result', value: result });

    // Show controls
    document.getElementById('controls').classList.add('visible');
    updateStepCounter();

    // Auto-play
    togglePlay();
}

function resetAll() {
    stopPlay();
    steps = [];
    currentStep = -1;
    resetVisualization();
    document.getElementById('controls').classList.remove('visible');
    document.getElementById('resultBanner').classList.remove('visible');
    document.getElementById('logContent').innerHTML = '<p class="log-placeholder">Run the algorithm to see step-by-step execution...</p>';
    LEAF_NODES.forEach(node => {
        const input = document.getElementById(`input-${node}`);
        input.value = '';
        input.style.borderColor = '';
        input.style.boxShadow = '';
    });
    updateStepCounter();
}

function randomizeValues() {
    LEAF_NODES.forEach(node => {
        document.getElementById(`input-${node}`).value = Math.floor(Math.random() * 20) - 5;
    });
}

function resetVisualization() {
    // Reset all node visuals
    Object.keys(NODE_POSITIONS).forEach(node => {
        const circle = document.getElementById(`node-circle-${node}`);
        if (circle) {
            circle.className.baseVal = 'node-circle';
        }
        const valEl = document.getElementById(`node-value-${node}`);
        if (valEl) { valEl.textContent = ''; valEl.classList.remove('visible'); }
        const abEl = document.getElementById(`node-ab-${node}`);
        if (abEl) { abEl.textContent = ''; abEl.classList.remove('visible'); }
        const badge = document.getElementById(`node-badge-${node}`);
        if (badge) badge.classList.remove('visible');
    });

    // Reset all edges
    document.querySelectorAll('.tree-edge').forEach(edge => {
        edge.className.baseVal = 'tree-edge';
    });

    // Remove any prune X marks
    document.querySelectorAll('.prune-x').forEach(el => el.remove());

    // Hide result
    document.getElementById('resultBanner').classList.remove('visible');
}

/* ===== PLAYBACK ===== */
function togglePlay() {
    if (isPlaying) {
        stopPlay();
    } else {
        isPlaying = true;
        document.getElementById('btnPlayPause').textContent = '⏸';
        playInterval = setInterval(() => {
            if (currentStep < steps.length - 1) {
                stepForward();
            } else {
                stopPlay();
            }
        }, animSpeed);
    }
}

function stopPlay() {
    isPlaying = false;
    document.getElementById('btnPlayPause').textContent = '▶';
    if (playInterval) {
        clearInterval(playInterval);
        playInterval = null;
    }
}

function stepForward() {
    if (currentStep >= steps.length - 1) return;
    currentStep++;
    applyStep(currentStep);
    updateStepCounter();
}

function stepBack() {
    if (currentStep < 0) return;
    // Replay from beginning to currentStep - 1
    const target = currentStep - 1;
    resetVisualization();
    document.getElementById('logContent').innerHTML = '';
    currentStep = -1;
    for (let i = 0; i <= target; i++) {
        currentStep = i;
        applyStep(i, true); // silent = no animation delay
    }
    updateStepCounter();
}

function updateSpeed(val) {
    document.getElementById('speedLabel').textContent = val + 'x';
    animSpeed = Math.max(100, 800 - (val - 1) * 75);
    if (isPlaying) {
        stopPlay();
        togglePlay();
    }
}

function updateStepCounter() {
    const counter = document.getElementById('stepCounter');
    counter.textContent = `Step ${Math.max(0, currentStep + 1)} / ${steps.length}`;
}

/* ===== APPLY STEP ===== */
function applyStep(index, silent) {
    const step = steps[index];
    if (!step) return;

    // Clear all active states first
    document.querySelectorAll('.node-circle.active-node').forEach(el => {
        el.classList.remove('active-node');
    });
    document.querySelectorAll('.tree-edge.active').forEach(el => {
        el.classList.remove('active');
        el.classList.add('visited');
    });

    switch (step.type) {
        case 'visit':
            applyVisit(step);
            break;
        case 'leaf':
            applyLeaf(step);
            break;
        case 'update':
            applyUpdate(step);
            break;
        case 'prune':
            applyPrune(step);
            break;
        case 'result':
            applyResult(step);
            break;
    }

    // Add log entry
    if (!silent) {
        addLogEntry(step);
    } else {
        addLogEntry(step, true);
    }
}

function applyVisit(step) {
    const circle = document.getElementById(`node-circle-${step.node}`);
    circle.classList.add('active-node');

    // Show badge
    const badge = document.getElementById(`node-badge-${step.node}`);
    badge.classList.add('visible');

    // Show alpha-beta
    const abEl = document.getElementById(`node-ab-${step.node}`);
    abEl.textContent = `α=${fmtNum(step.alpha)} β=${fmtNum(step.beta)}`;
    abEl.classList.add('visible');

    // Highlight incoming edge
    highlightEdgeTo(step.node);
}

function applyLeaf(step) {
    const circle = document.getElementById(`node-circle-${step.node}`);
    circle.classList.add('leaf-node', 'active-node');

    const badge = document.getElementById(`node-badge-${step.node}`);
    badge.classList.add('visible');

    const valEl = document.getElementById(`node-value-${step.node}`);
    valEl.textContent = `= ${step.value}`;
    valEl.classList.add('visible');

    highlightEdgeTo(step.node);
}

function applyUpdate(step) {
    const circle = document.getElementById(`node-circle-${step.node}`);
    circle.classList.remove('active-node');
    circle.classList.add(step.isMax ? 'max-node' : 'min-node');

    const valEl = document.getElementById(`node-value-${step.node}`);
    valEl.textContent = `val=${step.value}`;
    valEl.classList.add('visible');

    const abEl = document.getElementById(`node-ab-${step.node}`);
    abEl.textContent = `α=${fmtNum(step.alpha)} β=${fmtNum(step.beta)}`;
    abEl.classList.add('visible');
}

function applyPrune(step) {
    const circle = document.getElementById(`node-circle-${step.node}`);
    // Mark pruned children and their subtrees
    step.prunedChildren.forEach(child => {
        markPruned(child);
        // Mark the edge from parent to pruned child
        const edge = document.getElementById(`edge-${step.node}-${child}`);
        if (edge) edge.classList.add('pruned');
    });

    // Add visual X marks on pruned edges
    const svg = document.getElementById('treeSvg');
    step.prunedChildren.forEach(child => {
        const p = NODE_POSITIONS[step.node];
        const c = NODE_POSITIONS[child];
        const midX = (p.x + c.x) / 2;
        const midY = (p.y + c.y) / 2;

        const line1 = document.createElementNS(SVG_NS, 'line');
        line1.setAttribute('x1', midX - 8);
        line1.setAttribute('y1', midY - 8);
        line1.setAttribute('x2', midX + 8);
        line1.setAttribute('y2', midY + 8);
        line1.classList.add('prune-x', 'visible');
        svg.appendChild(line1);

        const line2 = document.createElementNS(SVG_NS, 'line');
        line2.setAttribute('x1', midX + 8);
        line2.setAttribute('y1', midY - 8);
        line2.setAttribute('x2', midX - 8);
        line2.setAttribute('y2', midY + 8);
        line2.classList.add('prune-x', 'visible');
        svg.appendChild(line2);
    });
}

function markPruned(node) {
    const circle = document.getElementById(`node-circle-${node}`);
    if (circle) circle.classList.add('pruned-node');
    if (tree[node]) {
        tree[node].forEach(child => {
            const edge = document.getElementById(`edge-${node}-${child}`);
            if (edge) edge.classList.add('pruned');
            markPruned(child);
        });
    }
}

function applyResult(step) {
    const circle = document.getElementById(`node-circle-A`);
    circle.classList.remove('active-node');
    circle.classList.add('max-node');

    const valEl = document.getElementById(`node-value-A`);
    valEl.textContent = `= ${step.value}`;
    valEl.classList.add('visible');

    document.getElementById('resultValue').textContent = step.value;
    document.getElementById('resultBanner').classList.add('visible');
}

function highlightEdgeTo(node) {
    // Find parent edge
    const allNodes = Object.keys(tree);
    for (const parent of allNodes) {
        if (tree[parent] && tree[parent].includes(node)) {
            const edge = document.getElementById(`edge-${parent}-${node}`);
            if (edge) {
                edge.classList.add('active');
            }
            break;
        }
    }
}

/* ===== LOG ENTRIES ===== */
function addLogEntry(step, instant) {
    const log = document.getElementById('logContent');
    // Clear placeholder
    const placeholder = log.querySelector('.log-placeholder');
    if (placeholder) placeholder.remove();

    const entry = document.createElement('div');
    entry.className = 'log-entry';
    if (instant) entry.style.animation = 'none';

    const indent = '│  '.repeat(step.depth || 0);
    const indentSpan = indent ? `<span class="indent">${indent}</span>` : '';

    switch (step.type) {
        case 'visit':
            entry.classList.add('visit');
            entry.innerHTML = `${indentSpan}▸ Visiting <strong>${step.node}</strong> | α=${fmtNum(step.alpha)}, β=${fmtNum(step.beta)}`;
            break;
        case 'leaf':
            entry.classList.add('leaf');
            entry.innerHTML = `${indentSpan}🍃 Leaf <strong>${step.node}</strong> = ${step.value}`;
            break;
        case 'update':
            entry.classList.add(step.isMax ? 'update-max' : 'update-min');
            const role = step.isMax ? 'MAX' : 'MIN';
            entry.innerHTML = `${indentSpan}↻ Updated <strong>${step.node}</strong> (${role}): val=${step.value}, α=${fmtNum(step.alpha)}, β=${fmtNum(step.beta)}`;
            break;
        case 'prune':
            entry.classList.add('prune');
            entry.innerHTML = `${indentSpan}✂️ PRUNED remaining children of <strong>${step.node}</strong>`;
            break;
        case 'result':
            entry.classList.add('result');
            entry.innerHTML = `✅ Final Result at Root: <strong>${step.value}</strong>`;
            break;
    }

    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;
}

/* ===== UTILS ===== */
function fmtNum(n) {
    if (n === Infinity) return '∞';
    if (n === -Infinity) return '-∞';
    return n;
}
