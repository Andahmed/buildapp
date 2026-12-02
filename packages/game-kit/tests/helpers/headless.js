/**
 * Headless browser shim: runs a composed game bundle in node:vm with a fake
 * DOM/canvas, manual requestAnimationFrame pump, and scripted input.
 * No external dependencies. Mirrors the approach in src/lib/games/pipeline.ts.
 */
import vm from "node:vm";

function makeClassList() {
  const set = new Set();
  return { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c) };
}

function makeElement(idOrTag, harness) {
  const listeners = {};
  const el = {
    id: idOrTag,
    style: {},
    dataset: {},
    classList: makeClassList(),
    children: [],
    textContent: "",
    innerHTML: "",
    hidden: false,
    getAttribute(name) { return this.__attrs ? this.__attrs[name] ?? null : null; },
    setAttribute(name, v) { (this.__attrs = this.__attrs || {})[name] = String(v); },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    removeEventListener(type, fn) {
      const a = listeners[type] || [];
      const i = a.indexOf(fn);
      if (i >= 0) a.splice(i, 1);
    },
    dispatch(type, event = {}) {
      event.type = type;
      event.preventDefault = event.preventDefault || (() => {});
      for (const fn of (listeners[type] || []).slice()) fn(event);
    },
    click() { this.dispatch("click"); },
    getBoundingClientRect() { return { left: 0, top: 0, width: this.__rectW || 800, height: this.__rectH || 450 }; },
    __listeners: listeners,
  };
  return el;
}

function makeCanvasContext(harness) {
  const ctx = {
    ops: [],
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, font: "", textAlign: "left",
    globalAlpha: 1, lineCap: "butt",
    opCounts: {},
  };
  // Op counts are always kept (cheap); full op args only when recordOps is
  // enabled, otherwise long playtests OOM.
  const record = (name) => (...args) => {
    ctx.opCounts[name] = (ctx.opCounts[name] || 0) + 1;
    if (ctx.recordOps) ctx.ops.push({ op: name, args });
  };
  for (const m of ["fillRect", "strokeRect", "clearRect", "beginPath", "closePath", "moveTo",
    "lineTo", "arc", "ellipse", "fill", "stroke", "fillText", "strokeText", "save", "restore",
    "translate", "rotate", "scale", "setLineDash", "drawImage", "quadraticCurveTo", "bezierCurveTo"]) {
    ctx[m] = record(m);
  }
  ctx.measureText = (s) => ({ width: String(s).length * 10 });
  ctx.createLinearGradient = () => ({ addColorStop: () => {} });
  ctx.createRadialGradient = () => ({ addColorStop: () => {} });
  return ctx;
}

export function createHarness() {
  const rafQueue = [];
  let now = 0;
  const harness = {
    errors: [],
    elements: {},
    buttonsByKey: [],
    buttonsByKey2: [],
  };

  const documentListeners = {};
  const document = {
    readyState: "complete",
    hidden: false,
    documentElement: makeElement("html", harness),
    body: makeElement("body", harness),
    getElementById(id) { return harness.elements[id] || null; },
    querySelectorAll(sel) {
      const m = sel.match(/^\[([a-z0-9-]+)\]$/i);
      if (!m) return [];
      const attr = m[1];
      if (attr === "data-key") return harness.buttonsByKey;
      if (attr === "data-key2") return harness.buttonsByKey2;
      return [];
    },
    addEventListener(type, fn) { (documentListeners[type] = documentListeners[type] || []).push(fn); },
    removeEventListener() {},
    dispatch(type, event = {}) {
      event.type = type;
      event.preventDefault = event.preventDefault || (() => {});
      for (const fn of (documentListeners[type] || []).slice()) fn(event);
    },
    createElement(tag) { return makeElement(tag, harness); },
  };

  const localStorageMap = new Map();
  const windowObj = {
    document,
    localStorage: {
      getItem: (k) => (localStorageMap.has(k) ? localStorageMap.get(k) : null),
      setItem: (k, v) => localStorageMap.set(k, String(v)),
      removeItem: (k) => localStorageMap.delete(k),
    },
    requestAnimationFrame(cb) { rafQueue.push(cb); return rafQueue.length; },
    cancelAnimationFrame() {},
    addEventListener() {},
    console: { log: () => {}, warn: () => {}, error: (...a) => harness.errors.push(a.join(" ")) },
  };
  windowObj.window = windowObj;
  windowObj.globalThis = windowObj;

  const context = vm.createContext(windowObj);

  harness.context = context;
  harness.document = document;
  harness.window = windowObj;

  harness.setupDom = function ({ canvasW = 800, canvasH = 450 } = {}) {
    const ids = ["hud-score", "hud-lives", "hud-timer", "hud-level",
      "hud-score-box", "hud-lives-box", "hud-timer-box", "hud-level-box",
      "overlay", "message", "start", "controls-p2"];
    for (const id of ids) harness.elements[id] = makeElement(id, harness);
    const canvas = makeElement("game", harness);
    canvas.__rectW = canvasW; canvas.__rectH = canvasH;
    canvas.width = canvasW; canvas.height = canvasH;
    canvas.ctx2d = makeCanvasContext(harness);
    canvas.getContext = () => canvas.ctx2d;
    harness.elements["game"] = canvas;
    harness.canvas = canvas;
    for (const k of ["left", "right", "action"]) {
      const b = makeElement("btn-" + k, harness);
      b.setAttribute("data-key", k);
      harness.buttonsByKey.push(b);
      const b2 = makeElement("btn2-" + k, harness);
      b2.setAttribute("data-key2", k);
      harness.buttonsByKey2.push(b2);
    }
  };

  /** Extract <script> bodies from the bundle HTML and run them in order. */
  harness.loadHtml = function (html) {
    const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    if (!scripts.length) throw new Error("no scripts found in bundle");
    for (const src of scripts) {
      try {
        new vm.Script(src, { filename: "bundle-script.js" }).runInContext(context);
      } catch (e) {
        harness.errors.push(String(e && e.stack || e));
        throw e;
      }
    }
  };

  /** Pump n animation frames, dtMs apart. */
  harness.pump = function (frames = 1, dtMs = 16.7) {
    for (let i = 0; i < frames; i++) {
      const q = rafQueue.splice(0, rafQueue.length);
      if (!q.length) throw new Error("no requestAnimationFrame scheduled");
      now += dtMs;
      for (const cb of q) {
        try { cb(now); } catch (e) {
          harness.errors.push(String(e && e.stack || e));
          throw e;
        }
      }
    }
  };

  harness.keyDown = (key) => document.dispatch("keydown", { key });
  harness.keyUp = (key) => document.dispatch("keyup", { key });
  harness.keyTap = function (key) {
    harness.keyDown(key);
    harness.pump(1);
    harness.keyUp(key);
    harness.pump(1);
  };
  harness.holdKey = function (key, frames = 10) {
    harness.keyDown(key);
    harness.pump(frames);
    harness.keyUp(key);
  };
  harness.tap = function (x, y) {
    harness.canvas.dispatch("pointerdown", { clientX: x, clientY: y });
    harness.pump(1);
  };
  harness.pressStart = function () {
    harness.elements["start"].click();
    harness.pump(2);
  };
  harness.kit = () => windowObj.__KIT;
  harness.now = () => now;
  return harness;
}
