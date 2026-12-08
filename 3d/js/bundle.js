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
    },
    {
      name: "第3关 · 留一个空位",
      slotCount: 5,
      // 顶层 红/黄/蓝；列1 前→后：绿×4、红（沙发压在 4 本书下面）
      stacks: [["绿", "绿", "绿", "绿", "红"], ["黄"], ["蓝"]],
      tray: [["绿", "绿", "绿", "绿", "红"], ["黄"], ["蓝"]]
    },
    {
      name: "第4关 · 看看后面压着啥",
      slotCount: 5,
      // 绿埋在三堆底层；托盘三列前排全绿，后排红/黄/蓝是正解
      stacks: [["绿", "红"], ["绿", "黄"], ["绿", "蓝"]],
      tray: [["绿", "红"], ["绿", "黄"], ["绿", "蓝"]]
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
    assert(LEVELS.length === 4, "LEVELS should have 4 levels, got " + LEVELS.length);
    const s5 = cloneLevel(LEVELS[2]);
    for (const c of [0, 0, 0, 0]) assert(clickTray(s5, c), "l3 green");
    assert(s5.slots.filter((s) => s != null).length === 4, "l3 truck should be 4/5 after 4 greens");
    for (const c of [0, 1, 2]) assert(clickTray(s5, c), "l3 red/yellow/blue");
    assert(s5.status === "won", "l3 should win, got " + s5.status);
    const s6 = cloneLevel(LEVELS[3]);
    for (const c of [0, 0, 1, 1, 2, 2]) assert(clickTray(s6, c), "l4 click " + c);
    assert(s6.status === "won", "l4 should win, got " + s6.status);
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
  var COPY = {
    BTN_RETRY: "重来",
    BTN_NEXT: "下一关",
    STATUS_TRUCK: (n) => `货车 ${n}/5`,
    WIN_L1: "过关！\n清爽多了 ♪",
    WIN_L2: "过关！\n记得留空位再装车",
    WIN_LAST: "全部过关！\n前面拿不到？点开看看，\n后面压着的才是答案～",
    LOSE: "车装满了\n暂时搬不走的占满了位\n点「重来」再试",
    L1_BUBBLE_0: "先点下面和房间里同款的家具～",
    L1_BUBBLE_1: "对啦！露在上面的才能搬走。",
    L2_BUBBLE_0: "书有点多——先别一口气塞满车。",
    L2_BUBBLE_WARN: "车上还要留空位哦。",
    L2_HINT_AFTER_LOSE: "先搬现在拿得到的，再拿书。",
    LEVEL_TITLE_L1: "整理客厅",
    LEVEL_TITLE_L2: "别塞满",
    // —— L3/L4（策划 扩关L3L4 §2）——
    LEVEL_TITLE_L3: "留一个空位",
    LEVEL_TITLE_L4: "看看后面压着啥",
    WIN_L3: "过关！\n书再多也别慌，给小车留一格空位，\n等沙发出来救急～",
    WIN_L4: "过关！\n前面拿不到？点开看看，\n后面压着的才是答案～",
    LOSE_L3: "小车装满啦，\n下次记得留一格空位哦～",
    LOSE_L4: "前排暂时搬不走也没关系，\n后面还藏着能搬的～"
  };
  var LEVEL_TITLE = [COPY.LEVEL_TITLE_L1, COPY.LEVEL_TITLE_L2, COPY.LEVEL_TITLE_L3, COPY.LEVEL_TITLE_L4];
  var WIN_COPY = [COPY.WIN_L1, COPY.WIN_L2, COPY.WIN_L3, COPY.WIN_L4];
  var LOSE_COPY = [COPY.LOSE, COPY.LOSE, COPY.LOSE_L3, COPY.LOSE_L4];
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
  var FURN_TOP = { 红: 0.86, 黄: 0.7, 蓝: 0.9, 绿: 0.62, 紫: 0.72, 橙: 0.48 };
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
    const SLOW = Math.max(1, Number(new URLSearchParams(location.search).get("slow")) || 1);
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
    let visualCargo = [null, null, null, null, null];
    let cleaned = [];
    let flashCells = [];
    const scene = new Laya.Scene3D();
    scene.name = "Room3D";
    Laya.stage.addChild(scene);
    const camera = new Laya.Camera(0, 0.1, 100);
    camera.orthographic = true;
    camera.orthographicVerticalSize = 9.2;
    camera.clearFlag = Laya.CameraClearFlags.SolidColor;
    camera.clearColor = new Laya.Color(0.22, 0.28, 0.36, 1);
    scene.addChild(camera);
    camera.transform.position = new Laya.Vector3(-0.76, 9.4, 9.88);
    camera.transform.lookAt(new Laya.Vector3(0.38, 0.9, 0.6), new Laya.Vector3(0, 1, 0));
    scene.ambientMode = Laya.AmbientMode.SolidColor;
    scene.ambientColor = new Laya.Color(0.48, 0.457, 0.441);
    const lightNode = new Laya.Sprite3D("dirLight");
    const light = lightNode.addComponent(Laya.DirectionLightCom);
    light.color = new Laya.Color(1, 0.96, 0.88);
    light.intensity = 1.15;
    lightNode.transform.localRotationEuler = new Laya.Vector3(-50, 30, 0);
    scene.addChild(lightNode);
    const fillNode = new Laya.Sprite3D("fillLight");
    const fill = fillNode.addComponent(Laya.DirectionLightCom);
    fill.color = new Laya.Color(0.75, 0.82, 1);
    fill.intensity = 0.55;
    fillNode.transform.localRotationEuler = new Laya.Vector3(-30, -140, 0);
    scene.addChild(fillNode);
    const roomRoot = new Laya.Sprite3D("room");
    const ROOM_SHIFT = new Laya.Vector3(0.476, 0, 0.058);
    roomRoot.transform.localPosition = ROOM_SHIFT;
    scene.addChild(roomRoot);
    const truckRoot = new Laya.Sprite3D("truck");
    scene.addChild(truckRoot);
    const flyRoot = new Laya.Sprite3D("fly");
    scene.addChild(flyRoot);
    const crewRoot = new Laya.Sprite3D("crew");
    scene.addChild(crewRoot);
    let doorPos = { x: 0.4, z: 2.05 };
    const CREW_N = 4;
    const crewBusyFlags = [false, false, false, false];
    let animGen = 0;
    const heldMeshes = /* @__PURE__ */ new Set();
    const crewBusyAny = () => crewBusyFlags.some(Boolean);
    let crewLogged = -1;
    const logCrew = () => {
      const n = crewBusyFlags.filter(Boolean).length;
      if (n !== crewLogged) {
        crewLogged = n;
        console.log(`RR_CREW ${n}/4`);
      }
    };
    const idleMover = () => crewBusyFlags.indexOf(false);
    const stackPickupQ = [];
    const stackPickupWait = [];
    const ui = new Laya.Sprite();
    ui.name = "UI";
    Laya.stage.addChild(ui);
    const title = makeText("软软整理", 36, "#ffffff");
    const subtitle = makeText("", 20, "#e8e0d5");
    const status = makeText("", 22, "#ffffff");
    const banner = makeText("", 46, "#ffffff");
    banner.bold = true;
    banner.leading = 12;
    const hud = new Laya.Sprite();
    ui.addChild(hud);
    ui.addChild(title);
    ui.addChild(subtitle);
    ui.addChild(status);
    ui.addChild(banner);
    const trayLayer = new Laya.Sprite();
    const overlay = new Laya.Sprite();
    overlay.mouseEnabled = false;
    ui.addChild(trayLayer);
    ui.addChild(overlay);
    function abortAnims() {
      animating = false;
      animGen++;
      crewBusyFlags.fill(false);
      logCrew();
      for (const q of [...stackPickupQ, ...stackPickupWait]) if (q) q.length = 0;
      visualCargo = [null, null, null, null, null];
      for (const m of heldMeshes) {
        if (!m.destroyed) {
          m.removeSelf();
          m.destroy();
        }
      }
      heldMeshes.clear();
      try {
        Laya.Tween.killAll(flyRoot, false);
      } catch (_) {
      }
      try {
        for (let i = 0; i < flyRoot.numChildren; i++) {
          const ch = flyRoot.getChildAt(i);
          Laya.Tween.killAll(ch, false);
          Laya.Tween.killAll(ch.transform, false);
        }
      } catch (_) {
      }
      try {
        for (let i = 0; i < crewRoot.numChildren; i++) {
          const ch = crewRoot.getChildAt(i);
          Laya.Tween.killAll(ch, false);
          Laya.Tween.killAll(ch.transform, false);
        }
      } catch (_) {
      }
      clearChildren(flyRoot);
    }
    let l1EverLost = false;
    let l1Beat = 0;
    let l2IntroDone = false;
    let l2WarnShown = false;
    let l2AfterLose = false;
    const bubble = new Laya.Sprite();
    bubble.mouseEnabled = false;
    bubble.visible = false;
    const bubbleTx = makeText("", 30, "#5a3d1a");
    bubbleTx.bold = true;
    bubble.addChild(bubbleTx);
    ui.addChild(bubble);
    const showBubble = (text, ms = 0, then) => {
      bubbleTx.text = text;
      bubble.visible = true;
      Laya.timer.clearAll(bubble);
      if (ms > 0)
        Laya.timer.once(ms, bubble, () => {
          bubble.visible = false;
          then == null ? void 0 : then();
          renderUI();
        });
    };
    const hideBubble = () => {
      Laya.timer.clearAll(bubble);
      bubble.visible = false;
    };
    const btnRestart = makeButton(COPY.BTN_RETRY, () => {
      if (levelIndex === 1 && state.status === "lost") l2AfterLose = true;
      hideBubble();
      abortAnims();
      state = cloneLevel(LEVELS[levelIndex]);
      flashMsg = "";
      cleaned = [];
      flashCells = [];
      rebuildRoom(true);
      rebuildTruck();
      ensureCrew();
      renderUI();
    });
    const btnNext = makeButton(COPY.BTN_NEXT, () => {
      hideBubble();
      abortAnims();
      if (levelIndex < LEVELS.length - 1) {
        levelIndex++;
        state = cloneLevel(LEVELS[levelIndex]);
        flashMsg = "";
        cleaned = [];
        flashCells = [];
        rebuildRoom(true);
        rebuildTruck();
        ensureCrew();
        renderUI();
      } else {
        console.warn("btnNext skipped: already last level");
      }
    });
    ui.addChild(btnRestart);
    ui.addChild(btnNext);
    ui.mouseEnabled = true;
    btnRestart.mouseEnabled = true;
    btnNext.mouseEnabled = true;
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
        const fill2 = pressed ? "#6a8f7a" : "#7fb392";
        g.drawRoundRect(0, 0, 210, 78, 28, 28, 28, 28, fill2, "#ffffff", 3);
        g.drawRoundRect(6, 6, 198, 66, 24, 24, 24, 24, pressed ? "#5e8570" : "#8fc2a0", null, 0);
      };
      redraw(false);
      const tx = makeText(label, 28, "#1a2e22");
      tx.width = 210;
      tx.height = 78;
      tx.valign = "middle";
      tx.bold = true;
      sp.addChild(tx);
      sp.size(210, 78);
      sp.on(Laya.Event.MOUSE_DOWN, sp, () => redraw(true));
      sp.on(Laya.Event.MOUSE_UP, sp, () => redraw(false));
      sp.on(Laya.Event.CLICK, sp, onClick);
      return sp;
    }
    function rgbToHex(rgb) {
      const c = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
      return `#${c(rgb[0])}${c(rgb[1])}${c(rgb[2])}`;
    }
    function drawFurnIcon(g, color, cx, cy, s) {
      const rgb = COLOR_RGB[color] || [0.6, 0.6, 0.6];
      const hex = rgbToHex(rgb);
      const dark = rgbToHex([rgb[0] * 0.65, rgb[1] * 0.65, rgb[2] * 0.65]);
      const ink = "#141414";
      if (color === "红") {
        g.drawRoundRect(cx - s * 0.48, cy - s * 0.08, s * 0.96, s * 0.4, 10, 10, 10, 10, hex, ink, 4);
        g.drawRoundRect(cx - s * 0.48, cy - s * 0.42, s * 0.96, s * 0.3, 8, 8, 8, 8, dark, ink, 3);
        g.drawRoundRect(cx - s * 0.54, cy - s * 0.18, s * 0.16, s * 0.44, 5, 5, 5, 5, hex, ink, 3);
        g.drawRoundRect(cx + s * 0.38, cy - s * 0.18, s * 0.16, s * 0.44, 5, 5, 5, 5, hex, ink, 3);
      } else if (color === "黄") {
        g.drawRoundRect(cx - s * 0.42, cy - s * 0.36, s * 0.84, s * 0.7, 8, 8, 8, 8, hex, ink, 4);
        g.drawRect(cx - s * 0.42, cy - s * 0.04, s * 0.84, s * 0.08, dark);
        g.drawRoundRect(cx - s * 0.3, cy - s * 0.48, s * 0.6, s * 0.14, 4, 4, 4, 4, dark, ink, 2);
      } else if (color === "蓝") {
        g.drawCircle(cx, cy + s * 0.3, s * 0.2, dark, ink, 3);
        g.drawRoundRect(cx - s * 0.06, cy - s * 0.22, s * 0.12, s * 0.48, 3, 3, 3, 3, hex, ink, 3);
        g.drawPoly(cx, cy - s * 0.38, [-s * 0.32, 0, s * 0.32, 0, 0, -s * 0.36], hex, ink, 3);
      } else if (color === "绿") {
        for (let i = 0; i < 3; i++) {
          g.drawRoundRect(cx - s * 0.42 + i * 2, cy - s * 0.3 + i * s * 0.24, s * 0.78, s * 0.2, 4, 4, 4, 4, i % 2 ? dark : hex, ink, 3);
        }
      } else {
        g.drawCircle(cx, cy, s * 0.36, hex, ink, 4);
      }
    }
    function makeBlock2D(color, w, h, count = 1, dim) {
      const sp = new Laya.Sprite();
      const hex = rgbToHex(COLOR_RGB[color] || [0.6, 0.6, 0.6]);
      const g = sp.graphics;
      g.drawRoundRect(0, 0, w, h, 20, 20, 20, 20, "rgba(255,250,242,0.02)", dim ? "#999" : "#141414", dim ? 2 : 4);
      g.drawRoundRect(4, 4, w - 8, h - 8, 16, 16, 16, 16, null, "#ffffff", 3);
      g.drawRoundRect(8, h - 34, w - 16, 26, 10, 10, 10, 10, hex, "#141414", 2);
      const name = new Laya.Text();
      name.text = FURN_NAME[color] || String(color);
      name.fontSize = Math.max(18, Math.floor(w * 0.22));
      name.bold = true;
      name.color = "#141414";
      name.stroke = 4;
      name.strokeColor = "#ffffff";
      name.width = w;
      name.height = 28;
      name.align = "center";
      name.valign = "middle";
      name.y = h - 30;
      sp.addChild(name);
      if (count > 1) {
        g.drawCircle(w - 22, 22, 18, "#ffffff", "#141414", 3);
        const tx = new Laya.Text();
        tx.text = String(count);
        tx.fontSize = 22;
        tx.bold = true;
        tx.color = "#141414";
        tx.width = 36;
        tx.height = 36;
        tx.align = "center";
        tx.valign = "middle";
        tx.x = w - 40;
        tx.y = 4;
        sp.addChild(tx);
      }
      sp.size(w, h);
      return sp;
    }
    function clearChildren(node) {
      for (let i = node.numChildren - 1; i >= 0; i--) {
        const c = node.getChildAt(i);
        if (node === roomRoot && heldMeshes.has(c)) continue;
        c.removeSelf();
        c.destroy();
      }
    }
    function tint(color, k) {
      const rgb = COLOR_RGB[color] || [0.6, 0.6, 0.6];
      return new Laya.Color(Math.min(1, rgb[0] * k), Math.min(1, rgb[1] * k), Math.min(1, rgb[2] * k), 1);
    }
    const SAT_NUDGE = { 红: 0.04, 蓝: 0.04 };
    function satPush(r, g, b, d) {
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const l = (mx + mn) / 2;
      const s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
      const f = s > 0 ? Math.min(1, s + d) / s : 1;
      return [l + (r - l) * f, l + (g - l) * f, l + (b - l) * f];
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
      const sat = SAT_NUDGE[color];
      if (sat) {
        const [r, g, b] = satPush(c.r, c.g, c.b, sat);
        c.r = r;
        c.g = g;
        c.b = b;
      }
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
    function spherePart(parent, radius, x, y, z, material, sx = 1, sy = 1, sz = 1, seg = 10) {
      const m = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createSphere(radius, seg, seg));
      m.meshRenderer.sharedMaterial = material;
      m.transform.localPosition = new Laya.Vector3(x, y, z);
      m.transform.localScale = new Laya.Vector3(sx, sy, sz);
      parent.addChild(m);
      return m;
    }
    function makeFurniture(color, dim, freeTop) {
      const root = new Laya.Sprite3D("furn_" + color);
      const k = (dim ? 0.3 : freeTop ? 1.15 : 0.78) * (color === "黄" ? 0.85 : 1);
      const main = mat(color, k);
      const dark = mat(color, k * 0.7);
      const light2 = mat(color, Math.min(1.2, k * 1.15));
      const wk = Math.min(1.2, k / 0.78);
      const wood = lit(0.26 * wk, 0.16 * wk, 0.1 * wk, 0.1, 0.1);
      const ck = Math.min(1, k / 0.78);
      const cream = lit(0.95 * ck, 0.9 * ck, 0.8 * ck, 0.1, 0.1);
      if (freeTop) {
        addColorOutline(root, color);
        const blob = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createCylinder(CELL * 0.95 / 2 / 1.05, 4e-3, 20));
        const bm = glowMat(0.15, 0.1, 0.08);
        bm.albedoColor = new Laya.Color(0.4, 0.29, 0.22, 1);
        blob.meshRenderer.sharedMaterial = bm;
        blob.transform.localPosition = new Laya.Vector3(0, 0.019, 0);
        root.addChild(blob);
      }
      switch (color) {
        case "红": {
          boxPart(root, 0.52, 0.49, 0.26, 0, 0.485, -0.26, main);
          boxPart(root, 0.66, 0.49, 0.12, 0, 0.485, -0.26, main);
          cylPart(root, 0.07, 0.49, -0.26, 0.485, -0.32, main, 10);
          cylPart(root, 0.07, 0.49, -0.26, 0.485, -0.2, main, 10);
          cylPart(root, 0.07, 0.49, 0.26, 0.485, -0.32, main, 10);
          cylPart(root, 0.07, 0.49, 0.26, 0.485, -0.2, main, 10);
          cylPart(root, 0.13, 0.4, 0, 0.73, -0.26, main, 12).transform.localRotationEuler = new Laya.Vector3(0, 0, 90);
          spherePart(root, 0.13, -0.2, 0.73, -0.26, main, 1, 1, 1, 8);
          spherePart(root, 0.13, 0.2, 0.73, -0.26, main, 1, 1, 1, 8);
          boxPart(root, 0.62, 0.125, 0.64, 0, 0.1625, 0.04, dark);
          boxPart(root, 0.62, 0.25, 0.51, 0, 0.34, 0.095, light2);
          boxPart(root, 0.5, 0.25, 0.06, 0, 0.34, 0.38, light2);
          cylPart(root, 0.06, 0.25, -0.25, 0.34, 0.35, light2, 10);
          cylPart(root, 0.06, 0.25, 0.25, 0.34, 0.35, light2, 10);
          boxPart(root, 0.135, 0.33, 0.67, -0.3675, 0.265, -0.025, main);
          cylPart(root, 0.12, 0.7, -0.36, 0.527, 0.01, main, 16).transform.localRotationEuler = new Laya.Vector3(90, 0, 0);
          spherePart(root, 0.12, -0.36, 0.527, 0.36, main, 1, 1, 0.5, 8);
          boxPart(root, 0.135, 0.33, 0.67, 0.3675, 0.265, -0.025, main);
          cylPart(root, 0.12, 0.7, 0.36, 0.527, 0.01, main, 16).transform.localRotationEuler = new Laya.Vector3(90, 0, 0);
          spherePart(root, 0.12, 0.36, 0.527, 0.36, main, 1, 1, 0.5, 8);
          cylPart(root, 0.045, 0.12, -0.32, 0.06, 0.27, wood, 10);
          cylPart(root, 0.045, 0.12, -0.32, 0.06, -0.25, wood, 10);
          cylPart(root, 0.045, 0.12, 0.32, 0.06, 0.27, wood, 10);
          cylPart(root, 0.045, 0.12, 0.32, 0.06, -0.25, wood, 10);
          break;
        }
        case "黄": {
          boxPart(root, 0.82, 0.14, 0.7, 0, 0.07, 0, dark);
          boxPart(root, 0.7, 0.14, 0.82, 0, 0.07, 0, dark);
          cylPart(root, 0.06, 0.14, -0.35, 0.07, -0.35, dark, 12);
          cylPart(root, 0.06, 0.14, -0.35, 0.07, 0.35, dark, 12);
          cylPart(root, 0.06, 0.14, 0.35, 0.07, -0.35, dark, 12);
          cylPart(root, 0.06, 0.14, 0.35, 0.07, 0.35, dark, 12);
          boxPart(root, 0.82, 0.36, 0.7, 0, 0.32, 0, main);
          boxPart(root, 0.7, 0.36, 0.82, 0, 0.32, 0, main);
          cylPart(root, 0.06, 0.36, -0.35, 0.32, -0.35, main, 12);
          cylPart(root, 0.06, 0.36, -0.35, 0.32, 0.35, main, 12);
          cylPart(root, 0.06, 0.36, 0.35, 0.32, -0.35, main, 12);
          cylPart(root, 0.06, 0.36, 0.35, 0.32, 0.35, main, 12);
          boxPart(root, 0.88, 0.19, 0.76, 0, 0.595, 0, light2);
          boxPart(root, 0.76, 0.19, 0.88, 0, 0.595, 0, light2);
          cylPart(root, 0.06, 0.19, -0.38, 0.595, -0.38, light2, 12);
          cylPart(root, 0.06, 0.19, -0.38, 0.595, 0.38, light2, 12);
          cylPart(root, 0.06, 0.19, 0.38, 0.595, -0.38, light2, 12);
          cylPart(root, 0.06, 0.19, 0.38, 0.595, 0.38, light2, 12);
          boxPart(root, 0.16, 0.012, 0.9, 0, 0.696, 4e-3, cream);
          boxPart(root, 0.16, 0.27, 0.044, 0, 0.565, 0.432, cream);
          boxPart(root, 0.22, 0.13, 0.012, -0.18, 0.27, 0.416, cream);
          break;
        }
        case "蓝": {
          cylPart(root, 0.32, 0.08, 0, 0.04, 0, dark, 16);
          spherePart(root, 0.25, 0, 0.115, 0, dark, 1, 0.45, 1, 8);
          cylPart(root, 0.07, 0.51, 0, 0.405, 0, light2, 10);
          cylPart(root, 0.38, 0.06, 0, 0.65, 0, dark, 16);
          cylPart(root, 0.35, 0.18, 0, 0.77, 0, main, 16);
          cylPart(root, 0.28, 0.04, 0, 0.88, 0, light2, 16);
          break;
        }
        case "绿": {
          const kc = dim ? 0.55 : freeTop ? 0.95 : 0.8;
          const cream2 = lit(0.95 * kc, 0.9 * kc, 0.8 * kc, 0.1, 0.1);
          const T = 0.3075, r = T / 2, P = 0.012;
          const bk = [
            // [宽, 深, dx, dz, 书体, 书脊]
            [0.82, 0.6, -0.03, 0.02, dark, main],
            [0.76, 0.56, 0.04, -0.02, light2, main]
          ];
          bk.forEach(([w, d, dx, dz, body, spine], i) => {
            const yc = T * i + r, xl = dx - w / 2 + r, xr = dx + w / 2;
            boxPart(root, xr - xl, T, d, (xl + xr) / 2, yc, dz, body);
            boxPart(root, xr - xl + P, T * 0.3, d + 2 * P, (xl + xr + P) / 2, yc, dz, cream2);
            cylPart(root, r, d - 6e-3, xl, yc, dz, spine, 10).transform.localRotationEuler = new Laya.Vector3(90, 0, 0);
          });
          break;
        }
        case "紫": {
          cylPart(root, 0.2, 0.22, 0, 0.11, 0, dark, 10);
          spherePart(root, 0.28, 0, 0.42, 0, main);
          break;
        }
        default: {
          cylPart(root, 0.32, 0.4, 0, 0.22, 0, main, 12);
          cylPart(root, 0.26, 0.08, 0, 0.42, 0, dark, 10);
          break;
        }
      }
      if (freeTop) root.transform.localScale = new Laya.Vector3(1.05, 1.05, 1.05);
      return root;
    }
    let trayIconRoot = null;
    let trayIconCam = null;
    function forceUnlit(node) {
      const walk = (n) => {
        const mr = n.meshRenderer;
        if (mr && mr.sharedMaterial) {
          const src = mr.sharedMaterial;
          const u = new Laya.UnlitMaterial();
          const c = src.albedoColor;
          if (c) u.albedoColor = new Laya.Color(c.r, c.g, c.b, c.a);
          else u.albedoColor = new Laya.Color(0.85, 0.85, 0.85, 1);
          mr.sharedMaterial = u;
        }
        for (let i = 0; i < n.numChildren; i++) walk(n.getChildAt(i));
      };
      walk(node);
    }
    function ensureTrayIconCam() {
      if (trayIconRoot) return;
      trayIconRoot = new Laya.Sprite3D("trayIcons");
      trayIconRoot.transform.localPosition = new Laya.Vector3(0, -30, 0);
      scene.addChild(trayIconRoot);
      trayIconCam = new Laya.Camera(0, 0.1, 40);
      trayIconCam.orthographic = true;
      trayIconCam.orthographicVerticalSize = 1.05;
      trayIconCam.clearFlag = Laya.CameraClearFlags.SolidColor;
      trayIconCam.clearColor = new Laya.Color(0.99, 0.97, 0.94, 1);
      trayIconCam.enableRender = true;
      scene.addChild(trayIconCam);
      trayIconCam.transform.position = new Laya.Vector3(0, -27.93, 2.46);
      trayIconCam.transform.lookAt(new Laya.Vector3(0, -29.65, 0), new Laya.Vector3(0, 1, 0));
    }
    function syncTrayIcons(cols, cardXs, cardW, trayY, cardH) {
      ensureTrayIconCam();
      clearChildren(trayIconRoot);
      const n = cols.length;
      if (n === 0) {
        trayIconCam.enableRender = false;
        return;
      }
      trayIconCam.enableRender = true;
      const h = H();
      const w = W();
      const top = (trayY + 4) / h;
      const vh = Math.min(0.16, cardH * 0.72 / h);
      const left = Math.max(0.02, (cardXs[0] + 8) / w);
      const right = Math.min(0.98, (cardXs[n - 1] + cardW - 8) / w);
      const vw = Math.max(0.2, right - left);
      trayIconCam.normalizedViewport = new Laya.Viewport(left, top, vw, vh);
      const worldHalfH = 0.7;
      trayIconCam.orthographicVerticalSize = worldHalfH * 2;
      const aspect = vw * w / Math.max(1e-6, vh * h);
      const worldHalfW = worldHalfH * aspect;
      trayIconCam.transform.position = new Laya.Vector3(0, -27.93, 2.46);
      trayIconCam.transform.lookAt(new Laya.Vector3(0, -29.65, 0), new Laya.Vector3(0, 1, 0));
      cols.forEach((col, i) => {
        if (!col.length) return;
        const furn = makeFurniture(col[0], false, false);
        forceUnlit(furn);
        const cardCx = cardXs[i] + cardW / 2;
        const u = (cardCx / w - left) / vw;
        const x = (u - 0.5) * 2 * worldHalfW;
        furn.transform.localPosition = new Laya.Vector3(x, 0, 0);
        const s = n > 5 ? 0.62 : n > 3 ? 0.7 : 0.85;
        furn.transform.localScale = new Laya.Vector3(s, s, s);
        trayIconRoot.addChild(furn);
      });
    }
    function addColorOutline(root, color) {
      const rgb = COLOR_RGB[color] || [1, 1, 1];
      const W2 = 1.12;
      let o = lit(Math.min(1, rgb[0] + 0.25), Math.min(1, rgb[1] + 0.25), Math.min(1, rgb[2] + 0.25), 0.02, 0.02);
      if (color === "红" || color === "黄" || color === "蓝" || color === "绿") {
        const u = color === "黄" ? glowMat(1, 0.93, 0.55) : glowMat(Math.min(1, rgb[0] + 0.25), Math.min(1, rgb[1] + 0.25), Math.min(1, rgb[2] + 0.25));
        u.cull = Laya.RenderState.CULL_FRONT;
        o = u;
      }
      switch (color) {
        case "红":
          boxPart(root, 0.9744, 0.36, 0.8624, 0, 0.27, 0.028, o);
          boxPart(root, 0.7392, 0.5, 0.2912, 0, 0.49, -0.2912, o);
          cylPart(root, 0.135, 0.7392, 0, 0.73, -0.2912, o, 12).transform.localRotationEuler = new Laya.Vector3(0, 0, 90);
          cylPart(root, 0.135, 0.784, -0.4032, 0.527, 0.0112, o, 14).transform.localRotationEuler = new Laya.Vector3(90, 0, 0);
          cylPart(root, 0.135, 0.784, 0.4032, 0.527, 0.0112, o, 14).transform.localRotationEuler = new Laya.Vector3(90, 0, 0);
          break;
        case "黄":
          boxPart(root, 0.88 * W2, 0.19, 0.88 * W2, 0, 0.595, 0, o);
          boxPart(root, 0.82 * W2, 0.47, 0.82 * W2, 0, 0.265, 0, o);
          break;
        case "蓝":
          cylPart(root, 0.3584, 0.05, 0, 0.055, 0, o, 16);
          cylPart(root, 0.0784, 0.51, 0, 0.405, 0, o, 10);
          cylPart(root, 0.4256, 0.08, 0, 0.64, 0, o, 16);
          cylPart(root, 0.392, 0.24, 0, 0.75, 0, o, 16);
          break;
        case "绿": {
          const T = 0.3075;
          [[0.82, 0.6, -0.03, 0.02], [0.76, 0.56, 0.04, -0.02]].forEach(
            ([w, d, dx, dz], i) => boxPart(root, w * W2, T * 0.92, d * W2, dx, T * i + T / 2, dz, o)
          );
          break;
        }
        default:
          cylPart(root, 0.4 * W2, 0.5, 0, 0.25, 0, o, 10);
          break;
      }
    }
    const STACK_POS = [
      [[-0.64, -0.3], [0.55, 0.3], [1.25, 0.85]],
      [[-0.5, -0.95], [1.2, -0.45], [0.45, 1.1]],
      [[-0.5, -0.95], [1.2, -0.45], [0.45, 1.1]],
      // L3：复用 L2
      [[-0.5, -0.95], [1.2, -0.45], [0.45, 1.1]]
      // L4：复用 L2
    ];
    function stackWorldPos(si, n) {
      var _a;
      const p = (_a = STACK_POS[levelIndex]) == null ? void 0 : _a[si];
      if (p) return { x: p[0] + ROOM_SHIFT.x, z: p[1] + ROOM_SHIFT.z };
      const span = n * (CELL + GAP) - GAP;
      return { x: -span / 2 + si * (CELL + GAP) + CELL / 2 + ROOM_SHIFT.x, z: ROOM_SHIFT.z };
    }
    function bayWorldPos(slotIdx) {
      const bayW = 0.72;
      const start = -2 * bayW;
      return new Laya.Vector3(start + slotIdx * bayW, 0.62, 3.65);
    }
    function buildTruckBody() {
      clearChildren(truckRoot);
      bayMeshes = [null, null, null, null, null];
      const body = matRGB(0.62, 0.82, 0.72);
      const bodyDark = matRGB(0.42, 0.62, 0.52);
      const cream = matRGB(0.95, 0.9, 0.8);
      const dark = matRGB(0.22, 0.26, 0.28);
      const tire = matRGB(0.18, 0.18, 0.2);
      const rim = matRGB(0.75, 0.78, 0.8);
      boxPart(truckRoot, 3.9, 0.22, 1.75, 0, 0.28, 3.55, body);
      boxPart(truckRoot, 3.7, 0.08, 1.55, 0, 0.4, 3.6, cream);
      boxPart(truckRoot, 0.22, 1.05, 1.55, -1.95, 0.85, 3.55, body);
      boxPart(truckRoot, 0.22, 1.05, 1.55, 1.95, 0.85, 3.55, body);
      boxPart(truckRoot, 3.9, 1.05, 0.22, 0, 0.85, 2.72, body);
      boxPart(truckRoot, 1.6, 0.85, 0.85, 0, 0.85, 2.15, bodyDark);
      boxPart(truckRoot, 1.2, 0.35, 0.12, 0, 1.15, 1.8, cream);
      boxPart(truckRoot, 3.95, 0.12, 0.18, 0, 1.4, 2.8, bodyDark);
      boxPart(truckRoot, 0.18, 0.12, 1.6, -1.95, 1.4, 3.5, bodyDark);
      boxPart(truckRoot, 0.18, 0.12, 1.6, 1.95, 1.4, 3.5, bodyDark);
      for (let i = 0; i < 4; i++) {
        const x = -1.44 + (i + 0.5) * 0.72;
        boxPart(truckRoot, 0.1, 0.9, 1.4, x, 0.85, 3.6, bodyDark);
      }
      for (let i = 0; i < 5; i++) {
        const p = bayWorldPos(i);
        boxPart(truckRoot, 0.58, 0.05, 1.25, p.x, 0.42, p.z, cream);
        boxPart(truckRoot, 0.18, 0.04, 0.18, p.x, 0.46, p.z + 0.45, bodyDark);
      }
      const wheel = (x, z) => {
        const w = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createCylinder(0.28, 0.18, 10));
        w.meshRenderer.sharedMaterial = tire;
        w.transform.localPosition = new Laya.Vector3(x, 0.28, z);
        w.transform.localRotationEuler = new Laya.Vector3(0, 0, 90);
        truckRoot.addChild(w);
        const hub = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createCylinder(0.12, 0.2, 8));
        hub.meshRenderer.sharedMaterial = rim;
        hub.transform.localPosition = new Laya.Vector3(x, 0.28, z);
        hub.transform.localRotationEuler = new Laya.Vector3(0, 0, 90);
        truckRoot.addChild(hub);
      };
      wheel(-1.35, 3.05);
      wheel(1.35, 3.05);
      wheel(-1.35, 4.05);
      wheel(1.35, 4.05);
    }
    function logBayAlign() {
      const b = [-1.95 + 0.11];
      for (let i = 0; i < 4; i++) {
        const d = -1.44 + (i + 0.5) * 0.72;
        b.push(d - 0.05, d + 0.05);
      }
      b.push(1.95 - 0.11);
      const f = (v) => `(${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)})`;
      for (let i = 0; i < 5; i++) {
        const land = bayWorldPos(i);
        const cx = (b[2 * i] + b[2 * i + 1]) / 2;
        const cz = (2.83 + 4.375) / 2;
        const cell = new Laya.Vector3(cx, land.y, cz);
        const shown = bayMeshes[i];
        const vis = shown && !shown.destroyed ? shown.transform.position : null;
        console.log(
          "RR_BAY_ALIGN",
          i,
          "land",
          f(land),
          "visual",
          vis ? f(vis) : "-",
          "cell",
          f(cell),
          "dx",
          (land.x - cx).toFixed(3),
          "dz",
          (land.z - cz).toFixed(3),
          "yaw",
          camYaw.toFixed(1),
          "pitch",
          camPitch.toFixed(1)
        );
      }
    }
    function rebuildTruck() {
      var _a;
      for (let i = 0; i < 5; i++) {
        if (bayMeshes[i]) {
          bayMeshes[i].removeSelf();
          bayMeshes[i].destroy();
          bayMeshes[i] = null;
        }
        const c = (_a = state.slots[i]) != null ? _a : visualCargo[i];
        if (!c) continue;
        const item = makeFurniture(c, false, false);
        item.transform.localScale = new Laya.Vector3(0.55, 0.55, 0.55);
        const p = bayWorldPos(i);
        item.transform.localPosition = new Laya.Vector3(p.x, 0.55, p.z);
        truckRoot.addChild(item);
        bayMeshes[i] = item;
      }
      logBayAlign();
    }
    function addDecor(floorW, floorD, doorX, frameMat) {
      const left = -floorW / 2;
      const front0 = floorD / 2;
      const right = floorW / 2;
      const back = -floorD / 2;
      const KD = 0.72;
      const decoyMat = (r, g, b) => matRGB(r * KD, g * KD, b * KD);
      const pot = decoyMat(0.78, 0.5, 0.36);
      const leaf = decoyMat(0.36, 0.62, 0.38);
      const leafLight = decoyMat(0.48, 0.72, 0.44);
      const frameDecoy = decoyMat(0.75, 0.58, 0.5);
      const plant = (x, z, s) => {
        cylPart(roomRoot, 0.2 * s, 0.3 * s, x, 0.15 * s, z, pot, 10);
        spherePart(roomRoot, 0.3 * s, x, 0.52 * s, z, leaf);
        spherePart(roomRoot, 0.18 * s, x + 0.16 * s, 0.72 * s, z - 0.05, leafLight);
      };
      plant(left + 0.4, back + 1.55, 0.9);
      plant(right - 0.4, back + 0.55, 0.85);
      plant(doorX + 0.85, front0 - 0.7, 0.7);
      boxPart(roomRoot, 2.6, 0.02, 2, 0.15, 5e-3, 0.45, decoyMat(0.85, 0.72, 0.62));
      const front = front0;
      const curtain = decoyMat(0.75, 0.55, 0.7);
      const curtainDark = decoyMat(0.6, 0.42, 0.55);
      boxPart(roomRoot, 0.35, 1.6, 0.06, doorX - 0.95, 1, front - 0.1, curtain);
      boxPart(roomRoot, 0.28, 1.55, 0.05, doorX - 0.65, 0.98, front - 0.12, curtainDark);
      boxPart(roomRoot, 0.5, 0.08, 0.08, doorX - 0.8, 1.85, front - 0.1, frameDecoy);
      const pic = (x, w, h, inner) => {
        boxPart(roomRoot, w + 0.08, h + 0.08, 0.04, x, 1.45, back + 0.07, frameDecoy);
        boxPart(roomRoot, w, h, 0.02, x, 1.45, back + 0.1, inner);
      };
      pic(left + 1.35, 0.45, 0.34, decoyMat(0.62, 0.78, 0.72));
      pic(left + 1.95, 0.3, 0.42, decoyMat(0.95, 0.82, 0.55));
      const sheet = decoyMat(0.55, 0.72, 0.62);
      const wood = decoyMat(0.62, 0.45, 0.32);
      const pillow = decoyMat(0.92, 0.88, 0.8);
      boxPart(roomRoot, 1.15, 0.22, 1.9, left + 0.75, 0.2, 0.05, wood);
      boxPart(roomRoot, 1.05, 0.16, 1.75, left + 0.75, 0.34, 0.05, sheet);
      spherePart(roomRoot, 0.2, left + 0.75, 0.48, -0.65, pillow, 1.8, 0.7, 0.9);
      boxPart(roomRoot, 1.15, 0.55, 0.12, left + 0.75, 0.45, -0.95, wood);
      const shelf = decoyMat(0.55, 0.4, 0.28);
      const bookA = decoyMat(0.75, 0.35, 0.35);
      const bookB = decoyMat(0.35, 0.55, 0.75);
      const bookC = decoyMat(0.9, 0.75, 0.35);
      boxPart(roomRoot, 1.1, 1.35, 0.32, left + 1.55, 0.7, back + 0.38, shelf);
      boxPart(roomRoot, 1, 0.05, 0.26, left + 1.55, 0.35, back + 0.4, wood);
      boxPart(roomRoot, 1, 0.05, 0.26, left + 1.55, 0.7, back + 0.4, wood);
      boxPart(roomRoot, 1, 0.05, 0.26, left + 1.55, 1.05, back + 0.4, wood);
      for (let i = 0; i < 5; i++) {
        const bx = left + 1.15 + i * 0.18;
        boxPart(roomRoot, 0.12, 0.28, 0.22, bx, 0.52, back + 0.48, i % 2 ? bookA : bookB);
        boxPart(roomRoot, 0.12, 0.26, 0.22, bx, 0.88, back + 0.48, i % 3 ? bookC : bookA);
        boxPart(roomRoot, 0.12, 0.24, 0.22, bx, 1.22, back + 0.48, i % 2 ? bookB : bookC);
      }
      const cb = decoyMat(0.8, 0.62, 0.38);
      const cbDark = decoyMat(0.66, 0.5, 0.3);
      const cx = Math.max(doorX + 1, right - 0.55);
      boxPart(roomRoot, 0.55, 0.4, 0.5, cx, 0.2, back + 0.45, cb);
      boxPart(roomRoot, 0.48, 0.35, 0.45, cx + 0.05, 0.58, back + 0.42, cbDark);
      boxPart(roomRoot, 0.45, 0.38, 0.48, cx - 0.08, 0.19, back + 1, cb);
    }
    function rebuildRoom(_hard) {
      clearChildren(roomRoot);
      stackMeshes = [];
      const stacks = state.stacks;
      const n = Math.max(stacks.length, 1);
      const floorW = Math.max(5.4, n * (CELL + GAP) + 2.8);
      const floorD = 4.8;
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
      const doorW = 1.35;
      const doorX = 0.35;
      const frontZ = floorD / 2;
      boxPart(roomRoot, floorW, 2, 0.1, 0, 1, -floorD / 2, wallMat);
      boxPart(roomRoot, 0.14, 2, 0.16, doorX - doorW / 2, 1, frontZ - 0.05, wallDark);
      boxPart(roomRoot, 0.14, 2, 0.16, doorX + doorW / 2, 1, frontZ - 0.05, wallDark);
      boxPart(roomRoot, doorW, 0.14, 0.16, doorX, 2, frontZ - 0.05, wallDark);
      boxPart(roomRoot, 0.85, 0.03, 0.7, doorX, 0.01, frontZ - 0.55, matRGB(0.95, 0.95, 0.85));
      doorPos = { x: doorX + ROOM_SHIFT.x, z: frontZ - 0.45 + ROOM_SHIFT.z };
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
      camBaseSize = Math.max(9.6, 7.6 + n * 0.28 + maxH * 0.42);
      applyCamView();
    }
    function pulseTop(mesh) {
      const t = mesh.transform;
      const sx = t.localScaleX || 1;
      Laya.Tween.create(t).to("localScaleX", sx * 1.12).to("localScaleY", sx * 1.12).to("localScaleZ", sx * 1.12).duration(120).then(() => {
        Laya.Tween.create(t).to("localScaleX", sx).to("localScaleY", sx).to("localScaleZ", sx).duration(160);
      });
    }
    function makeMover(tintR, tintG, tintB) {
      const root = new Laya.Sprite3D("mover");
      const skin = lit(tintR, tintG, tintB, 0.25);
      const pants = lit(0.25, 0.32, 0.45, 0.2);
      const hair = lit(0.2, 0.15, 0.12, 0.1);
      cylPart(root, 0.07, 0.28, -0.06, 0.14, 0, pants, 8);
      cylPart(root, 0.07, 0.28, 0.06, 0.14, 0, pants, 8);
      cylPart(root, 0.16, 0.34, 0, 0.42, 0, skin, 10);
      const head = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createSphere(0.14, 8, 8));
      head.meshRenderer.sharedMaterial = skin;
      head.transform.localPosition = new Laya.Vector3(0, 0.7, 0);
      root.addChild(head);
      boxPart(root, 0.22, 0.08, 0.22, 0, 0.8, 0, hair);
      return root;
    }
    function truckHome(side) {
      const spots = [[-2.45, 3.35], [-3.15, 4.05], [2.45, 3.35], [3.15, 4.05]];
      const p = spots[side] || spots[0];
      return new Laya.Vector3(p[0], 0, p[1]);
    }
    function faceToward(tr, x, z) {
      tr.localRotationEulerY = Math.atan2(x - tr.localPositionX, z - tr.localPositionZ) * (180 / Math.PI);
    }
    function tweenXZ(tr, x, z, ms, then) {
      faceToward(tr, x, z);
      const gen = animGen;
      const tw = Laya.Tween.create(tr).to("localPositionX", x).to("localPositionZ", z).duration(ms * SLOW);
      if (then) tw.then(() => {
        if (gen !== animGen) return;
        then();
      });
    }
    function spawnPickupPuff(x, y, z) {
      for (let i = 0; i < 6; i++) {
        const p = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(0.16, 0.16, 0.16));
        p.meshRenderer.sharedMaterial = glowMat(1, 1, 1);
        const ang = i / 6 * Math.PI * 2;
        p.transform.localPosition = new Laya.Vector3(x + Math.cos(ang) * 0.12, y + 0.2, z + Math.sin(ang) * 0.12);
        flyRoot.addChild(p);
        const tr = p.transform;
        Laya.Tween.create(tr).to("localPositionX", x + Math.cos(ang) * 0.55).to("localPositionY", y + 0.55).to("localPositionZ", z + Math.sin(ang) * 0.55).to("localScaleX", 0.04).to("localScaleY", 0.04).to("localScaleZ", 0.04).duration(280 * SLOW).then(() => {
          p.removeSelf();
          p.destroy();
        });
      }
    }
    function ensureCrew() {
      const tints = [[0.95, 0.78, 0.62], [0.9, 0.7, 0.55], [0.72, 0.82, 0.95], [0.95, 0.72, 0.8]];
      while (crewRoot.numChildren < CREW_N) {
        const m = makeMover(...tints[crewRoot.numChildren]);
        m.transform.localScale = new Laya.Vector3(1.35, 1.35, 1.35);
        crewRoot.addChild(m);
      }
      const crew = [];
      for (let i = 0; i < CREW_N; i++) {
        const m = crewRoot.getChildAt(i);
        if (!crewBusyFlags[i]) {
          m.transform.localPosition = truckHome(i);
          m.transform.localScale = new Laya.Vector3(1.35, 1.35, 1.35);
        }
        crew.push(m);
      }
      return crew;
    }
    function dropVisualCargo(bayIdx) {
      if (!visualCargo.some(Boolean)) return;
      let i = visualCargo[bayIdx] != null && state.slots[bayIdx] == null ? bayIdx : -1;
      if (i < 0) {
        for (let j = 4; j >= 0; j--) if (visualCargo[j] != null && state.slots[j] == null) {
          i = j;
          break;
        }
      }
      if (i < 0) return;
      visualCargo[i] = null;
      rebuildTruck();
      renderUI();
    }
    function carryOne(mesh, si, bayIdx, done, moverIdx = 0) {
      const mover = ensureCrew()[moverIdx];
      const home = truckHome(moverIdx);
      const gen = animGen;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        crewBusyFlags[moverIdx] = false;
        logCrew();
        heldMeshes.delete(mesh);
        done();
      };
      const live = () => gen === animGen;
      const { x, z } = stackWorldPos(si, Math.max(state.stacks.length, 1));
      const door = new Laya.Vector3(doorPos.x, 0, doorPos.z);
      const pile = new Laya.Vector3(x - 0.2, 0, z + 0.25);
      const bay = bayWorldPos(bayIdx);
      const dropStand = new Laya.Vector3(bay.x, 0, 3.15);
      const mtr = mover.transform;
      crewBusyFlags[moverIdx] = true;
      logCrew();
      heldMeshes.add(mesh);
      const pq = stackPickupQ[si] || (stackPickupQ[si] = []);
      const ahead = pq.length;
      const ticket = {};
      pq.push(ticket);
      let releasedStack = false;
      const releaseStack = () => {
        var _a, _b;
        if (releasedStack) return;
        releasedStack = true;
        const i = pq.indexOf(ticket);
        if (i < 0) return;
        pq.splice(i, 1);
        if (i === 0) (_b = (_a = stackPickupWait[si]) == null ? void 0 : _a.shift()) == null ? void 0 : _b();
      };
      const isHead = () => pq[0] === ticket;
      const stagingFor = (k) => new Laya.Vector3(pile.x + 0.75 * k, 0, pile.z + 0.3 * k);
      const worldP = mesh.destroyed ? new Laya.Vector3(pile.x, 0.3, pile.z) : mesh.transform.position.clone();
      const k0 = ahead;
      const firstStop = k0 === 0 ? pile : stagingFor(k0);
      const afterArrive = () => {
        if (!live()) return;
        if (isHead()) {
          const atPile = Math.abs(mtr.localPositionX - pile.x) < 0.01 && Math.abs(mtr.localPositionZ - pile.z) < 0.01;
          if (atPile) pickup();
          else tweenXZ(mtr, pile.x, pile.z, 160, () => live() && pickup());
          return;
        }
        console.log("RR_STAGE", moverIdx, si, Math.round(Laya.timer.currTimer));
        (stackPickupWait[si] || (stackPickupWait[si] = [])).push(afterArrive);
      };
      tweenXZ(mtr, door.x, door.z, 180, () => {
        tweenXZ(mtr, firstStop.x, firstStop.z, 220, afterArrive);
      });
      const pickup = () => {
        console.log("RR_PICKUP", moverIdx, si, Math.round(Laya.timer.currTimer));
        Laya.Tween.create(mtr).to("localScaleY", 1.15).duration(90 * SLOW).then(() => {
          if (!live()) return;
          spawnPickupPuff(x, Math.max(0.3, worldP.y * 0.5), z);
          if (!mesh.destroyed) {
            mesh.removeSelf();
            mover.addChild(mesh);
          }
          if (!mesh.destroyed) {
            mesh.transform.localPosition = new Laya.Vector3(0.18, 0.55, 0.22);
            mesh.transform.localScale = new Laya.Vector3(0.45, 0.45, 0.45);
          }
          Laya.Tween.create(mtr).to("localScaleY", 1.35).duration(100 * SLOW).then(() => {
            if (!live()) return;
            tweenXZ(mtr, door.x, door.z, 200, () => {
              releaseStack();
              console.log("RR_RELEASE", moverIdx, si, Math.round(Laya.timer.currTimer));
              tweenXZ(mtr, dropStand.x, dropStand.z, 220, () => {
                const handWorld = mesh.destroyed ? bay.clone() : mesh.transform.position.clone();
                if (!mesh.destroyed) {
                  mesh.removeSelf();
                  flyRoot.addChild(mesh);
                  mesh.transform.position = handWorld;
                }
                if (mesh.destroyed) {
                  releaseStack();
                  dropVisualCargo(bayIdx);
                  tweenXZ(mtr, home.x, home.z, 240, () => {
                    finish();
                  });
                  return;
                }
                const tr = mesh.transform;
                Laya.Tween.create(tr).to("localPositionX", bay.x).to("localPositionY", bay.y + 0.12).to("localPositionZ", bay.z).to("localScaleX", 0.26).to("localScaleY", 0.26).to("localScaleZ", 0.26).duration(160 * SLOW).then(() => {
                  if (!live()) return;
                  Laya.Tween.create(tr).to("localPositionY", bay.y).to("localScaleX", 0.2).to("localScaleY", 0.18).to("localScaleZ", 0.2).duration(80 * SLOW).then(() => {
                    if (!live()) return;
                    if (!mesh.destroyed) {
                      mesh.removeSelf();
                      mesh.destroy();
                    }
                    dropVisualCargo(bayIdx);
                    tweenXZ(mtr, home.x, home.z, 240, () => {
                      mtr.localRotationEulerY = 180;
                      finish();
                    });
                  });
                });
              });
            });
          });
        });
      };
    }
    function animateRemovals(beforeStacks, beforeMeshes, bayIdx, moverIdx, done) {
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
        crewBusyFlags[moverIdx] = false;
        logCrew();
        done();
        return;
      }
      rem.sort((u, v) => v.bi - u.bi);
      const g = animGen;
      let i = 0;
      let active = 0;
      const pull = (m) => {
        if (g !== animGen) return;
        if (i >= rem.length) {
          if (--active === 0) done();
          return;
        }
        const idx = i++;
        const r = rem[idx];
        heldMeshes.add(r.mesh);
        carryOne(r.mesh, r.si, Math.min(4, bayIdx + idx), () => pull(m), m);
      };
      active = 1;
      pull(moverIdx);
      const helper = rem.length > 1 ? idleMover() : -1;
      if (helper >= 0) {
        crewBusyFlags[helper] = true;
        logCrew();
        active++;
        pull(helper);
      }
    }
    function spawnClearFx(si) {
      const { x, z } = stackWorldPos(si, Math.max(state.stacks.length, 1));
      const n = 10;
      for (let i = 0; i < n; i++) {
        const spark = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(0.14, 0.14, 0.14));
        const warm = i % 2 === 0;
        spark.meshRenderer.sharedMaterial = glowMat(warm ? 1 : 1, warm ? 0.92 : 0.78, warm ? 0.55 : 0.35);
        const ang = i / n * Math.PI * 2;
        const r = 0.15;
        spark.transform.localPosition = new Laya.Vector3(x + Math.cos(ang) * r, 0.12, z + Math.sin(ang) * r);
        roomRoot.addChild(spark);
        const tr = spark.transform;
        const tx = x + Math.cos(ang) * (0.45 + Math.random() * 0.25);
        const tz = z + Math.sin(ang) * (0.45 + Math.random() * 0.25);
        const ty = 0.35 + Math.random() * 0.55;
        Laya.Tween.create(tr).to("localPositionX", tx).to("localPositionY", ty).to("localPositionZ", tz).to("localScaleX", 0.05).to("localScaleY", 0.05).to("localScaleZ", 0.05).duration(420 + i * 20).then(() => {
          spark.removeSelf();
          spark.destroy();
        });
      }
    }
    function onTrayClick(col) {
      var _a, _b;
      if (state.status !== "playing") return;
      if (levelIndex === 1 && bubble.visible) hideBubble();
      if (levelIndex === 0 && l1Beat === 1 && bubble.visible) {
        l1Beat = 2;
        hideBubble();
      }
      const moverIdx = idleMover();
      if (moverIdx < 0) {
        console.log("RR_BUSY_REJECT");
        flash("搬工还在路上", 700);
        renderUI();
        return;
      }
      const bayIdx = state.slots.findIndex((s) => s == null);
      const beforeSlots = state.slots.join(",");
      const beforeStacks = state.stacks.map((s) => s.slice());
      const beforeMeshes = stackMeshes;
      const clickedCard = (_b = (_a = state.tray[col]) == null ? void 0 : _a[0]) != null ? _b : null;
      const ok = clickTray(state, col);
      if (!ok) {
        flash("现在点不动", 800);
        renderUI();
        return;
      }
      if (state.status === "lost" && levelIndex === 0) l1EverLost = true;
      const stacksChanged = beforeStacks.some((s, i) => s.length !== (state.stacks[i] || []).length);
      if (levelIndex === 0 && stacksChanged && l1Beat === 0) {
        l1Beat = 1;
        showBubble(COPY.L1_BUBBLE_1, 1800, () => {
          l1Beat = 2;
        });
      } else if (levelIndex === 1 && state.status === "playing" && !l2WarnShown) {
        const tops = new Set(freeTops(state));
        const stuckGreen = state.slots.filter((c) => c === "绿" && !tops.has("绿")).length;
        if (stuckGreen >= 3) {
          l2WarnShown = true;
          showBubble(COPY.L2_BUBBLE_WARN, 1500);
        }
      }
      if (!stacksChanged) {
        if (state.slots.join(",") !== beforeSlots) flash("放上车了", 400);
        rebuildTruck();
        renderUI();
        return;
      }
      crewBusyFlags[moverIdx] = true;
      logCrew();
      const shown = beforeSlots.split(",").map((c, i) => c || visualCargo[i]);
      if (bayIdx >= 0 && shown[bayIdx] == null) shown[bayIdx] = clickedCard;
      visualCargo = shown;
      let bay = bayIdx >= 0 ? bayIdx : 0;
      rebuildTruck();
      renderUI();
      animateRemovals(beforeStacks, beforeMeshes, bay, moverIdx, () => {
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
          const fading = flashCells.slice();
          fading.forEach((si) => spawnClearFx(si));
          flashCells = [];
          Laya.timer.once(1100, null, () => {
            if (crewBusyAny()) return;
            if (flashCells.length === 0 && fading.length) rebuildRoom(true);
          });
        }
        renderUI();
      });
    }
    function flash(msg, ms) {
      flashMsg = msg;
      flashUntil = Date.now() + ms;
    }
    const VIEW_TOP = 130;
    const VIEW_BOTTOM_RATIO = 0.64;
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
    function layoutBubble(w) {
      if (state.status !== "playing") {
        bubble.visible = false;
        return;
      }
      if (levelIndex === 0 && l1Beat === 0 && !bubble.visible) showBubble(COPY.L1_BUBBLE_0);
      if (levelIndex === 1 && !l2IntroDone) {
        l2IntroDone = true;
        showBubble(COPY.L2_BUBBLE_0, 2e3);
      }
      if (levelIndex === 1 && l2AfterLose) {
        l2AfterLose = false;
        showBubble(COPY.L2_HINT_AFTER_LOSE, 2e3);
      }
      if (!bubble.visible) return;
      const bw = Math.min(w - 80, bubbleTx.textWidth + 64);
      const bh = 76;
      bubble.graphics.clear();
      bubble.graphics.drawRoundRect(0, 0, bw, bh, 28, 28, 28, 28, "#fff6e4", "#c9a56a", 3);
      bubble.size(bw, bh);
      bubble.x = (w - bw) / 2;
      bubble.y = 150;
      bubbleTx.width = bw;
      bubbleTx.height = bh;
      bubbleTx.valign = "middle";
    }
    function renderUI() {
      var _a, _b, _c;
      const w = W();
      const h = H();
      layoutScene3D();
      title.width = w;
      title.x = 0;
      title.y = 10;
      subtitle.text = "";
      subtitle.visible = false;
      hud.removeChildren();
      const badge = new Laya.Sprite();
      badge.graphics.drawRoundRect(0, 0, 86, 52, 26, 26, 26, 26, "#f4e3c2", "#c9a56a", 3);
      const lvTx = makeText(String(levelIndex + 1), 28, "#5a3d1a");
      lvTx.width = 86;
      lvTx.height = 52;
      lvTx.valign = "middle";
      badge.addChild(lvTx);
      badge.x = 24;
      badge.y = 42;
      hud.addChild(badge);
      const stars = new Laya.Sprite();
      for (let i = 0; i < 3; i++) {
        const lit2 = i < levelIndex || i === levelIndex && state.status === "won";
        const sx = i * 40;
        stars.graphics.drawPoly(sx + 16, 16, [0, -14, 4, -4, 14, -4, 6, 2, 9, 14, 0, 7, -9, 14, -6, 2, -14, -4, -4, -4], lit2 ? "#ffd56a" : "#5a6570", "#222", 1);
      }
      stars.x = w / 2 - 56;
      stars.y = 48;
      hud.addChild(stars);
      const nameTx = makeText((_a = LEVEL_TITLE[levelIndex]) != null ? _a : COPY.LEVEL_TITLE_L1, 22, "#f0e6d8");
      nameTx.width = w;
      nameTx.y = 80;
      hud.addChild(nameTx);
      trayLayer.removeChildren();
      overlay.removeChildren();
      const trayY = Math.floor(h * 0.66);
      const filled = [0, 1, 2, 3, 4].filter((i) => state.slots[i] != null || visualCargo[i] != null).length;
      if (state.status === "playing" && renderUI._lastFill !== filled) {
        renderUI._lastFill = filled;
        console.log("RR_TRUCK", filled);
      }
      status.text = COPY.STATUS_TRUCK(filled) + (flashMsg && Date.now() < flashUntil ? " · " + flashMsg : "");
      status.visible = state.status === "playing";
      status.width = w;
      status.y = trayY - 40;
      const trayPanel = new Laya.Sprite();
      trayPanel.graphics.drawRoundRect(12, trayY - 8, w - 24, 200, 28, 28, 28, 28, "rgba(255,248,235,0.18)", "#d9c4a0", 2);
      trayLayer.addChild(trayPanel);
      const cols = state.tray.length;
      const cardW = Math.min(110, (w - 40) / cols - 6);
      const cardH = 120;
      const gap = 6;
      const trayStart = (w - (cardW + gap) * cols + gap) / 2;
      const cardXs = [];
      state.tray.forEach((col, ci) => {
        const x = trayStart + ci * (cardW + gap);
        const y = trayY + 18;
        cardXs.push(x);
        if (col.length === 0) {
          const empty = new Laya.Sprite();
          empty.graphics.drawRoundRect(0, 0, cardW, cardH, 20, 20, 20, 20, "rgba(232,221,208,0.35)", "#cbb89a", 3);
          empty.x = x;
          empty.y = y;
          trayLayer.addChild(empty);
          return;
        }
        const front = col[0];
        const blk = makeBlock2D(front, cardW, cardH, col.length, false);
        blk.x = x;
        blk.y = y;
        if (state.status === "playing") {
          blk.mouseEnabled = true;
          blk.hitArea = new Laya.Rectangle(0, 0, cardW, cardH);
          blk.on(Laya.Event.CLICK, null, () => onTrayClick(ci));
          blk.graphics.drawRoundRect(-5, -5, cardW + 10, cardH + 10, 22, 22, 22, 22, null, "#ffffff", 5);
        }
        trayLayer.addChild(blk);
      });
      syncTrayIcons(state.tray, cardXs, cardW, trayY + 18, cardH);
      const endReady = state.status !== "playing" && !crewBusyAny();
      btnNext.visible = levelIndex < LEVELS.length - 1 && state.status === "won" && endReady;
      btnRestart.visible = !btnNext.visible && !(levelIndex === 0 && state.status === "playing" && !l1EverLost) && (state.status === "playing" || endReady);
      if (btnRestart.visible && btnNext.visible) {
        btnRestart.x = w / 2 - 220;
        btnNext.x = w / 2 + 10;
      } else {
        btnRestart.x = w / 2 - 105;
        btnNext.x = w / 2 - 105;
      }
      btnRestart.y = h - 100;
      btnNext.x = w / 2 + 10;
      btnNext.y = h - 100;
      btnRestart.mouseEnabled = true;
      btnNext.mouseEnabled = true;
      ui.setChildIndex(btnRestart, ui.numChildren - 1);
      ui.setChildIndex(btnNext, ui.numChildren - 1);
      banner.visible = state.status !== "playing" && !crewBusyAny();
      banner.mouseEnabled = false;
      if (state.status === "won") {
        banner.text = levelIndex >= LEVELS.length - 1 ? COPY.WIN_LAST : (_b = WIN_COPY[levelIndex]) != null ? _b : COPY.WIN_L1;
      } else if (state.status === "lost") {
        banner.text = (_c = LOSE_COPY[levelIndex]) != null ? _c : COPY.LOSE;
      }
      banner.width = w;
      banner.y = Math.floor(h * 0.28);
      banner.color = state.status === "lost" ? "#ff6b6b" : "#2ecc71";
      banner.stroke = 6;
      banner.strokeColor = "#111111";
      trayLayer.mouseEnabled = state.status === "playing";
      if (state.status !== "playing") {
        const mask = new Laya.Sprite();
        mask.mouseEnabled = false;
        const maskBottom = h - 118;
        const maskH = Math.max(0, maskBottom - (trayY - 10));
        if (maskH > 0) mask.graphics.drawRect(0, trayY - 10, w, maskH, "rgba(0,0,0,0.35)");
        overlay.addChild(mask);
      }
      layoutBubble(w);
      ui.setChildIndex(bubble, ui.numChildren - 1);
    }
    const CAM_POS = new Laya.Vector3(-0.76, 9.4, 9.88);
    const CAM_LOOK = new Laya.Vector3(0.38, 0.9, 0.6);
    const YAW_MAX = 35;
    const ZOOM_MIN = 0.8;
    const ZOOM_MAX = 1.6;
    const DRAG_PX = 8;
    let camBaseSize = camera.orthographicVerticalSize;
    let camYaw = 0;
    let camPitch = 0;
    const PITCH_MAX = 15;
    let camZoom = 1;
    let camResetTween = false;
    const CAM_OFF = new Laya.Vector3(CAM_POS.x - CAM_LOOK.x, CAM_POS.y - CAM_LOOK.y, CAM_POS.z - CAM_LOOK.z);
    const CAM_R = Math.hypot(CAM_OFF.x, CAM_OFF.y, CAM_OFF.z);
    const CAM_HL = Math.hypot(CAM_OFF.x, CAM_OFF.z);
    const CAM_EL0 = Math.atan2(CAM_OFF.y, CAM_HL);
    function applyCamView() {
      const a = camYaw * Math.PI / 180;
      const hx = (CAM_OFF.x * Math.cos(a) + CAM_OFF.z * Math.sin(a)) / CAM_HL;
      const hz = (-CAM_OFF.x * Math.sin(a) + CAM_OFF.z * Math.cos(a)) / CAM_HL;
      const el = CAM_EL0 + camPitch * Math.PI / 180;
      camera.transform.position = new Laya.Vector3(
        CAM_LOOK.x + hx * CAM_R * Math.cos(el),
        CAM_LOOK.y + CAM_R * Math.sin(el),
        CAM_LOOK.z + hz * CAM_R * Math.cos(el)
      );
      camera.transform.lookAt(CAM_LOOK, new Laya.Vector3(0, 1, 0));
      const pitchFit = 1 + 0.12 * (Math.abs(camPitch) / PITCH_MAX);
      camera.orthographicVerticalSize = camBaseSize / camZoom * pitchFit;
    }
    {
      const cssPerStage = () => {
        var _a;
        const c = (_a = Laya.Browser.mainCanvas) == null ? void 0 : _a.source;
        return c && Laya.stage.width ? c.getBoundingClientRect().width / Laya.stage.width : 1;
      };
      const inRoomView = (y) => y >= VIEW_TOP && y <= H() * VIEW_BOTTOM_RATIO;
      const ptrs = /* @__PURE__ */ new Map();
      let yawAtDrag = 0;
      let pitchAtDrag = 0;
      let pinchD0 = 0;
      let zoomAtPinch = 1;
      let lastTapT = 0;
      let lastTapX = 0;
      let lastTapY = 0;
      const roomPtrs = () => [...ptrs.values()].filter((p) => p.room);
      const pinchDist = (ps) => Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      Laya.stage.on(Laya.Event.MOUSE_DOWN, null, (e) => {
        const x = e.stageX;
        const y = e.stageY;
        const room = inRoomView(y);
        ptrs.set(e.touchId, { x0: x, y0: y, x, y, room, dragged: false });
        const rp = roomPtrs();
        if (rp.length >= 2) {
          pinchD0 = pinchDist(rp);
          zoomAtPinch = camZoom;
          for (const p of rp) p.dragged = true;
          for (const [id, p] of ptrs) if (p.room) Laya.InputManager.cancelClick(id);
        } else if (room) {
          yawAtDrag = camYaw;
          pitchAtDrag = camPitch;
        }
      });
      Laya.stage.on(Laya.Event.MOUSE_MOVE, null, () => {
        for (const t of Laya.InputManager.touches) {
          const p = ptrs.get(t.touchId);
          if (p) {
            p.x = t.pos.x;
            p.y = t.pos.y;
          }
        }
        const rp = roomPtrs();
        if (rp.length >= 2) {
          if (pinchD0 > 0) {
            camResetTween = false;
            camZoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoomAtPinch * pinchDist(rp) / pinchD0));
            applyCamView();
          }
          return;
        }
        if (rp.length === 1) {
          const p = rp[0];
          const thr = DRAG_PX / cssPerStage();
          if (!p.dragged && Math.hypot(p.x - p.x0, p.y - p.y0) > thr) {
            p.dragged = true;
            p.x0 = p.x;
            yawAtDrag = camYaw;
            pitchAtDrag = camPitch;
            for (const [id, q] of ptrs) if (q === p) Laya.InputManager.cancelClick(id);
          }
          if (p.dragged) {
            camResetTween = false;
            camYaw = Math.max(-YAW_MAX, Math.min(YAW_MAX, yawAtDrag - (p.x - p.x0) * (YAW_MAX / (W() * 0.5))));
            camPitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, pitchAtDrag + (p.y - p.y0) * (PITCH_MAX / (H() * 0.25))));
            applyCamView();
          }
        }
      });
      Laya.stage.on(Laya.Event.MOUSE_UP, null, (e) => {
        const p = ptrs.get(e.touchId);
        ptrs.delete(e.touchId);
        const live = new Set(Laya.InputManager.touches.map((t) => t.touchId));
        for (const id of [...ptrs.keys()]) if (!live.has(id)) ptrs.delete(id);
        if (!p) return;
        const rp = roomPtrs();
        if (rp.length === 1) {
          rp[0].x0 = rp[0].x;
          rp[0].dragged = true;
          yawAtDrag = camYaw;
          pitchAtDrag = camPitch;
        }
        if (p.room && !p.dragged && ptrs.size === 0) {
          const now = Laya.timer.currTimer;
          const thr = DRAG_PX * 3 / cssPerStage();
          if (now - lastTapT < 900 && Math.hypot(p.x - lastTapX, p.y - lastTapY) < thr) {
            lastTapT = 0;
            camResetTween = true;
            Laya.timer.frameLoop(1, null, resetStep);
          } else {
            lastTapT = now;
            lastTapX = p.x;
            lastTapY = p.y;
          }
        }
      });
      const resetStep = () => {
        if (!camResetTween) {
          Laya.timer.clear(null, resetStep);
          return;
        }
        const k = Math.pow(2e-3, Math.min(100, Laya.timer.delta) / 350);
        camYaw *= k;
        camPitch *= k;
        camZoom = 1 + (camZoom - 1) * k;
        if (Math.abs(camYaw) < 0.05 && Math.abs(camPitch) < 0.05 && Math.abs(camZoom - 1) < 2e-3) {
          camYaw = 0;
          camPitch = 0;
          camZoom = 1;
          camResetTween = false;
          Laya.timer.clear(null, resetStep);
        }
        applyCamView();
      };
    }
    Laya.stage.on(Laya.Event.RESIZE, null, () => {
      layoutScene3D();
      renderUI();
    });
    buildTruckBody();
    rebuildRoom(true);
    rebuildTruck();
    ensureCrew();
    renderUI();
  }
  window.$_main_ = () => {
    startGreybox();
    return Promise.resolve();
  };
})();
