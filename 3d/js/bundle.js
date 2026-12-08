"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __decorateClass = (decorators, target, key, kind) => {
    var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
    for (var i = decorators.length - 1, decorator; i >= 0; i--)
      if (decorator = decorators[i])
        result = (kind ? decorator(target, key, result) : decorator(result)) || result;
    if (kind && result) __defProp(target, key, result);
    return result;
  };

  // src/game/logic.ts
  function cloneLevel(level) {
    return {
      stacks: level.stacks.map((s) => s.slice()),
      tray: level.tray.map((c) => c.slice()),
      slots: Array(level.slotCount).fill(null),
      status: "playing"
    };
  }
  function freeTops(state) {
    return state.stacks.filter((s) => s.length > 0).map((s) => s[s.length - 1]);
  }
  function roomEmpty(state) {
    return state.stacks.every((s) => s.length === 0);
  }
  function firstEmptySlot(state) {
    return state.slots.findIndex((s) => s == null);
  }
  function removeOneTop(state, color) {
    for (const stack of state.stacks) {
      if (stack.length > 0 && stack[stack.length - 1] === color) {
        stack.pop();
        return true;
      }
    }
    return false;
  }
  function resolve(state) {
    let changed = true;
    while (changed && state.status === "playing") {
      changed = false;
      for (let i = 0; i < state.slots.length; i++) {
        const c = state.slots[i];
        if (c == null) continue;
        if (removeOneTop(state, c)) {
          state.slots[i] = null;
          changed = true;
        }
      }
    }
    if (roomEmpty(state)) {
      state.status = "won";
      for (const col of state.tray) col.length = 0;
      return;
    }
    if (isDeadlock(state)) state.status = "lost";
  }
  function isDeadlock(state) {
    if (state.slots.some((s) => s == null)) return false;
    const tops = new Set(freeTops(state));
    return state.slots.every((s) => s != null && !tops.has(s));
  }
  function clickTray(state, col) {
    if (state.status !== "playing") return false;
    if (col < 0 || col >= state.tray.length) return false;
    const column = state.tray[col];
    if (column.length === 0) return false;
    const slot = firstEmptySlot(state);
    if (slot < 0) return false;
    state.slots[slot] = column.shift();
    resolve(state);
    return true;
  }
  var LEVELS = [
    {
      name: "第1关 · 教学",
      slotCount: 5,
      stacks: [["红"], ["黄"], ["蓝"]],
      tray: [["红"], ["黄"], ["蓝"]]
    },
    {
      name: "第2关 · 别堵槽",
      slotCount: 5,
      // tops: 红/黄/蓝；绿全埋在底层 — 连点5绿会 deadlock
      stacks: [
        ["绿", "绿", "绿", "绿", "红"],
        // +1 埋底绿：与托盘 5 绿对齐，保住「五绿堵死」
        ["绿", "黄"],
        ["蓝"]
      ],
      tray: [["绿"], ["绿"], ["绿"], ["绿"], ["绿", "红"], ["黄"], ["蓝"]]
    }
  ];

  // src/game/logic_check.ts
  function assert(cond, msg) {
    if (!cond) throw new Error(msg);
  }
  function runLogicCheck() {
    const s1 = cloneLevel(LEVELS[0]);
    assert(clickTray(s1, 0), "l1 c0");
    assert(clickTray(s1, 1), "l1 c1");
    assert(clickTray(s1, 2), "l1 c2");
    assert(s1.status === "won", "l1 should win");
    const s2 = cloneLevel(LEVELS[1]);
    for (let i = 0; i < 5; i++) assert(clickTray(s2, i), "l2 green " + i);
    assert(s2.status === "lost", "l2 five greens should lose");
    assert(isDeadlock(s2), "l2 deadlock flag");
    const s3 = cloneLevel(LEVELS[1]);
    assert(clickTray(s3, 6), "blue");
    assert(clickTray(s3, 5), "yellow");
    assert(freeTops(s3).includes("红") && freeTops(s3).includes("绿"), "red+green free");
    assert(clickTray(s3, 4), "green clears stack1");
    assert(clickTray(s3, 4), "red clears stack0 top");
    assert(clickTray(s3, 0), "g0");
    assert(clickTray(s3, 1), "g1");
    assert(clickTray(s3, 2), "g2");
    assert(clickTray(s3, 3), "g3 (added buried green)");
    assert(s3.status === "won", "l2 careful play should win, got " + s3.status);
    assert(s3.tray.every((col) => col.length === 0), "win leaves no tray cards");
    for (const lv of LEVELS) {
      const cnt = (a) => a.flat().reduce((m, c) => (m[c] = (m[c] || 0) + 1, m), {});
      const r = cnt(lv.stacks), q = cnt(lv.tray);
      for (const c of /* @__PURE__ */ new Set([...Object.keys(r), ...Object.keys(q)])) {
        assert((r[c] || 0) === (q[c] || 0), `${lv.name} color ${c}: room ${r[c] || 0} vs tray ${q[c] || 0}`);
      }
    }
    const s4 = cloneLevel(LEVELS[1]);
    s4.tray[0].push("绿");
    for (const c of [6, 5, 4, 4, 3, 2, 1, 0]) clickTray(s4, c);
    assert(s4.status === "won", "l2 +extra card still win, got " + s4.status);
    assert(s4.tray.every((col) => col.length === 0), "win should clear leftover tray");
    console.log("logic_check OK");
  }

  // src/Main.ts
  var { regClass } = Laya;
  var COLOR_RGB = {
    红: [0.906, 0.298, 0.235],
    黄: [0.945, 0.769, 0.059],
    蓝: [0.204, 0.596, 0.859],
    绿: [0.18, 0.8, 0.443],
    紫: [0.608, 0.349, 0.714],
    橙: [0.902, 0.494, 0.133]
  };
  var FURN_NAME = {
    红: "沙发",
    黄: "纸箱",
    蓝: "台灯",
    绿: "书堆",
    紫: "盆栽",
    橙: "筐"
  };
  var CELL = 1;
  var GAP = 0.12;
  var FURN_TOP = { 红: 0.72, 黄: 0.67, 蓝: 0.84, 绿: 0.59, 紫: 0.7, 橙: 0.46 };
  var STACK_GAP = 0.01;
  function stackBaseY(stack, bi) {
    var _a;
    let y = 0;
    for (let j = 0; j < bi; j++) y += ((_a = FURN_TOP[stack[j]]) != null ? _a : 0.6) + STACK_GAP;
    return y;
  }
  var Main = class extends Laya.Script {
    onStart() {
      startGreybox();
    }
  };
  Main = __decorateClass([
    regClass("e60XQm7tTY2BwFAdxb8D1g")
  ], Main);
  function startGreybox() {
    try {
      runLogicCheck();
    } catch (e) {
      console.error(e);
    }
    const W = () => Laya.stage.width;
    const H = () => Laya.stage.height;
    let levelIndex = 0;
    let state = cloneLevel(LEVELS[levelIndex]);
    let flashMsg = "";
    let flashUntil = 0;
    let animating = false;
    let stackMeshes = [];
    let bayMeshes = [null, null, null, null, null];
    let cleaned = [];
    let flashCells = [];
    const scene = new Laya.Scene3D();
    scene.name = "Room3D";
    Laya.stage.addChild(scene);
    const camera = new Laya.Camera(0, 0.1, 100);
    camera.orthographic = true;
    camera.orthographicVerticalSize = 11;
    camera.clearFlag = Laya.CameraClearFlags.SolidColor;
    camera.clearColor = new Laya.Color(0.173, 0.243, 0.314, 1);
    scene.addChild(camera);
    camera.transform.position = new Laya.Vector3(7.2, 10.2, 7.8);
    camera.transform.lookAt(new Laya.Vector3(0, 1, 1.2), new Laya.Vector3(0, 1, 0));
    scene.ambientMode = Laya.AmbientMode.SolidColor;
    scene.ambientColor = new Laya.Color(0.62, 0.59, 0.57);
    const lightNode = new Laya.Sprite3D("dirLight");
    const light = lightNode.addComponent(Laya.DirectionLightCom);
    light.color = new Laya.Color(1, 0.98, 0.94);
    light.intensity = 1;
    lightNode.transform.localRotationEuler = new Laya.Vector3(-50, 30, 0);
    scene.addChild(lightNode);
    const fillNode = new Laya.Sprite3D("fillLight");
    const fill = fillNode.addComponent(Laya.DirectionLightCom);
    fill.color = new Laya.Color(0.8, 0.85, 1);
    fill.intensity = 0.45;
    fillNode.transform.localRotationEuler = new Laya.Vector3(-30, -140, 0);
    scene.addChild(fillNode);
    const roomRoot = new Laya.Sprite3D("room");
    scene.addChild(roomRoot);
    const truckRoot = new Laya.Sprite3D("truck");
    scene.addChild(truckRoot);
    const flyRoot = new Laya.Sprite3D("fly");
    scene.addChild(flyRoot);
    const ui = new Laya.Sprite();
    ui.name = "UI";
    Laya.stage.addChild(ui);
    const title = makeText("软软整理", 40, "#ffffff");
    const subtitle = makeText("", 22, "#dddddd");
    const hint = makeText("点托盘家具 → 进货车隔间；能搬走就自动清槽", 18, "#bbbbbb");
    const status = makeText("", 24, "#ffffff");
    const banner = makeText("", 48, "#ffffff");
    banner.bold = true;
    banner.leading = 12;
    ui.addChild(title);
    ui.addChild(subtitle);
    ui.addChild(hint);
    ui.addChild(status);
    ui.addChild(banner);
    const trayLayer = new Laya.Sprite();
    const overlay = new Laya.Sprite();
    ui.addChild(trayLayer);
    ui.addChild(overlay);
    const btnRestart = makeButton("重来", () => {
      if (animating) return;
      Laya.Tween.killAll(flyRoot, false);
      clearChildren(flyRoot);
      state = cloneLevel(LEVELS[levelIndex]);
      flashMsg = "";
      cleaned = [];
      flashCells = [];
      rebuildRoom(true);
      rebuildTruck();
      renderUI();
    });
    const btnNext = makeButton("下一关", () => {
      if (animating) return;
      if (levelIndex < LEVELS.length - 1) {
        levelIndex++;
        state = cloneLevel(LEVELS[levelIndex]);
        flashMsg = "";
        cleaned = [];
        flashCells = [];
        rebuildRoom(true);
        rebuildTruck();
        renderUI();
      }
    });
    ui.addChild(btnRestart);
    ui.addChild(btnNext);
    function makeText(t, size, color) {
      const tx = new Laya.Text();
      tx.text = t;
      tx.fontSize = size;
      tx.color = color;
      tx.bold = size >= 30;
      tx.align = "center";
      tx.width = 700;
      return tx;
    }
    function makeButton(label, onClick) {
      const sp = new Laya.Sprite();
      sp.mouseEnabled = true;
      const g = sp.graphics;
      const redraw = (pressed) => {
        g.clear();
        g.drawRect(0, 0, 200, 84, pressed ? "#555555" : "#2c3e50", "#ecf0f1", 3);
      };
      redraw(false);
      const tx = makeText(label, 26, "#ffffff");
      tx.width = 200;
      tx.height = 84;
      tx.valign = "middle";
      sp.addChild(tx);
      sp.size(200, 84);
      sp.on(Laya.Event.MOUSE_DOWN, sp, () => redraw(true));
      sp.on(Laya.Event.MOUSE_UP, sp, () => redraw(false));
      sp.on(Laya.Event.CLICK, sp, onClick);
      return sp;
    }
    function rgbToHex(rgb) {
      const c = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
      return `#${c(rgb[0])}${c(rgb[1])}${c(rgb[2])}`;
    }
    function makeBlock2D(color, w, h, label, dim) {
      const sp = new Laya.Sprite();
      const hex = rgbToHex(COLOR_RGB[color] || [0.6, 0.6, 0.6]);
      sp.graphics.drawRect(0, 0, w, h, hex, dim ? "#666666" : "#111111", dim ? 1 : 3);
      const tx = new Laya.Text();
      tx.text = label || FURN_NAME[color] || color;
      tx.fontSize = Math.min(26, Math.floor(h * 0.38));
      tx.color = "#111111";
      tx.bold = true;
      tx.width = w;
      tx.height = h;
      tx.align = "center";
      tx.valign = "middle";
      sp.addChild(tx);
      sp.size(w, h);
      return sp;
    }
    function clearChildren(node) {
      while (node.numChildren > 0) {
        const c = node.getChildAt(0);
        c.removeSelf();
        c.destroy();
      }
    }
    function tint(color, k) {
      const rgb = COLOR_RGB[color] || [0.6, 0.6, 0.6];
      return new Laya.Color(Math.min(1, rgb[0] * k), Math.min(1, rgb[1] * k), Math.min(1, rgb[2] * k), 1);
    }
    const SHINE = { 红: 0.05, 黄: 0.12, 绿: 0.3, 蓝: 0.6 };
    function lit(r, g, b, shininess, spec = 0.25) {
      const m = new Laya.BlinnPhongMaterial();
      m.albedoColor = new Laya.Color(r, g, b, 1);
      m.shininess = shininess;
      m.specularColor = new Laya.Color(spec, spec, spec, 1);
      return m;
    }
    function mat(color, k) {
      var _a;
      const c = tint(color, k);
      const sh = (_a = SHINE[color]) != null ? _a : 0.2;
      return lit(c.r, c.g, c.b, sh, sh > 0.4 ? 0.5 : 0.2);
    }
    function matRGB(r, g, b) {
      return lit(r, g, b, 0.15);
    }
    function glowMat(r, g, b) {
      const m = new Laya.UnlitMaterial();
      m.albedoColor = new Laya.Color(r, g, b, 1);
      return m;
    }
    function boxPart(parent, sx, sy, sz, x, y, z, material) {
      const m = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(sx, sy, sz));
      m.meshRenderer.sharedMaterial = material;
      m.transform.localPosition = new Laya.Vector3(x, y, z);
      parent.addChild(m);
      return m;
    }
    function cylPart(parent, radius, height, x, y, z, material, slices = 12) {
      const m = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createCylinder(radius, height, slices));
      m.meshRenderer.sharedMaterial = material;
      m.transform.localPosition = new Laya.Vector3(x, y, z);
      parent.addChild(m);
      return m;
    }
    function makeFurniture(color, dim, freeTop) {
      const root = new Laya.Sprite3D("furn_" + color);
      const k = dim ? 0.32 : freeTop ? 1.1 : 0.78;
      const main = mat(color, k);
      const dark = mat(color, k * 0.7);
      const light2 = mat(color, Math.min(1.2, k * 1.15));
      switch (color) {
        case "红": {
          boxPart(root, 0.92, 0.32, 0.55, 0, 0.16, 0.05, main);
          boxPart(root, 0.92, 0.48, 0.16, 0, 0.48, -0.22, dark);
          boxPart(root, 0.12, 0.28, 0.5, -0.4, 0.3, 0.05, light2);
          boxPart(root, 0.12, 0.28, 0.5, 0.4, 0.3, 0.05, light2);
          break;
        }
        case "黄": {
          boxPart(root, 0.72, 0.62, 0.72, 0, 0.31, 0, main);
          boxPart(root, 0.76, 0.06, 0.76, 0, 0.64, 0, dark);
          boxPart(root, 0.08, 0.5, 0.08, 0, 0.35, 0.36, light2);
          break;
        }
        case "蓝": {
          cylPart(root, 0.22, 0.08, 0, 0.04, 0, dark, 10);
          cylPart(root, 0.04, 0.45, 0, 0.3, 0, light2, 8);
          const shade = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createCone(0.28, 0.32, 10));
          shade.meshRenderer.sharedMaterial = main;
          shade.transform.localPosition = new Laya.Vector3(0, 0.68, 0);
          shade.transform.localRotationEuler = new Laya.Vector3(180, 0, 0);
          root.addChild(shade);
          break;
        }
        case "绿": {
          boxPart(root, 0.7, 0.14, 0.5, 0.02, 0.07, 0, main);
          boxPart(root, 0.66, 0.14, 0.48, -0.04, 0.22, 0.02, dark);
          boxPart(root, 0.72, 0.14, 0.52, 0.03, 0.37, -0.02, light2);
          boxPart(root, 0.68, 0.14, 0.5, -0.02, 0.52, 0.01, main);
          break;
        }
        case "紫": {
          cylPart(root, 0.2, 0.22, 0, 0.11, 0, dark, 10);
          const leaf = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createSphere(0.28, 8, 8));
          leaf.meshRenderer.sharedMaterial = main;
          leaf.transform.localPosition = new Laya.Vector3(0, 0.42, 0);
          root.addChild(leaf);
          break;
        }
        default: {
          cylPart(root, 0.32, 0.4, 0, 0.22, 0, main, 12);
          cylPart(root, 0.26, 0.08, 0, 0.42, 0, dark, 10);
          break;
        }
      }
      if (freeTop) {
        root.transform.localScale = new Laya.Vector3(1.06, 1.06, 1.06);
        const ring = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(CELL * 0.95, 0.05, CELL * 0.95));
        ring.meshRenderer.sharedMaterial = matRGB(1, 1, 1);
        ring.transform.localPosition = new Laya.Vector3(0, -0.01, 0);
        root.addChild(ring);
      }
      return root;
    }
    const STACK_POS = [
      [[-1.5, -1], [0.1, 0.1], [1.6, 1.15]],
      [[-1.5, -1.05], [1.15, -0.55], [0.35, 1.15]]
    ];
    function stackWorldPos(si, n) {
      var _a;
      const p = (_a = STACK_POS[levelIndex]) == null ? void 0 : _a[si];
      if (p) return { x: p[0], z: p[1] };
      const span = n * (CELL + GAP) - GAP;
      return { x: -span / 2 + si * (CELL + GAP) + CELL / 2, z: 0 };
    }
    function bayWorldPos(slotIdx) {
      const bayW = 0.7;
      const start = -2 * bayW;
      return new Laya.Vector3(start + slotIdx * bayW, 0.55, 3.55);
    }
    function buildTruckBody() {
      clearChildren(truckRoot);
      bayMeshes = [null, null, null, null, null];
      const body = matRGB(0.55, 0.68, 0.58);
      const dark = matRGB(0.22, 0.25, 0.24);
      const cabin = matRGB(0.62, 0.72, 0.6);
      boxPart(truckRoot, 3.8, 0.18, 1.6, 0, 0.2, 3.5, body);
      boxPart(truckRoot, 3.8, 1, 0.12, 0, 0.7, 2.75, body);
      boxPart(truckRoot, 0.12, 1, 1.5, -1.9, 0.7, 3.5, body);
      boxPart(truckRoot, 0.12, 1, 1.5, 1.9, 0.7, 3.5, body);
      boxPart(truckRoot, 3.8, 0.08, 0.08, 0, 1.22, 2.85, dark);
      boxPart(truckRoot, 1.4, 0.9, 0.9, 0, 0.75, 2.1, cabin);
      for (let i = 0; i < 4; i++) {
        const x = -1.4 + i * 0.7;
        boxPart(truckRoot, 0.06, 0.85, 1.35, x, 0.65, 3.55, dark);
      }
      for (let i = 0; i < 5; i++) {
        const p = bayWorldPos(i);
        boxPart(truckRoot, 0.58, 0.04, 1.2, p.x, 0.32, p.z, dark);
      }
    }
    function rebuildTruck() {
      for (let i = 0; i < 5; i++) {
        if (bayMeshes[i]) {
          bayMeshes[i].removeSelf();
          bayMeshes[i].destroy();
          bayMeshes[i] = null;
        }
        const c = state.slots[i];
        if (!c) continue;
        const item = makeFurniture(c, false, false);
        item.transform.localScale = new Laya.Vector3(0.55, 0.55, 0.55);
        const p = bayWorldPos(i);
        item.transform.localPosition = new Laya.Vector3(p.x, 0.55, p.z);
        truckRoot.addChild(item);
        bayMeshes[i] = item;
      }
    }
    function addDecor(floorW, floorD, doorX, frameMat) {
      const left = -floorW / 2;
      const back = -floorD / 2;
      const pot = matRGB(0.78, 0.5, 0.36);
      const leaf = matRGB(0.36, 0.62, 0.38);
      const leafLight = matRGB(0.48, 0.72, 0.44);
      const plant = (x, z, s) => {
        cylPart(roomRoot, 0.2 * s, 0.3 * s, x, 0.15 * s, z, pot, 10);
        const a = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createSphere(0.3 * s, 8, 8));
        a.meshRenderer.sharedMaterial = leaf;
        a.transform.localPosition = new Laya.Vector3(x, 0.52 * s, z);
        roomRoot.addChild(a);
        const b = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createSphere(0.18 * s, 8, 8));
        b.meshRenderer.sharedMaterial = leafLight;
        b.transform.localPosition = new Laya.Vector3(x + 0.16 * s, 0.72 * s, z - 0.05);
        roomRoot.addChild(b);
      };
      plant(left + 0.45, back + 1.7, 1);
      plant(floorW / 2 - 0.4, back + 1.6, 0.8);
      const pic = (x, w, h, inner) => {
        boxPart(roomRoot, w + 0.08, h + 0.08, 0.04, x, 1.35, back + 0.07, frameMat);
        boxPart(roomRoot, w, h, 0.02, x, 1.35, back + 0.1, inner);
      };
      pic(left + 1.1, 0.5, 0.38, matRGB(0.62, 0.78, 0.72));
      pic(left + 1.8, 0.34, 0.46, matRGB(0.95, 0.82, 0.55));
      const cb = matRGB(0.8, 0.62, 0.38);
      const cbDark = matRGB(0.66, 0.5, 0.3);
      const cx = Math.max(doorX + 1, floorW / 2 - 0.55);
      boxPart(roomRoot, 0.6, 0.45, 0.55, cx, 0.225, back + 0.45, cb);
      boxPart(roomRoot, 0.5, 0.38, 0.48, cx + 0.04, 0.64, back + 0.42, cbDark);
      boxPart(roomRoot, 0.5, 0.4, 0.5, cx - 0.05, 0.2, back + 1.05, cb);
    }
    function rebuildRoom(_hard) {
      clearChildren(roomRoot);
      stackMeshes = [];
      const stacks = state.stacks;
      const n = Math.max(stacks.length, 1);
      const floorW = Math.max(4.2, n * (CELL + GAP) + 1.8);
      const floorD = 4;
      const allClear = roomEmpty(state);
      const boost = allClear ? 1.18 : 1;
      const plankA = matRGB(0.55 * boost, 0.42 * boost, 0.28 * boost);
      const plankB = matRGB(0.48 * boost, 0.36 * boost, 0.24 * boost);
      const stripes = 8;
      for (let i = 0; i < stripes; i++) {
        const z = -floorD / 2 + (i + 0.5) * (floorD / stripes);
        boxPart(roomRoot, floorW, 0.06, floorD / stripes - 0.02, 0, -0.03, z, i % 2 ? plankA : plankB);
      }
      stacks.forEach((stack, si) => {
        var _a;
        if (stack.length === 0 && !cleaned[si] && ((_a = LEVELS[levelIndex].stacks[si]) == null ? void 0 : _a.length)) {
          cleaned[si] = true;
          flashCells.push(si);
        }
        if (!cleaned[si]) return;
        const { x, z } = stackWorldPos(si, n);
        const flashing = flashCells.includes(si);
        if (flashing) {
          boxPart(roomRoot, CELL * 1.55, 0.012, CELL * 1.55, x, 4e-3, z, glowMat(1, 0.93, 0.72));
          boxPart(roomRoot, CELL * 1.2, 0.02, CELL * 1.2, x, 0.012, z, glowMat(1, 0.98, 0.86));
          boxPart(roomRoot, CELL * 0.9, 0.03, CELL * 0.9, x, 0.022, z, glowMat(1, 1, 0.97));
        } else {
          boxPart(roomRoot, CELL * 1.12, 0.012, CELL * 1.12, x, 4e-3, z, glowMat(0.95, 0.84, 0.62));
          boxPart(roomRoot, CELL * 0.96, 0.024, CELL * 0.96, x, 0.012, z, glowMat(0.99, 0.93, 0.76));
        }
      });
      const wallMat = matRGB(Math.min(1, 0.9 * boost), Math.min(1, 0.72 * boost), Math.min(1, 0.62 * boost));
      const wallDark = matRGB(Math.min(1, 0.75 * boost), Math.min(1, 0.58 * boost), Math.min(1, 0.5 * boost));
      const doorW = 1.1;
      const backLeftW = floorW * 0.55;
      boxPart(roomRoot, backLeftW, 2, 0.1, -floorW / 2 + backLeftW / 2, 1, -floorD / 2, wallMat);
      const rightW = floorW - backLeftW - doorW;
      if (rightW > 0.2) {
        boxPart(
          roomRoot,
          rightW,
          2,
          0.1,
          floorW / 2 - rightW / 2,
          1,
          -floorD / 2,
          wallMat
        );
      }
      const doorX = -floorW / 2 + backLeftW + doorW / 2;
      boxPart(roomRoot, 0.1, 2, 0.12, doorX - doorW / 2, 1, -floorD / 2, wallDark);
      boxPart(roomRoot, 0.1, 2, 0.12, doorX + doorW / 2, 1, -floorD / 2, wallDark);
      boxPart(roomRoot, doorW, 0.12, 0.12, doorX, 2, -floorD / 2, wallDark);
      boxPart(roomRoot, 0.7, 0.03, 0.7, doorX, 0.01, -floorD / 2 + 0.7, matRGB(0.95, 0.95, 0.85));
      boxPart(roomRoot, 0.1, 2, floorD, -floorW / 2, 1, 0, wallMat);
      addDecor(floorW, floorD, doorX, wallDark);
      stacks.forEach((stack, si) => {
        const col = [];
        const { x, z } = stackWorldPos(si, n);
        stack.forEach((c, bi) => {
          const isTop = bi === stack.length - 1;
          const furn = makeFurniture(c, !isTop, isTop);
          const y = stackBaseY(stack, bi);
          furn.transform.localPosition = new Laya.Vector3(x, y, z);
          roomRoot.addChild(furn);
          col.push(furn);
        });
        stackMeshes.push(col);
      });
      const maxH = Math.max(...stacks.map((s) => s.length), 1);
      camera.orthographicVerticalSize = Math.max(10.5, 8.5 + n * 0.35 + maxH * 0.35);
    }
    function pulseTop(mesh) {
      const t = mesh.transform;
      const sx = t.localScaleX || 1;
      Laya.Tween.create(t).to("localScaleX", sx * 1.12).to("localScaleY", sx * 1.12).to("localScaleZ", sx * 1.12).duration(120).then(() => {
        Laya.Tween.create(t).to("localScaleX", sx).to("localScaleY", sx).to("localScaleZ", sx).duration(160);
      });
    }
    function animateRemovals(beforeStacks, beforeMeshes, bayIdx, done) {
      const rem = [];
      for (let si = 0; si < beforeStacks.length; si++) {
        const b = beforeStacks[si];
        const a = state.stacks[si] || [];
        for (let bi = a.length; bi < b.length; bi++) {
          const mesh = beforeMeshes[si] && beforeMeshes[si][bi];
          if (mesh) rem.push({ mesh, si, bi });
        }
      }
      if (rem.length === 0) {
        done();
        return;
      }
      rem.sort((u, v) => v.bi - u.bi);
      let left = rem.length;
      const target = bayWorldPos(bayIdx);
      rem.forEach((r, idx) => {
        const mesh = r.mesh;
        const p = mesh.transform.position.clone();
        mesh.removeSelf();
        flyRoot.addChild(mesh);
        mesh.transform.position = p;
        Laya.timer.once(idx * 50, null, () => {
          const tr = mesh.transform;
          const x0 = tr.localPositionX;
          const y0 = tr.localPositionY;
          const z0 = tr.localPositionZ;
          const midX = (x0 + target.x) * 0.5;
          const midZ = (z0 + target.z) * 0.5;
          const peakY = Math.max(y0, target.y) + 1.4;
          Laya.Tween.create(tr).to("localPositionY", y0 + 0.55).duration(120).then(() => {
            Laya.Tween.create(tr).to("localPositionX", midX).to("localPositionY", peakY).to("localPositionZ", midZ).duration(200).then(() => {
              Laya.Tween.create(tr).to("localPositionX", target.x).to("localPositionY", target.y).to("localPositionZ", target.z).to("localScaleX", 0.2).to("localScaleY", 0.2).to("localScaleZ", 0.2).duration(230).then(() => {
                mesh.removeSelf();
                mesh.destroy();
                left--;
                if (left <= 0) done();
              });
            });
          });
        });
      });
    }
    function onTrayClick(col) {
      if (animating || state.status !== "playing") return;
      const bayIdx = state.slots.findIndex((s) => s == null);
      const beforeSlots = state.slots.join(",");
      const beforeStacks = state.stacks.map((s) => s.slice());
      const beforeMeshes = stackMeshes;
      const ok = clickTray(state, col);
      if (!ok) {
        flash("槽位满了或这列空了", 800);
        renderUI();
        return;
      }
      const stacksChanged = beforeStacks.some((s, i) => s.length !== (state.stacks[i] || []).length);
      if (!stacksChanged) {
        if (state.slots.join(",") !== beforeSlots) flash("进槽了", 400);
        rebuildTruck();
        renderUI();
        return;
      }
      animating = true;
      renderUI();
      animateRemovals(beforeStacks, beforeMeshes, bayIdx < 0 ? 2 : bayIdx, () => {
        rebuildRoom(true);
        rebuildTruck();
        state.stacks.forEach((stack, si) => {
          if (stack.length === 0) return;
          const wasLen = beforeStacks[si] ? beforeStacks[si].length : 0;
          if (stack.length < wasLen) {
            const mesh = stackMeshes[si][stack.length - 1];
            if (mesh) pulseTop(mesh);
          }
        });
        if (flashCells.length) {
          const fading = flashCells;
          flashCells = [];
          Laya.timer.once(1300, null, () => {
            if (flashCells.length === 0 && fading.length) rebuildRoom(true);
          });
        }
        animating = false;
        renderUI();
      });
    }
    function flash(msg, ms) {
      flashMsg = msg;
      flashUntil = Date.now() + ms;
    }
    const VIEW_TOP = 150;
    const VIEW_BOTTOM_RATIO = 0.62;
    function layoutScene3D() {
      const w = W();
      const h = H();
      const top = VIEW_TOP;
      const bottom = Math.floor(h * VIEW_BOTTOM_RATIO);
      scene.x = 0;
      scene.y = top;
      scene.width = w;
      scene.height = Math.max(220, bottom - top);
      camera.normalizedViewport = new Laya.Viewport(0, top / h, 1, Math.max(220, bottom - top) / h);
    }
    function renderUI() {
      const w = W();
      const h = H();
      layoutScene3D();
      title.width = w;
      title.x = 0;
      title.y = 18;
      subtitle.text = LEVELS[levelIndex].name + "（3D 灰盒）";
      subtitle.width = w;
      subtitle.y = 64;
      hint.width = w - 40;
      hint.x = 20;
      hint.y = 100;
      hint.wordWrap = true;
      trayLayer.removeChildren();
      overlay.removeChildren();
      const trayY = Math.floor(h * 0.66);
      status.text = "货车 " + state.slots.filter((s) => s != null).length + "/5" + (flashMsg && Date.now() < flashUntil ? " · " + flashMsg : "");
      status.visible = state.status === "playing";
      status.width = w;
      status.y = trayY - 36;
      const trayLabel = makeText("托盘（只点每列最前）", 20, "#aaaaaa");
      trayLabel.width = w;
      trayLabel.y = trayY - 8;
      trayLayer.addChild(trayLabel);
      const cols = state.tray.length;
      const cardW = Math.min(100, (w - 30) / cols - 12);
      const cardH = 88;
      const trayStart = (w - (cardW + 12) * cols + 12) / 2;
      state.tray.forEach((col, ci) => {
        const x = trayStart + ci * (cardW + 12);
        for (let ri = col.length - 1; ri >= 0; ri--) {
          const c = col[ri];
          const y = trayY + 18 + ri * 20;
          const isFront = ri === 0;
          const blk = makeBlock2D(c, cardW, cardH, isFront ? FURN_NAME[c] || c : "", !isFront);
          blk.x = x;
          blk.y = y;
          blk.alpha = isFront ? 1 : 0.55;
          if (isFront && state.status === "playing" && !animating) {
            blk.mouseEnabled = true;
            blk.on(Laya.Event.CLICK, null, () => onTrayClick(ci));
            blk.graphics.drawRect(-6, -6, cardW + 12, cardH + 12, null, "#111111", 3);
            blk.graphics.drawRect(-3, -3, cardW + 6, cardH + 6, null, "#ffffff", 5);
          }
          trayLayer.addChild(blk);
        }
        if (col.length === 0) {
          const empty = new Laya.Sprite();
          empty.graphics.drawRect(0, 0, cardW, cardH, "#222222", "#444444", 1);
          empty.x = x;
          empty.y = trayY + 18;
          trayLayer.addChild(empty);
        }
      });
      btnRestart.x = w / 2 - 215;
      btnRestart.y = h - 110;
      btnNext.x = w / 2 + 15;
      btnNext.y = h - 110;
      btnNext.visible = levelIndex < LEVELS.length - 1 && state.status === "won";
      banner.visible = state.status !== "playing";
      if (state.status === "won") {
        banner.text = levelIndex < LEVELS.length - 1 ? "过关！\n房间搬空了，点「下一关」" : "全部过关！\n房间都搬空了";
      } else if (state.status === "lost") {
        banner.text = "失败 ✗\n货车 5 个槽都堵死了\n点「重来」再试";
      }
      banner.width = w;
      banner.y = Math.floor(h * 0.28);
      banner.color = state.status === "lost" ? "#ff6b6b" : "#2ecc71";
      banner.stroke = 6;
      banner.strokeColor = "#111111";
      if (state.status !== "playing") {
        const mask = new Laya.Sprite();
        mask.graphics.drawRect(0, trayY - 10, w, 220, "rgba(0,0,0,0.35)");
        overlay.addChild(mask);
      }
    }
    Laya.stage.on(Laya.Event.RESIZE, null, () => {
      layoutScene3D();
      renderUI();
    });
    buildTruckBody();
    rebuildRoom(true);
    rebuildTruck();
    renderUI();
  }
  window.$_main_ = () => {
    startGreybox();
    return Promise.resolve();
  };
})();
