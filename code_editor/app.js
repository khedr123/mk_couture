// =====================================================
//  Nova Code — Modern Code Editor
//  app.js — Full Application Logic
// =====================================================

// =====================================================
// State
// =====================================================
const state = {
  files: {},
  openTabs: [],
  activeTab: null,
  sidebarWidth: 240,
  terminalOpen: true,
  activePanel: 'explorer',
  cursorLine: 1,
  cursorCol: 1,
};

// =====================================================
// Default Files
// =====================================================
const DEFAULT_FILES = {
  'nova-project': {
    type: 'folder',
    children: {
      'src': {
        type: 'folder',
        children: {
          'main.js': { type: 'file', language: 'javascript', content: `// 🚀 Nova Code — JavaScript Demo
// A beautiful, modern code editor experience

import { createApp } from './app.js';
import { Router } from './router.js';

const CONFIG = {
  version: '2.4.1',
  debug: false,
  features: {
    darkMode: true,
    autoSave: true,
    linting: true,
  },
};

/**
 * Initializes the main application
 * @param {Object} config - App configuration
 * @returns {Promise<App>}
 */
async function init(config) {
  const router = new Router({ mode: 'history' });
  const app = await createApp({ router, config });

  router.addRoute('/', () => app.renderHome());
  router.addRoute('/about', () => app.renderAbout());
  router.addRoute('/dashboard', () => app.renderDashboard());

  await router.start();
  return app;
}

// Event listeners
window.addEventListener('DOMContentLoaded', async () => {
  try {
    const app = await init(CONFIG);
    console.log(\`✓ App started (v\${CONFIG.version})\`);
    window.__app = app;
  } catch (err) {
    console.error('Failed to initialize:', err);
  }
});

export { init, CONFIG };
` },
          'app.js': { type: 'file', language: 'javascript', content: `// App factory module
import { EventEmitter } from './events.js';
import { render } from './renderer.js';

export class App extends EventEmitter {
  #router;
  #state;

  constructor({ router, config }) {
    super();
    this.#router = router;
    this.#state = {
      user: null,
      theme: config.features.darkMode ? 'dark' : 'light',
      data: new Map(),
    };
  }

  async renderHome() {
    const template = await this.#loadTemplate('home');
    return render(template, {
      title: 'Welcome to Nova',
      user: this.#state.user,
    });
  }

  async renderDashboard() {
    if (!this.#state.user) {
      return this.#router.navigate('/login');
    }
    const data = await this.#fetchDashboardData();
    return render('dashboard', data);
  }

  async #fetchDashboardData() {
    const res = await fetch('/api/dashboard');
    return res.json();
  }

  async #loadTemplate(name) {
    const cached = this.#state.data.get(name);
    if (cached) return cached;
    const tpl = await import(\`./templates/\${name}.js\`);
    this.#state.data.set(name, tpl.default);
    return tpl.default;
  }
}

export async function createApp(options) {
  const app = new App(options);
  await app.initialize?.();
  return app;
}
` },
          'router.js': { type: 'file', language: 'javascript', content: `// Client-side router
export class Router {
  #routes = new Map();
  #mode;
  #currentRoute = null;

  constructor({ mode = 'hash' } = {}) {
    this.#mode = mode;
  }

  addRoute(path, handler) {
    this.#routes.set(path, handler);
    return this;
  }

  async navigate(path) {
    const handler = this.#routes.get(path);
    if (!handler) {
      console.warn(\`[Router] No route found for: \${path}\`);
      return;
    }
    this.#currentRoute = path;
    if (this.#mode === 'history') {
      history.pushState(null, '', path);
    }
    return handler();
  }

  async start() {
    const path = this.#mode === 'history'
      ? location.pathname
      : location.hash.slice(1) || '/';
    return this.navigate(path);
  }
}
` },
        }
      },
      'styles': {
        type: 'folder',
        children: {
          'index.css': { type: 'file', language: 'css', content: `/* Nova Project — Main Stylesheet */

:root {
  --color-bg: #0d0e11;
  --color-surface: #13141a;
  --color-accent: #6366f1;
  --color-text: #e4e6ef;
  --color-muted: #6b7280;
  --radius: 8px;
  --transition: 0.2s ease;
}

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', system-ui, sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  line-height: 1.6;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

/* Typography */
h1, h2, h3, h4, h5, h6 {
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

h1 { font-size: clamp(2rem, 5vw, 4rem); }
h2 { font-size: clamp(1.5rem, 3vw, 2.5rem); }

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all var(--transition);
}

.btn-primary {
  background: var(--color-accent);
  color: white;
}

.btn-primary:hover {
  filter: brightness(1.1);
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.3);
}

/* Cards */
.card {
  background: var(--color-surface);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: calc(var(--radius) * 1.5);
  padding: 24px;
  transition: transform var(--transition), box-shadow var(--transition);
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
}
` },
        }
      },
      'tests': {
        type: 'folder',
        children: {
          'app.test.js': { type: 'file', language: 'javascript', content: `// Unit Tests — Nova Project
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { Router } from '../src/router.js';

describe('App', () => {
  let app;
  let router;

  beforeEach(async () => {
    router = new Router({ mode: 'history' });
    app = await createApp({ router, config: { features: { darkMode: true } } });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create an app instance', () => {
    expect(app).toBeDefined();
  });

  it('should render home page', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: () => ({}) });
    global.fetch = fetchMock;

    router.addRoute('/', () => app.renderHome());
    const result = await router.navigate('/');
    expect(result).toBeDefined();
  });

  it('should redirect unauthenticated user from dashboard', async () => {
    const navSpy = vi.spyOn(router, 'navigate');
    router.addRoute('/dashboard', () => app.renderDashboard());
    router.addRoute('/login', () => 'login page');

    await router.navigate('/dashboard');
    expect(navSpy).toHaveBeenCalledWith('/login');
  });
});

describe('Router', () => {
  let router;

  beforeEach(() => {
    router = new Router({ mode: 'history' });
  });

  it('should register and navigate to routes', async () => {
    const handler = vi.fn().mockReturnValue('home');
    router.addRoute('/', handler);

    const result = await router.navigate('/');
    expect(handler).toHaveBeenCalled();
    expect(result).toBe('home');
  });

  it('should warn on unknown route', async () => {
    const warn = vi.spyOn(console, 'warn');
    await router.navigate('/unknown');
    expect(warn).toHaveBeenCalled();
  });
});
` },
        }
      },
      'README.md': { type: 'file', language: 'markdown', content: `# Nova Project

> A modern, production-ready JavaScript application scaffold.

## Features

- ⚡ **Blazing fast** — built with Vite and optimized for performance
- 🧪 **Fully tested** — comprehensive unit and integration tests
- 🎨 **Beautiful UI** — crafted with a custom design system
- 📦 **Zero config** — sensible defaults out of the box
- 🔒 **Type-safe** — full TypeScript support

## Quick Start

\`\`\`bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
\`\`\`

## Project Structure

\`\`\`
nova-project/
├── src/
│   ├── main.js       # Application entry point
│   ├── app.js        # App factory
│   └── router.js     # Client-side router
├── styles/
│   └── index.css     # Design system
├── tests/
│   └── app.test.js   # Unit tests
└── README.md
\`\`\`

## License

MIT © Nova Labs 2024
` },
      'package.json': { type: 'file', language: 'json', content: `{
  "name": "nova-project",
  "version": "2.4.1",
  "description": "A modern JavaScript application scaffold",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "lint": "eslint src --ext .js,.ts",
    "format": "prettier --write src/**/*.{js,ts,css}"
  },
  "dependencies": {
    "vite": "^5.0.0"
  },
  "devDependencies": {
    "vitest": "^1.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
` },
    }
  }
};

// =====================================================
// Syntax Highlighting
// =====================================================
const KEYWORDS = {
  javascript: ['const','let','var','function','return','if','else','for','while','do','switch','case','break','continue','class','extends','new','this','super','import','export','default','from','async','await','try','catch','finally','throw','typeof','instanceof','in','of','null','undefined','true','false','void','delete','yield','static','get','set','private','public','protected'],
  css: ['body','html','div','span','a','p','h1','h2','h3','h4','h5','h6','ul','ol','li','table','tr','td','th','form','input','button','select','textarea','img','nav','header','footer','main','section','article','aside','@media','@keyframes','@import','@charset'],
  python: ['def','class','return','if','elif','else','for','while','import','from','as','with','try','except','finally','raise','pass','break','continue','and','or','not','in','is','lambda','yield','async','await','True','False','None','self','super','global','nonlocal'],
};

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightCode(code, language = 'javascript') {
  let escaped = escapeHtml(code);
  const kw = (KEYWORDS[language] || KEYWORDS.javascript);

  if (language === 'json') {
    return escaped
      .replace(/"([^"\\]|\\.)*"/g, m => `<span style="color:var(--syn-string)">${m}</span>`)
      .replace(/\b(true|false|null)\b/g, m => `<span style="color:var(--syn-keyword)">${m}</span>`)
      .replace(/\b(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g, m => `<span style="color:var(--syn-number)">${m}</span>`);
  }

  if (language === 'markdown') {
    return escaped
      .replace(/^(#{1,6} .+)$/gm, m => `<span style="color:var(--syn-function);font-weight:700">${m}</span>`)
      .replace(/\*\*(.+?)\*\*/g, (_, m) => `<span style="color:var(--syn-builtin);font-weight:700">**${m}**</span>`)
      .replace(/`([^`]+)`/g, (_, m) => `<span style="color:var(--syn-string)">\`${m}\`</span>`)
      .replace(/^(&gt;.*)$/gm, m => `<span style="color:var(--syn-comment)">${m}</span>`)
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<span style="color:var(--syn-function)">[${t}]</span><span style="color:var(--syn-operator)">(${u})</span>`)
      .replace(/^([-*+] .+)$/gm, m => `<span style="color:var(--syn-property)">${m}</span>`);
  }

  if (language === 'css') {
    return escaped
      .replace(/(\/\*[\s\S]*?\*\/)/g, m => `<span style="color:var(--syn-comment)">${m}</span>`)
      .replace(/([.#]?[\w-]+)\s*\{/g, (_, sel) => `<span style="color:var(--syn-function)">${sel}</span> {`)
      .replace(/([\w-]+)\s*:/g, (_, prop) => `<span style="color:var(--syn-property)">${prop}</span>:`)
      .replace(/:\s*([^;{}]+)/g, (_, val) => `: <span style="color:var(--syn-string)">${val}</span>`)
      .replace(/(var\(--[\w-]+\))/g, m => `<span style="color:var(--syn-type)">${m}</span>`);
  }

  // JavaScript / Python / default
  escaped = escaped
    // Single-line comments
    .replace(/(\/\/.*$)/gm, m => `<span style="color:var(--syn-comment)">${m}</span>`)
    // Multi-line comments
    .replace(/(\/\*[\s\S]*?\*\/)/g, m => `<span style="color:var(--syn-comment)">${m}</span>`)
    // Template literals
    .replace(/(`[^`]*`)/g, m => `<span style="color:var(--syn-string)">${m}</span>`)
    // Strings
    .replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, m => `<span style="color:var(--syn-string)">${m}</span>`)
    // Numbers
    .replace(/\b(\d+(?:\.\d+)?(?:n|[eE][+-]?\d+)?)\b/g, m => `<span style="color:var(--syn-number)">${m}</span>`)
    // Keywords (safe boundaries)
    .replace(new RegExp(`\\b(${kw.join('|')})\\b`, 'g'), m => `<span style="color:var(--syn-keyword)">${m}</span>`)
    // Function declarations / calls
    .replace(/\b([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g, (_, fn) => {
      const isKw = kw.includes(fn);
      return isKw
        ? `<span style="color:var(--syn-keyword)">${fn}</span>(`
        : `<span style="color:var(--syn-function)">${fn}</span>(`;
    })
    // Class names / constructors
    .replace(/\b([A-Z][A-Za-z0-9_$]*)\b/g, m => `<span style="color:var(--syn-type)">${m}</span>`)
    // Operators
    .replace(/([=!<>+\-*/%&|^~?:]+)/g, m => `<span style="color:var(--syn-operator)">${m}</span>`)
    // Decorators
    .replace(/(@[A-Za-z_$][A-Za-z0-9_$]*)/g, m => `<span style="color:var(--syn-builtin)">${m}</span>`);

  return escaped;
}

// =====================================================
// File Tree Builder
// =====================================================
function getFileIcon(name, type) {
  if (type === 'folder') return { icon: '📁', cls: 'ft-folder' };
  const ext = name.split('.').pop().toLowerCase();
  const map = {
    js: { icon: '🟨', cls: 'ft-js' },
    ts: { icon: '🔷', cls: 'ft-ts' },
    jsx: { icon: '⚛️', cls: 'ft-js' },
    tsx: { icon: '⚛️', cls: 'ft-ts' },
    py: { icon: '🐍', cls: 'ft-py' },
    html: { icon: '🌐', cls: 'ft-html' },
    css: { icon: '🎨', cls: 'ft-css' },
    scss: { icon: '🎨', cls: 'ft-css' },
    json: { icon: '📋', cls: 'ft-json' },
    md: { icon: '📝', cls: 'ft-md' },
    go: { icon: '🐹', cls: 'ft-go' },
    rs: { icon: '🦀', cls: 'ft-rs' },
  };
  return map[ext] || { icon: '📄', cls: '' };
}

function buildFileTree(tree, depth = 0) {
  const container = document.createElement('div');

  Object.entries(tree).forEach(([name, node]) => {
    if (node.type === 'folder') {
      const folder = document.createElement('div');
      folder.className = 'tree-folder';
      folder.style.paddingLeft = `${8 + depth * 14}px`;
      folder.dataset.name = name;

      const { icon } = getFileIcon(name, 'folder');
      folder.innerHTML = `
        <span class="tree-icon tree-folder-toggle">▶</span>
        <span class="tree-icon">${icon}</span>
        <span class="tree-label">${name}</span>
      `;

      const children = document.createElement('div');
      children.className = 'tree-children';
      children.appendChild(buildFileTree(node.children, depth + 1));

      folder.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = children.classList.toggle('open');
        folder.querySelector('.tree-folder-toggle').textContent = isOpen ? '▼' : '▶';
      });

      folder.addEventListener('contextmenu', (e) => showContextMenu(e, name, 'folder'));

      container.appendChild(folder);
      container.appendChild(children);
    } else {
      const file = document.createElement('div');
      file.className = 'tree-file';
      file.style.paddingLeft = `${8 + depth * 14 + 14}px`;
      file.dataset.path = name;
      file.dataset.language = node.language || 'javascript';

      const { icon, cls } = getFileIcon(name, 'file');
      file.innerHTML = `
        <span class="tree-icon ${cls}">${icon}</span>
        <span class="tree-label">${name}</span>
      `;

      file.addEventListener('click', (e) => {
        e.stopPropagation();
        openFile(name, node.content, node.language);
      });

      file.addEventListener('contextmenu', (e) => showContextMenu(e, name, 'file'));

      // Store node reference
      state.files[name] = node;
      container.appendChild(file);
    }
  });

  return container;
}

function flattenFiles(tree, prefix = '') {
  let files = {};
  Object.entries(tree).forEach(([name, node]) => {
    const path = prefix ? `${prefix}/${name}` : name;
    if (node.type === 'folder') {
      Object.assign(files, flattenFiles(node.children, path));
    } else {
      files[name] = { ...node, path };
    }
  });
  return files;
}

// =====================================================
// Tabs
// =====================================================
function openFile(name, content, language = 'javascript') {
  // If already open, just activate
  if (state.openTabs.find(t => t.name === name)) {
    activateTab(name);
    return;
  }

  state.openTabs.push({ name, content, language, modified: false });
  renderTabs();
  activateTab(name);
}

function renderTabs() {
  const container = document.getElementById('tabs-container');
  container.innerHTML = '';

  state.openTabs.forEach(tab => {
    const el = document.createElement('div');
    el.className = `tab ${tab.name === state.activeTab ? 'active' : ''}`;
    el.dataset.name = tab.name;

    const { icon, cls } = getFileIcon(tab.name, 'file');
    el.innerHTML = `
      <span class="tab-icon ${cls}">${icon}</span>
      <span class="tab-name">${tab.name}</span>
      <span class="tab-modified ${tab.modified ? 'show' : ''}"></span>
      <span class="tab-close" data-name="${tab.name}">✕</span>
    `;

    el.addEventListener('click', (e) => {
      if (!e.target.classList.contains('tab-close')) {
        activateTab(tab.name);
      }
    });

    el.querySelector('.tab-close').addEventListener('click', (e) => {
      e.stopPropagation();
      closeTab(tab.name);
    });

    container.appendChild(el);
  });
}

function activateTab(name) {
  state.activeTab = name;
  renderTabs();

  const tab = state.openTabs.find(t => t.name === name);
  if (!tab) return;

  // Update editor
  const editor = document.getElementById('code-editor');
  editor.value = tab.content;
  updateHighlight();
  updateLineNumbers(tab.content);
  updateBreadcrumb(name);
  updateStatusLang(tab.language);
  markFileActive(name);
  document.getElementById('welcome-screen').classList.add('hidden');
}

function closeTab(name) {
  const idx = state.openTabs.findIndex(t => t.name === name);
  if (idx === -1) return;
  state.openTabs.splice(idx, 1);

  if (state.activeTab === name) {
    const next = state.openTabs[idx] || state.openTabs[idx - 1];
    if (next) {
      activateTab(next.name);
    } else {
      state.activeTab = null;
      document.getElementById('code-editor').value = '';
      document.getElementById('code-highlight').innerHTML = '';
      document.getElementById('line-numbers').innerHTML = '';
      document.getElementById('welcome-screen').classList.remove('hidden');
    }
  }
  renderTabs();
}

function markFileActive(name) {
  document.querySelectorAll('.tree-file').forEach(el => {
    el.classList.toggle('active', el.dataset.path === name);
  });
}

// =====================================================
// Editor Core
// =====================================================
function updateHighlight() {
  const editor = document.getElementById('code-editor');
  const highlight = document.getElementById('code-highlight');
  const tab = state.openTabs.find(t => t.name === state.activeTab);
  const lang = tab ? tab.language : 'javascript';

  highlight.innerHTML = highlightCode(editor.value, lang);

  if (tab) tab.content = editor.value;

  syncScroll();
}

function syncScroll() {
  const editor = document.getElementById('code-editor');
  const highlight = document.getElementById('code-highlight');
  const lineNums = document.getElementById('line-numbers');

  highlight.scrollTop = editor.scrollTop;
  highlight.scrollLeft = editor.scrollLeft;
  lineNums.scrollTop = editor.scrollTop;
}

function updateLineNumbers(text) {
  const lines = text.split('\n');
  const container = document.getElementById('line-numbers');
  container.innerHTML = lines
    .map((_, i) => `<span class="line-num" data-line="${i + 1}">${i + 1}</span>`)
    .join('');
}

function updateCursorPosition() {
  const editor = document.getElementById('code-editor');
  const text = editor.value.substring(0, editor.selectionStart);
  const lines = text.split('\n');
  state.cursorLine = lines.length;
  state.cursorCol = lines[lines.length - 1].length + 1;

  document.getElementById('status-cursor').textContent =
    `Ln ${state.cursorLine}, Col ${state.cursorCol}`;

  // Update active line number
  document.querySelectorAll('.line-num').forEach((el, i) => {
    el.classList.toggle('active', i + 1 === state.cursorLine);
  });
}

function updateBreadcrumb(name) {
  const bc = document.getElementById('breadcrumb');
  bc.innerHTML = `
    <span class="bc-item">nova-project</span>
    <span class="bc-sep">›</span>
    <span class="bc-item bc-active">${name}</span>
  `;
}

function updateStatusLang(lang) {
  const langMap = {
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    python: 'Python',
    css: 'CSS',
    html: 'HTML',
    json: 'JSON',
    markdown: 'Markdown',
    go: 'Go',
  };
  document.getElementById('status-lang').textContent = langMap[lang] || lang;
}

// =====================================================
// Handle Tab Key in Editor
// =====================================================
function setupEditorKeys() {
  const editor = document.getElementById('code-editor');

  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
      editor.selectionStart = editor.selectionEnd = start + 2;
      updateHighlight();
      updateLineNumbers(editor.value);
      markModified();
    }

    // Auto-close brackets
    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
    if (pairs[e.key]) {
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      if (start === end) {
        e.preventDefault();
        const before = editor.value.substring(0, start);
        const after = editor.value.substring(end);
        editor.value = before + e.key + pairs[e.key] + after;
        editor.selectionStart = editor.selectionEnd = start + 1;
        updateHighlight();
        markModified();
      }
    }

    // Ctrl+S Save
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      saveFile();
    }

    // Ctrl+/ Comment
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      toggleComment();
    }
  });

  editor.addEventListener('input', () => {
    updateHighlight();
    updateLineNumbers(editor.value);
    updateCursorPosition();
    markModified();
  });

  editor.addEventListener('keyup', updateCursorPosition);
  editor.addEventListener('click', updateCursorPosition);
  editor.addEventListener('scroll', syncScroll);
}

function markModified() {
  const tab = state.openTabs.find(t => t.name === state.activeTab);
  if (tab && !tab.modified) {
    tab.modified = true;
    renderTabs();
  }
}

function saveFile() {
  const tab = state.openTabs.find(t => t.name === state.activeTab);
  if (tab) {
    tab.modified = false;
    renderTabs();
    showNotification('success', 'File Saved', `${tab.name} saved successfully`);
  }
}

function toggleComment() {
  const editor = document.getElementById('code-editor');
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  const text = editor.value;

  const lineStart = text.lastIndexOf('\n', start - 1) + 1;
  const lineEnd = text.indexOf('\n', end);
  const line = text.substring(lineStart, lineEnd === -1 ? text.length : lineEnd);

  let newLine;
  if (line.trimStart().startsWith('//')) {
    newLine = line.replace(/^(\s*)\/\/\s?/, '$1');
  } else {
    newLine = line.replace(/^(\s*)/, '$1// ');
  }

  const before = text.substring(0, lineStart);
  const after = text.substring(lineEnd === -1 ? text.length : lineEnd);
  editor.value = before + newLine + after;
  updateHighlight();
  updateLineNumbers(editor.value);
  markModified();
}

// =====================================================
// Terminal
// =====================================================
const COMMANDS = {
  help: () => [
    { text: 'Available commands:', cls: 'info' },
    { text: '  ls        — list files', cls: '' },
    { text: '  pwd       — print directory', cls: '' },
    { text: '  cat <f>   — show file contents', cls: '' },
    { text: '  echo <t>  — print text', cls: '' },
    { text: '  date      — show date/time', cls: '' },
    { text: '  clear     — clear terminal', cls: '' },
    { text: '  npm run dev — start dev server', cls: '' },
    { text: '  npm test  — run tests', cls: '' },
  ],
  ls: () => [
    { text: 'src/   styles/   tests/   README.md   package.json', cls: '' }
  ],
  pwd: () => [{ text: '/Users/nova/nova-project', cls: '' }],
  date: () => [{ text: new Date().toString(), cls: '' }],
  'npm run dev': () => [
    { text: '  vite v5.0.12', cls: 'info' },
    { text: '', cls: '' },
    { text: '  ➜  Local:   http://localhost:5173/', cls: 'success' },
    { text: '  ➜  Network: http://192.168.1.10:5173/', cls: 'success' },
    { text: '  ➜  press h + enter to show help', cls: '' },
  ],
  'npm test': () => [
    { text: '', cls: '' },
    { text: ' RUN  tests/app.test.js', cls: 'info' },
    { text: '', cls: '' },
    { text: ' ✓ App > should create an app instance (2ms)', cls: 'success' },
    { text: ' ✓ App > should render home page (8ms)', cls: 'success' },
    { text: ' ✓ App > should redirect unauthenticated user (3ms)', cls: 'success' },
    { text: ' ✓ Router > should register and navigate to routes (1ms)', cls: 'success' },
    { text: ' ✓ Router > should warn on unknown route (1ms)', cls: 'success' },
    { text: '', cls: '' },
    { text: ' Test Files  1 passed (1)', cls: 'success' },
    { text: ' Tests       5 passed (5)', cls: 'success' },
    { text: ' Duration    0.48s', cls: '' },
  ],
};

function setupTerminal() {
  const input = document.getElementById('term-input');
  const output = document.getElementById('terminal-output');
  let history = [];
  let historyIdx = -1;

  appendTerminalLine('Welcome to Nova Terminal v1.0', 'info');
  appendTerminalLine('Type "help" for available commands.', '');
  appendTerminalLine('', '');

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const cmd = input.value.trim();
      if (!cmd) return;
      history.unshift(cmd);
      historyIdx = -1;

      appendTerminalLine(`$ ${cmd}`, 'cmd');
      executeCommand(cmd);
      input.value = '';
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      historyIdx = Math.min(historyIdx + 1, history.length - 1);
      input.value = history[historyIdx] || '';
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyIdx = Math.max(historyIdx - 1, -1);
      input.value = historyIdx === -1 ? '' : history[historyIdx];
    }

    if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      clearTerminal();
    }
  });

  document.getElementById('term-clear').addEventListener('click', clearTerminal);
  document.getElementById('term-close').addEventListener('click', () => toggleTerminal(false));
}

function executeCommand(cmd) {
  if (cmd === 'clear') { clearTerminal(); return; }

  const fn = COMMANDS[cmd] || COMMANDS[cmd.split(' ')[0]];
  if (fn) {
    fn().forEach(line => appendTerminalLine(line.text, line.cls));
  } else if (cmd.startsWith('echo ')) {
    appendTerminalLine(cmd.slice(5), '');
  } else if (cmd.startsWith('cat ')) {
    const name = cmd.slice(4).trim();
    const file = state.files[name];
    if (file) {
      file.content.split('\n').slice(0, 20).forEach(line => appendTerminalLine(line, ''));
      if (file.content.split('\n').length > 20) appendTerminalLine('...', 'info');
    } else {
      appendTerminalLine(`cat: ${name}: No such file or directory`, 'error');
    }
  } else {
    appendTerminalLine(`bash: ${cmd.split(' ')[0]}: command not found`, 'error');
  }
  appendTerminalLine('', '');
}

function appendTerminalLine(text, cls) {
  const output = document.getElementById('terminal-output');
  const line = document.createElement('div');
  line.className = `term-line ${cls}`;
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function clearTerminal() {
  document.getElementById('terminal-output').innerHTML = '';
}

function toggleTerminal(force) {
  const panel = document.getElementById('terminal-panel');
  const shouldOpen = force !== undefined ? force : panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !shouldOpen);
  state.terminalOpen = shouldOpen;
}

// =====================================================
// Search
// =====================================================
function setupSearch() {
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');

  input.addEventListener('input', () => {
    const q = input.value.trim();
    results.innerHTML = '';
    if (!q) return;

    const allFiles = flattenFiles(DEFAULT_FILES['nova-project'].children);
    let found = 0;

    Object.entries(allFiles).forEach(([name, file]) => {
      const lines = file.content.split('\n');
      lines.forEach((line, idx) => {
        if (line.toLowerCase().includes(q.toLowerCase()) && found < 20) {
          found++;
          const hi = line.replace(new RegExp(`(${q})`, 'gi'), '<span class="search-highlight">$1</span>');
          const match = document.createElement('div');
          match.className = 'search-match';
          match.innerHTML = `
            <div class="search-file-name">${name}:${idx + 1}</div>
            <div class="search-snippet">${hi.trim()}</div>
          `;
          match.addEventListener('click', () => {
            openFile(name, file.content, file.language);
            switchPanel('explorer');
          });
          results.appendChild(match);
        }
      });
    });

    if (!found) {
      results.innerHTML = `<div style="color:var(--text-muted);padding:12px;font-size:12px">No results for "${q}"</div>`;
    }
  });
}

// =====================================================
// Panel Switching
// =====================================================
function switchPanel(panel) {
  state.activePanel = panel;
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.ab-btn').forEach(b => b.classList.remove('active'));

  const p = document.getElementById(`panel-${panel}`);
  if (p) p.classList.add('active');

  const btn = document.getElementById(`ab-${panel}`);
  if (btn) btn.classList.add('active');
}

function setupActivityBar() {
  document.querySelectorAll('.ab-btn[data-panel]').forEach(btn => {
    btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
  });
}

// =====================================================
// Sidebar Resize
// =====================================================
function setupSidebarResize() {
  const handle = document.getElementById('sidebar-resize');
  const sidebar = document.getElementById('sidebar');
  let dragging = false;
  let startX, startW;

  handle.addEventListener('mousedown', (e) => {
    dragging = true;
    startX = e.clientX;
    startW = sidebar.offsetWidth;
    handle.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  });

  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const delta = e.clientX - startX;
    const newW = Math.min(400, Math.max(160, startW + delta));
    sidebar.style.width = newW + 'px';
    state.sidebarWidth = newW;
  });

  document.addEventListener('mouseup', () => {
    if (dragging) {
      dragging = false;
      handle.classList.remove('dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
  });
}

// =====================================================
// Context Menu
// =====================================================
let ctxTarget = null;
function showContextMenu(e, name, type) {
  e.preventDefault();
  e.stopPropagation();
  ctxTarget = { name, type };

  const menu = document.getElementById('context-menu');
  menu.classList.remove('hidden');
  menu.style.left = e.clientX + 'px';
  menu.style.top = e.clientY + 'px';

  // Adjust position if out of bounds
  const rect = menu.getBoundingClientRect();
  if (rect.right > window.innerWidth) menu.style.left = (e.clientX - rect.width) + 'px';
  if (rect.bottom > window.innerHeight) menu.style.top = (e.clientY - rect.height) + 'px';
}

function setupContextMenu() {
  document.addEventListener('click', () => {
    document.getElementById('context-menu').classList.add('hidden');
  });

  document.querySelectorAll('.ctx-item').forEach(item => {
    item.addEventListener('click', () => {
      if (!ctxTarget) return;
      const action = item.dataset.action;
      if (action === 'open' && ctxTarget.type === 'file') {
        const file = state.files[ctxTarget.name];
        if (file) openFile(ctxTarget.name, file.content, file.language);
      } else if (action === 'copy') {
        navigator.clipboard.writeText(ctxTarget.name).then(() =>
          showNotification('success', 'Copied', `Path copied to clipboard`)
        );
      } else if (action === 'delete') {
        showNotification('warning', 'Delete', `"${ctxTarget.name}" would be deleted`);
      }
      document.getElementById('context-menu').classList.add('hidden');
    });
  });
}

// =====================================================
// Notifications
// =====================================================
function showNotification(type, title, msg, duration = 3500) {
  const container = document.getElementById('notifications');
  const icons = { info: 'ℹ️', success: '✅', warning: '⚠️', error: '❌' };

  const notif = document.createElement('div');
  notif.className = `notif ${type}`;
  notif.innerHTML = `
    <div class="notif-icon">${icons[type]}</div>
    <div class="notif-body">
      <div class="notif-title">${title}</div>
      <div class="notif-msg">${msg}</div>
    </div>
    <span class="notif-close">✕</span>
  `;

  notif.querySelector('.notif-close').addEventListener('click', () => dismiss(notif));
  container.appendChild(notif);

  const t = setTimeout(() => dismiss(notif), duration);
  function dismiss(el) {
    clearTimeout(t);
    el.style.animation = 'slideIn 0.2s ease reverse';
    setTimeout(() => el.remove(), 200);
  }
}

// =====================================================
// Command Palette
// =====================================================
const COMMANDS_PALETTE = [
  { icon: '📄', name: 'New File',          kbd: '⌘N',   action: () => { createNewFile(); } },
  { icon: '💾', name: 'Save File',         kbd: '⌘S',   action: saveFile },
  { icon: '🔍', name: 'Find in Files',     kbd: '⌘⇧F', action: () => switchPanel('search') },
  { icon: '▶️', name: 'Run Code',          kbd: '⌘↵',  action: runCode },
  { icon: '⌥', name: 'Toggle Terminal',   kbd: '⌃`',   action: () => toggleTerminal(!state.terminalOpen) },
  { icon: '🎨', name: 'Toggle Theme',      kbd: '',      action: () => showNotification('info','Theme','Theme toggled') },
  { icon: '⚙️', name: 'Open Settings',    kbd: '',      action: () => switchPanel('extensions') },
  { icon: '📦', name: 'Extensions',       kbd: '',      action: () => switchPanel('extensions') },
  { icon: '🌿', name: 'Source Control',   kbd: '',      action: () => switchPanel('git') },
  { icon: '🔎', name: 'Go to Line',       kbd: '⌃G',   action: () => { closePalette(); const editor = document.getElementById('code-editor'); editor.focus(); } },
];

let paletteIdx = 0;

function openPalette() {
  document.getElementById('cmd-palette-overlay').classList.remove('hidden');
  document.getElementById('cmd-input').value = '';
  document.getElementById('cmd-input').focus();
  paletteIdx = 0;
  renderPalette('');
}

function closePalette() {
  document.getElementById('cmd-palette-overlay').classList.add('hidden');
}

function renderPalette(q) {
  const results = document.getElementById('cmd-results');
  const filtered = q
    ? COMMANDS_PALETTE.filter(c => c.name.toLowerCase().includes(q.toLowerCase()))
    : COMMANDS_PALETTE;

  results.innerHTML = '';
  filtered.forEach((cmd, i) => {
    const item = document.createElement('div');
    item.className = `cmd-item ${i === paletteIdx ? 'selected' : ''}`;
    item.innerHTML = `
      <span class="cmd-item-icon">${cmd.icon}</span>
      <span class="cmd-item-name">${cmd.name}</span>
      ${cmd.kbd ? `<kbd class="cmd-item-kbd">${cmd.kbd}</kbd>` : ''}
    `;
    item.addEventListener('click', () => { closePalette(); cmd.action(); });
    results.appendChild(item);
  });
}

function setupCommandPalette() {
  const input = document.getElementById('cmd-input');
  const overlay = document.getElementById('cmd-palette-overlay');

  input.addEventListener('input', () => {
    paletteIdx = 0;
    renderPalette(input.value);
  });

  input.addEventListener('keydown', (e) => {
    const items = document.querySelectorAll('.cmd-item');
    if (e.key === 'ArrowDown') { e.preventDefault(); paletteIdx = (paletteIdx + 1) % items.length; renderPalette(input.value); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); paletteIdx = (paletteIdx - 1 + items.length) % items.length; renderPalette(input.value); }
    if (e.key === 'Enter') {
      const filtered = input.value
        ? COMMANDS_PALETTE.filter(c => c.name.toLowerCase().includes(input.value.toLowerCase()))
        : COMMANDS_PALETTE;
      if (filtered[paletteIdx]) { closePalette(); filtered[paletteIdx].action(); }
    }
    if (e.key === 'Escape') closePalette();
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closePalette();
  });
}

// =====================================================
// Run Code
// =====================================================
function runCode() {
  const tab = state.openTabs.find(t => t.name === state.activeTab);
  if (!tab) { showNotification('warning', 'No File Open', 'Open a file to run'); return; }

  toggleTerminal(true);
  appendTerminalLine(`$ node ${tab.name}`, 'cmd');

  setTimeout(() => {
    if (tab.language === 'javascript') {
      try {
        const output = [];
        const mockConsole = {
          log: (...args) => output.push(args.map(String).join(' ')),
          error: (...args) => output.push('ERROR: ' + args.map(String).join(' ')),
        };
        // Very limited safe eval
        const safeCode = tab.content
          .replace(/import\s+.*?from\s+['"][^'"]+['"]/g, '')
          .replace(/export\s+/g, '');
        // eslint-disable-next-line no-new-func
        new Function('console', safeCode)(mockConsole);
        output.forEach(l => appendTerminalLine(l, 'success'));
        if (!output.length) appendTerminalLine('(no output)', '');
      } catch (err) {
        appendTerminalLine(err.message, 'error');
      }
    } else {
      appendTerminalLine(`Running ${tab.name}…`, 'info');
      setTimeout(() => {
        appendTerminalLine('Process completed with exit code 0', 'success');
        appendTerminalLine('', '');
      }, 600);
    }
    appendTerminalLine('', '');
  }, 200);
}

// =====================================================
// New File
// =====================================================
function createNewFile() {
  const name = prompt('File name:');
  if (!name) return;
  const ext = name.split('.').pop().toLowerCase();
  const langMap = { js: 'javascript', ts: 'typescript', py: 'python', html: 'html', css: 'css', json: 'json', md: 'markdown' };
  const lang = langMap[ext] || 'javascript';

  state.files[name] = { type: 'file', content: '', language: lang };

  // Add to tree
  const tree = document.getElementById('file-tree');
  const file = document.createElement('div');
  file.className = 'tree-file';
  file.style.paddingLeft = '22px';
  file.dataset.path = name;
  const { icon, cls } = getFileIcon(name, 'file');
  file.innerHTML = `<span class="tree-icon ${cls}">${icon}</span><span class="tree-label">${name}</span>`;
  file.addEventListener('click', () => openFile(name, '', lang));
  tree.appendChild(file);

  openFile(name, '', lang);
  showNotification('success', 'New File', `Created ${name}`);
}

// =====================================================
// Keyboard Shortcuts
// =====================================================
function setupGlobalKeys() {
  document.addEventListener('keydown', (e) => {
    // Cmd+P = Command Palette
    if ((e.metaKey || e.ctrlKey) && e.key === 'p') { e.preventDefault(); openPalette(); }
    // Ctrl+` = Terminal
    if (e.ctrlKey && e.key === '`') { e.preventDefault(); toggleTerminal(!state.terminalOpen); }
    // Cmd+N = New File
    if ((e.metaKey || e.ctrlKey) && e.key === 'n') { e.preventDefault(); createNewFile(); }
    // Escape = close palette
    if (e.key === 'Escape') closePalette();
  });
}

// =====================================================
// Terminal Tabs
// =====================================================
function setupTerminalTabs() {
  document.querySelectorAll('.term-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.term-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
}

// =====================================================
// Welcome Screen Actions
// =====================================================
function setupWelcome() {
  document.getElementById('welcome-new-file').addEventListener('click', createNewFile);
  document.getElementById('welcome-open').addEventListener('click', () =>
    showNotification('info', 'Open Project', 'Drag a folder here or use the file tree'));

  document.querySelectorAll('.recent-item').forEach(item => {
    item.addEventListener('click', () => {
      const name = item.dataset.file;
      const file = state.files[name];
      if (file) openFile(name, file.content, file.language);
    });
  });

  document.getElementById('new-file-btn').addEventListener('click', createNewFile);
}

// =====================================================
// Title Bar Buttons
// =====================================================
function setupTitleBar() {
  document.getElementById('toggle-terminal-btn').addEventListener('click', () =>
    toggleTerminal(!state.terminalOpen));
  document.getElementById('run-btn').addEventListener('click', runCode);
}

// =====================================================
// Git Panel Mock
// =====================================================
function populateGitPanel() {
  const modified = ['src/main.js', 'styles/index.css'];
  const added = ['tests/app.test.js'];
  const container = document.getElementById('git-files');

  modified.forEach(f => {
    const item = document.createElement('div');
    item.className = 'git-file-item';
    item.innerHTML = `<span class="git-status-badge git-status-M">M</span><span>${f}</span>`;
    container.appendChild(item);
  });

  added.forEach(f => {
    const item = document.createElement('div');
    item.className = 'git-file-item';
    item.innerHTML = `<span class="git-status-badge git-status-A">A</span><span>${f}</span>`;
    container.appendChild(item);
  });
}

// =====================================================
// Initialize App
// =====================================================
function init() {
  // Build flat file index
  Object.assign(state.files, flattenFiles(DEFAULT_FILES['nova-project'].children));

  // Build file tree
  const treeContainer = document.getElementById('file-tree');
  // Open root folder
  const rootNode = DEFAULT_FILES['nova-project'];
  treeContainer.appendChild(buildFileTree(rootNode.children));

  // Expand src folder by default
  const srcFolder = treeContainer.querySelector('[data-name="src"]');
  if (srcFolder) {
    srcFolder.click();
  }

  // Setup all UI systems
  setupEditorKeys();
  setupTerminal();
  setupSearch();
  setupActivityBar();
  setupSidebarResize();
  setupContextMenu();
  setupCommandPalette();
  setupGlobalKeys();
  setupTerminalTabs();
  setupWelcome();
  setupTitleBar();
  populateGitPanel();

  // Open default file
  const defaultFile = state.files['main.js'];
  if (defaultFile) {
    openFile('main.js', defaultFile.content, defaultFile.language);
  }

  // Initial terminal messages
  setTimeout(() => {
    showNotification('info', 'Welcome to Nova Code!', 'Press ⌘P to open command palette');
  }, 1000);
  setTimeout(() => {
    showNotification('success', 'Extensions Loaded', '2 extensions active');
  }, 2500);
}

document.addEventListener('DOMContentLoaded', init);
