"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __decorateClass = (decorators, target, key, kind) => {
    var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
    for (var i = decorators.length - 1, decorator; i >= 0; i--)
      if (decorator = decorators[i])
        result = (kind ? decorator(target, key, result) : decorator(result)) || result;
    if (kind && result) __defProp(target, key, result);
    return result;
  };

  // src/game/levels.ts
  var LEVELS = [
    { name: "第1关 · 红的黄的分开放", slotCount: 7, star3MaxPeak: 4, stacks: [["红"], ["红"], ["红"], ["黄"], ["黄"], ["黄"]] },
    { name: "第2关 · 压着的要先拿上面", slotCount: 7, star3MaxPeak: 4, stacks: [["红", "黄"], ["黄", "红"], ["黄", "红"]] },
    { name: "第3关 · 多了一种颜色", slotCount: 7, star3MaxPeak: 6, stacks: [["红", "黄", "蓝"], ["黄", "蓝", "红"], ["蓝", "红", "黄"]] },
    { name: "第4关 · 四种都来了", slotCount: 7, star3MaxPeak: 5, stacks: [["黄", "蓝", "红"], ["绿", "绿", "红"], ["绿", "红", "黄"], ["蓝", "蓝", "黄"]] },
    { name: "第5关 · 先看压着啥", slotCount: 7, star3MaxPeak: 5, stacks: [["红", "红", "黄", "黄"], ["蓝", "绿", "绿", "红"], ["绿", "黄", "红", "蓝"], ["蓝", "红", "红"]] },
    { name: "第6关 · 一层一层揭", slotCount: 7, star3MaxPeak: 5, stacks: [["蓝", "绿", "黄", "红", "黄"], ["绿", "绿", "黄", "黄", "红"], ["红", "黄", "蓝", "红"], ["红", "蓝", "黄", "红"]] },
    { name: "第7关 · 轻松整理日", slotCount: 7, star3MaxPeak: 5, stacks: [["绿", "蓝", "蓝"], ["黄", "红", "红"], ["红", "黄", "绿"], ["绿", "蓝", "红"], ["黄", "红", "红"]] },
    { name: "第8关 · 都埋着", slotCount: 7, star3MaxPeak: 5, stacks: [["黄", "蓝", "红", "蓝", "黄"], ["黄", "蓝", "红", "绿"], ["蓝", "黄", "蓝", "红"], ["红", "绿", "黄", "红"], ["绿", "红", "黄", "蓝"]] },
    { name: "第9关 · 五堆一起看", slotCount: 7, star3MaxPeak: 5, stacks: [["黄", "蓝", "红", "黄", "红"], ["绿", "蓝", "红", "蓝", "绿"], ["绿", "黄", "蓝", "黄"], ["黄", "蓝", "红", "蓝"], ["红", "红", "黄"]] }
  ];
  function starsFor(level, peakSlots, itemsUsed) {
    if (itemsUsed >= 2) return 1;
    if (itemsUsed === 1) return 2;
    return peakSlots <= level.star3MaxPeak ? 3 : 2;
  }

  // src/game/logic.ts
  var SLOT_COUNT = 7;
  var LEVELS2 = LEVELS;
  function cloneLevel(level) {
    var _a;
    return { stacks: level.stacks.map((s) => s.slice()), car: [], slotCount: (_a = level.slotCount) != null ? _a : SLOT_COUNT, status: "playing", peak: 0, itemUses: 0 };
  }
  function roomEmpty(state) {
    return state.stacks.every((s) => s.length === 0);
  }
  function clickStack(state, si, bi) {
    const st = state.stacks[si];
    if (state.status !== "playing" || !st || st.length === 0) return null;
    if (bi !== void 0 && bi !== st.length - 1) return null;
    const color = st.pop();
    state.car.push(color);
    const packed = state.car.filter((c) => c === color).length === 3;
    if (packed) state.car = state.car.filter((c) => c !== color);
    state.peak = Math.max(state.peak, state.car.length);
    if (state.car.length >= state.slotCount) state.status = "lost";
    else if (roomEmpty(state)) state.status = "won";
    return { color, packed };
  }
  function starsOf(state, level) {
    if (state.status !== "won") return 0;
    return starsFor(__spreadValues({ star3MaxPeak: SLOT_COUNT }, level), state.peak, state.itemUses);
  }

  // src/game/logic_check.ts
  function assert(cond, msg) {
    if (!cond) throw new Error(msg);
  }
  function dfs(s, cap, seen) {
    if (s.status === "won") return [];
    if (s.status === "lost" || s.car.length > cap) return null;
    const key = s.stacks.map((x) => x.join("")).join("|") + "#" + s.car.slice().sort().join("");
    if (seen.has(key)) return null;
    seen.add(key);
    for (let si = 0; si < s.stacks.length; si++) {
      const n = __spreadProps(__spreadValues({}, s), { stacks: s.stacks.map((x) => x.slice()), car: s.car.slice() });
      if (!clickStack(n, si)) continue;
      const rest = dfs(n, cap, seen);
      if (rest) return [si, ...rest];
    }
    return null;
  }
  function solve(s) {
    for (let cap = 0; cap < s.slotCount; cap++) {
      const r = dfs(s, cap, /* @__PURE__ */ new Set());
      if (r) return r;
    }
    return null;
  }
  function runLogicCheck() {
    const lv = (stacks, slotCount = 7) => cloneLevel({ name: "t", stacks, slotCount });
    const a = lv([["红", "红"], ["黄"], ["红"], ["黄", "黄"]]);
    clickStack(a, 0);
    clickStack(a, 1);
    clickStack(a, 0);
    assert(a.car.join() === "红,黄,红", "car order " + a.car);
    const r = clickStack(a, 2);
    assert(r.packed && r.color === "红", "third red packs");
    assert(a.car.join() === "黄", "compacted to [黄], got " + a.car);
    clickStack(a, 3);
    clickStack(a, 3);
    assert(a.car.length === 0 && a.status === "won", "all clear wins, got " + a.status);
    const b = lv([["红", "黄"]]);
    assert(clickStack(b, 0, 0) === null && b.stacks[0].length === 2 && b.car.length === 0, "non-top click ignored");
    assert(clickStack(b, 5) === null, "bad column ignored");
    assert(clickStack(b, 0, 1).color === "黄", "top click ok");
    const c = lv([["红", "红", "黄", "黄", "蓝", "蓝", "绿"], ["绿"]]);
    for (let i = 0; i < 6; i++) clickStack(c, 0);
    assert(c.status === "playing" && c.car.length === 6, "6 in car still playing");
    clickStack(c, 0);
    assert(c.status === "lost", "7th non-matching → lost");
    assert(clickStack(c, 1) === null, "no clicks after lost");
    const d = lv([["红", "黄", "黄", "蓝", "蓝", "红", "红"]]);
    for (let i = 0; i < 6; i++) clickStack(d, 0);
    assert(clickStack(d, 0).packed && d.status === "won", "7th packs → won");
    const e = lv([["红", "黄", "蓝"]], 2);
    clickStack(e, 0);
    clickStack(e, 0);
    assert(e.status === "lost", "slotCount 2 → lost at 2");
    assert(cloneLevel({ name: "x", stacks: [] }).slotCount === 7, "default slotCount 7");
    assert(LEVELS2.length === 9, "LEVELS should have 9 levels, got " + LEVELS2.length);
    LEVELS2.forEach((L, i) => {
      const sol = solve(cloneLevel(L));
      assert(!!sol, `${L.name} unsolvable`);
      const s = cloneLevel(L);
      for (const si of sol) assert(!!clickStack(s, si), `${L.name} click ${si}`);
      assert(s.status === "won", `${L.name} solution should win, got ${s.status}`);
    });
    const f = cloneLevel(LEVELS2[3]);
    for (const si of [0, 0, 0, 1, 1, 1, 2]) clickStack(f, si);
    assert(f.status === "lost" && f.car.length === 7, "L4 shortest lose line → lost, got " + f.status);
    const g = cloneLevel({ name: "s", stacks: [["红", "红", "红", "黄", "黄", "黄"]], star3MaxPeak: 2 });
    clickStack(g, 0);
    clickStack(g, 0);
    assert(g.peak === 2, "peak 2 before pack, got " + g.peak);
    clickStack(g, 0);
    assert(g.peak === 2 && g.car.length === 0, "pack does not raise peak (after-pack count)");
    for (let i = 0; i < 3; i++) clickStack(g, 0);
    assert(g.status === "won" && starsOf(g, { name: "s", stacks: [], star3MaxPeak: 2 }) === 3, "peak == threshold → 3★");
    assert(starsOf(g, { name: "s", stacks: [], star3MaxPeak: 1 }) === 2, "peak > threshold → 2★");
    g.itemUses = 1;
    assert(starsOf(g, { name: "s", stacks: [], star3MaxPeak: 2 }) === 2, "itemUses 1 → 2★");
    g.itemUses = 2;
    assert(starsOf(g, { name: "s", stacks: [], star3MaxPeak: 2 }) === 1, "itemUses 2 → 1★");
    assert(starsOf(cloneLevel(LEVELS2[0]), LEVELS2[0]) === 0, "not won → 0★");
    const peaks = LEVELS2.map((L) => {
      const s = cloneLevel(L);
      for (const si of solve(cloneLevel(L))) clickStack(s, si);
      return s.peak;
    });
    LEVELS2.forEach((L, i) => assert(starsOf(__spreadProps(__spreadValues({}, cloneLevel(L)), { status: "won", peak: peaks[i] }), L) === 3, `${L.name} DFS 解法应 3★ (peak ${peaks[i]} / ${L.star3MaxPeak})`));
    console.log("logic_check OK");
  }

  // src/Main.ts
  var { regClass } = Laya;
  var COPY = {
    BTN_RETRY: "重来",
    BTN_NEXT: "下一关",
    STATUS_TRUCK: (n, cap) => `货车 ${n}/${cap}`,
    RULE: "凑齐3件同款，就会打包带走～",
    L1_STEP: [
      "点一下红沙发，它就上车啦",
      "再点一个红沙发，第3件凑满就打包～",
      "红的打包走啦！接着点黄纸箱吧"
      // 策划原文「黄沙发」：本作黄=纸箱，已改
    ],
    L2_BURIED: "上面压着的，要先拿走哦",
    L3_INTRO: "蓝色来啦～先拿最上面的",
    BURIED: "先拿最上面的",
    WIN_L1: "过关！\n黄的也打包好，房间清爽啦♪",
    WIN_A: "过关！\n打包完成，房间清爽啦♪",
    WIN_B: "过关！\n全部搬走，今天也整整齐齐～",
    WIN_LAST: "全部过关！\n五堆顶层都扫一眼再点，\n今天也整整齐齐～",
    LOSE_A: "车厢塞满啦\n凑不齐就搬不走～",
    LOSE_B: "差一点点\n换个顺序再试试",
    LOSE_L45: "车厢塞满啦\n先把车上有的颜色凑满，\n别什么新颜色都往车上放",
    LOSE_L8: "差一点点\n别一路挖一整列，\n看车上有啥，先找能配对的",
    LOSE_L9: "差一点点\n五堆顶层都扫一眼再点，\n别死盯一堆"
  };
  var LEVEL_TITLE = LEVELS2.map((l) => {
    var _a, _b;
    return (_b = (_a = l.name.split("·")[1]) == null ? void 0 : _a.trim()) != null ? _b : l.name;
  });
  var WIN_COPY = LEVELS2.map((_, i) => i === 0 ? COPY.WIN_L1 : i === LEVELS2.length - 1 ? COPY.WIN_LAST : i % 2 ? COPY.WIN_A : COPY.WIN_B);
  var LOSE_COPY = LEVELS2.map((_, i) => {
    var _a;
    return (_a = [COPY.LOSE_A, COPY.LOSE_A, COPY.LOSE_A, COPY.LOSE_L45, COPY.LOSE_L45, COPY.LOSE_A, COPY.LOSE_B, COPY.LOSE_L8, COPY.LOSE_L9][i]) != null ? _a : COPY.LOSE_A;
  });
  var COLOR_RGB = {
    红: [0.906, 0.298, 0.235],
    黄: [0.945, 0.769, 0.059],
    蓝: [0.204, 0.596, 0.859],
    绿: [0.18, 0.8, 0.443],
    紫: [0.608, 0.349, 0.714],
    橙: [0.902, 0.494, 0.133]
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
      bootMover();
    }
  };
  Main = __decorateClass([
    regClass("e60XQm7tTY2BwFAdxb8D1g")
  ], Main);
  var MOVER_RES = null;
  function bootMover() {
    return Laya.loader.load("res/mover.glb").then((r) => {
      if (!r) throw new Error("mover.glb load failed");
      MOVER_RES = r;
      startGreybox();
    });
  }
  function startGreybox() {
    const SLOW = Math.max(1, Number(new URLSearchParams(location.search).get("slow")) || 1);
    try {
      runLogicCheck();
    } catch (e) {
      console.error(e);
    }
    const W = () => Laya.stage.width;
    const H = () => Laya.stage.height;
    let levelIndex = Math.max(0, Math.min(LEVELS2.length - 1, (Number(new URLSearchParams(location.search).get("lv")) || 1) - 1));
    let state = cloneLevel(LEVELS2[levelIndex]);
    let flashMsg = "";
    let flashUntil = 0;
    let stackMeshes = [];
    let cargo = [];
    let packSeq = 0;
    let packing = 0;
    let lostAt = 0;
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
    const overlay = new Laya.Sprite();
    overlay.mouseEnabled = false;
    ui.addChild(overlay);
    function abortAnims() {
      animGen++;
      crewBusyFlags.fill(false);
      logCrew();
      for (const q of [...stackPickupQ, ...stackPickupWait]) if (q) q.length = 0;
      for (const e of cargo) if (e.mesh) Laya.Tween.killAll(e.mesh.transform, false);
      cargo = [];
      packing = 0;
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
    let l1RedPacked = false;
    let buriedHintShown = false;
    const bubble = new Laya.Sprite();
    bubble.mouseEnabled = false;
    bubble.visible = false;
    const bubbleTx = makeText("", 30, "#5a3d1a");
    bubbleTx.bold = true;
    bubble.addChild(bubbleTx);
    ui.addChild(bubble);
    let bubbleUntil = 0;
    const showBubble = (text, ms = 0) => {
      bubbleTx.text = text;
      bubble.visible = true;
      bubbleUntil = ms > 0 ? Date.now() + ms : 0;
      Laya.timer.clearAll(bubble);
      if (ms > 0) Laya.timer.once(ms, bubble, () => renderUI());
    };
    const hideBubble = () => {
      Laya.timer.clearAll(bubble);
      bubble.visible = false;
    };
    const ruleTx = makeText(COPY.RULE, 22, "#fff3c4");
    ui.addChild(ruleTx);
    function loadLevel(i) {
      if (levelIndex === 0 && state.status === "lost") l1EverLost = true;
      hideBubble();
      abortAnims();
      levelIndex = i;
      state = cloneLevel(LEVELS2[levelIndex]);
      flashMsg = "";
      cleaned = [];
      flashCells = [];
      l1RedPacked = false;
      buriedHintShown = false;
      if (levelIndex === 2) showBubble(COPY.L3_INTRO, 2500);
      buildTruckBody();
      rebuildRoom(true);
      ensureCrew();
      renderUI();
    }
    const btnRestart = makeButton(COPY.BTN_RETRY, () => loadLevel(levelIndex));
    const btnNext = makeButton(COPY.BTN_NEXT, () => {
      if (levelIndex < LEVELS2.length - 1) loadLevel(levelIndex + 1);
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
    const STACK_POS = {
      3: [[-0.8, -0.9], [0.9, -0.6], [0.1, 0.75]],
      4: [[-1, -0.95], [0.5, -0.95], [-0.25, 0.55], [1.25, 0.55]],
      5: [[-1.1, -1], [0.2, -1], [1.5, -1], [-0.45, 0.5], [0.85, 0.5]],
      6: [[-1.05, -0.8], [-1.05, 0.45], [0.2, -0.8], [0.2, 0.45], [1.45, -0.8], [1.45, 0.45]]
    };
    function stackLocalPos(si) {
      var _a;
      const n = LEVELS2[levelIndex].stacks.length;
      const p = (_a = STACK_POS[n]) == null ? void 0 : _a[si];
      if (p) return { x: p[0], z: p[1] };
      const span = n * (CELL + GAP) - GAP;
      return { x: -span / 2 + si * (CELL + GAP) + CELL / 2, z: 0 };
    }
    function stackWorldPos(si) {
      const p = stackLocalPos(si);
      return { x: p.x + ROOM_SHIFT.x, z: p.z + ROOM_SHIFT.z };
    }
    const BAY_W = 0.6;
    const BAY_Z = 3.6;
    const BAY_D = 1.55;
    const BAY_Y = 0.45;
    const WALL = 0.22;
    const DIV = 0.1;
    const CARGO_S = 0.5;
    const truckInner = () => state.slotCount * BAY_W / 2;
    const truckHalf = () => truckInner() - DIV / 2 + WALL;
    function bayWorldPos(i) {
      const n = state.slotCount;
      const k = Math.min(i, n - 1);
      return new Laya.Vector3((k - (n - 1) / 2) * BAY_W, BAY_Y + (i >= n ? 0.5 * (i - n + 1) : 0), BAY_Z);
    }
    function buildTruckBody() {
      clearChildren(truckRoot);
      const n = state.slotCount;
      const inner = truckInner();
      const half = truckHalf();
      const wallX = inner - DIV / 2 + WALL / 2;
      const zF = BAY_Z - BAY_D / 2;
      const body = matRGB(0.62, 0.82, 0.72);
      const bodyDark = matRGB(0.42, 0.62, 0.52);
      const cream = matRGB(0.95, 0.9, 0.8);
      const pad = matRGB(0.99, 0.95, 0.86);
      const tire = matRGB(0.18, 0.18, 0.2);
      const rim = matRGB(0.75, 0.78, 0.8);
      boxPart(truckRoot, 2 * half, 0.22, BAY_D + 0.2, 0, 0.28, BAY_Z - 0.05, body);
      boxPart(truckRoot, 2 * wallX, 0.08, BAY_D, 0, 0.4, BAY_Z, cream);
      boxPart(truckRoot, WALL, 1.05, BAY_D, -wallX, 0.85, BAY_Z, body);
      boxPart(truckRoot, WALL, 1.05, BAY_D, wallX, 0.85, BAY_Z, body);
      boxPart(truckRoot, 2 * half, 1.05, WALL, 0, 0.85, zF - WALL / 2, body);
      boxPart(truckRoot, 1.6, 0.85, 0.85, 0, 0.85, zF - 0.68, bodyDark);
      boxPart(truckRoot, 1.2, 0.35, 0.12, 0, 1.15, zF - 1.03, cream);
      boxPart(truckRoot, 2 * half + 0.05, 0.12, 0.18, 0, 1.4, zF - 0.03, bodyDark);
      boxPart(truckRoot, 0.18, 0.12, BAY_D + 0.05, -wallX, 1.4, BAY_Z - 0.05, bodyDark);
      boxPart(truckRoot, 0.18, 0.12, BAY_D + 0.05, wallX, 1.4, BAY_Z - 0.05, bodyDark);
      for (let i = 1; i < n; i++) boxPart(truckRoot, DIV, 0.9, BAY_D - 0.15, (i - n / 2) * BAY_W, 0.85, BAY_Z, bodyDark);
      for (let i = 0; i < n; i++) boxPart(truckRoot, BAY_W - DIV - 0.08, 0.02, BAY_D - 0.25, bayWorldPos(i).x, BAY_Y - 0.01, BAY_Z, pad);
      const wheel = (x, z) => {
        const w = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createCylinder(0.22, 0.18, 10));
        w.meshRenderer.sharedMaterial = tire;
        w.transform.localPosition = new Laya.Vector3(x, 0.2, z);
        w.transform.localRotationEuler = new Laya.Vector3(0, 0, 90);
        truckRoot.addChild(w);
        const hub = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createCylinder(0.1, 0.2, 8));
        hub.meshRenderer.sharedMaterial = rim;
        hub.transform.localPosition = new Laya.Vector3(x, 0.2, z);
        hub.transform.localRotationEuler = new Laya.Vector3(0, 0, 90);
        truckRoot.addChild(hub);
      };
      const wx = half - 0.45;
      wheel(-wx, zF + 0.25);
      wheel(wx, zF + 0.25);
      wheel(-wx, zF + BAY_D - 0.3);
      wheel(wx, zF + BAY_D - 0.3);
    }
    function logBayAlign(i) {
      const n = state.slotCount;
      const e = cargo[i];
      if (!(e == null ? void 0 : e.mesh) || e.mesh.destroyed || i >= n) return;
      const l = i === 0 ? -(truckInner() - DIV / 2) : (i - n / 2) * BAY_W + DIV / 2;
      const r = i === n - 1 ? truckInner() - DIV / 2 : (i + 1 - n / 2) * BAY_W - DIV / 2;
      const cx = (l + r) / 2;
      const cz = (BAY_Z - BAY_D / 2 + BAY_Z + BAY_D / 2) / 2;
      const v = e.mesh.transform.position;
      console.log(
        "RR_BAY_ALIGN",
        i,
        e.c,
        "visual",
        `(${v.x.toFixed(3)},${v.z.toFixed(3)})`,
        "cell",
        `(${cx.toFixed(3)},${cz.toFixed(3)})`,
        "dx",
        (v.x - cx).toFixed(3),
        "dz",
        (v.z - cz).toFixed(3),
        "yaw",
        camYaw.toFixed(1),
        "pitch",
        camPitch.toFixed(1)
      );
    }
    function placeCargo() {
      cargo.forEach((e, i) => {
        if (!e.mesh || e.mesh.destroyed) return;
        const p = bayWorldPos(i);
        const tr = e.mesh.transform;
        if (Math.abs(tr.localPositionX - p.x) < 1e-3 && Math.abs(tr.localPositionY - p.y) < 1e-3) return;
        const gen = animGen;
        Laya.Tween.killAll(tr, false);
        Laya.Tween.create(tr).to("localPositionX", p.x).to("localPositionY", p.y).to("localPositionZ", p.z).duration(200 * SLOW).then(() => gen === animGen && logBayAlign(cargo.indexOf(e)));
      });
    }
    function land(e) {
      const i = cargo.indexOf(e);
      if (i < 0 || e.mesh) return;
      const m = makeFurniture(e.c, false, false);
      m.transform.localScale = new Laya.Vector3(CARGO_S, CARGO_S, CARGO_S);
      m.transform.localPosition = bayWorldPos(i);
      truckRoot.addChild(m);
      e.mesh = m;
      logBayAlign(i);
      tryPack(e.pack);
      renderUI();
    }
    function tryPack(id) {
      const g = id ? cargo.filter((x) => x.pack === id) : [];
      if (g.length !== 3 || g.some((x) => !x.mesh)) return;
      const gen = animGen;
      packing++;
      console.log("RR_PACK", g[0].c, "slots", g.map((x) => cargo.indexOf(x)).join(","));
      const mid = g[1].mesh.transform.position.clone();
      for (const x of g) {
        Laya.Tween.killAll(x.mesh.transform, false);
        Laya.Tween.create(x.mesh.transform).to("localPositionX", mid.x).to("localPositionY", mid.y + 0.25).to("localPositionZ", mid.z).to("localScaleX", 0.3).to("localScaleY", 0.3).to("localScaleZ", 0.3).duration(260 * SLOW);
      }
      Laya.timer.once(260 * SLOW, null, () => {
        if (gen !== animGen) return;
        for (const x of g) x.mesh.destroy();
        cargo = cargo.filter((x) => !g.includes(x));
        if (levelIndex === 0 && g[0].c === "红") l1RedPacked = true;
        const box = new Laya.Sprite3D("pack");
        boxPart(box, 0.62, 0.5, 0.62, 0, 0.25, 0, matRGB(0.84, 0.66, 0.42));
        boxPart(box, 0.64, 0.1, 0.2, 0, 0.42, 0, mat(g[0].c, 1.1));
        box.transform.localPosition = new Laya.Vector3(mid.x, mid.y + 0.1, mid.z);
        flyRoot.addChild(box);
        spawnPickupPuff(mid.x, mid.y, mid.z);
        const tr = box.transform;
        Laya.Tween.create(tr).to("localPositionY", mid.y + 0.9).duration(180 * SLOW).then(() => {
          Laya.Tween.create(tr).to("localPositionY", mid.y + 4.5).to("localPositionZ", mid.z - 2.5).to("localScaleX", 0.35).to("localScaleY", 0.35).to("localScaleZ", 0.35).duration(420 * SLOW).then(() => {
            if (!box.destroyed) box.destroy();
            if (gen !== animGen) return;
            packing--;
            renderUI();
          });
        });
        placeCargo();
        renderUI();
      });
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
      const lv = LEVELS2[levelIndex];
      const floorW = 6.16;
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
        if (stack.length === 0 && !cleaned[si] && ((_a = LEVELS2[levelIndex].stacks[si]) == null ? void 0 : _a.length)) {
          cleaned[si] = true;
          flashCells.push(si);
        }
        if (!cleaned[si]) return;
        const { x, z } = stackLocalPos(si);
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
        const { x, z } = stackLocalPos(si);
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
      const maxH = Math.max(...lv.stacks.map((s) => s.length), 1);
      camBaseSize = Math.max(9.6, 7.6 + lv.stacks.length * 0.28 + maxH * 0.42);
      towerTops = lv.stacks.map((st, si) => {
        const p = stackWorldPos(si);
        return new Laya.Vector3(p.x, stackBaseY(st, st.length) * 1.05, p.z);
      });
      applyCamView();
    }
    function pulseTop(mesh) {
      const t = mesh.transform;
      const sx = t.localScaleX || 1;
      Laya.Tween.create(t).to("localScaleX", sx * 1.12).to("localScaleY", sx * 1.12).to("localScaleZ", sx * 1.12).duration(120).then(() => {
        Laya.Tween.create(t).to("localScaleX", sx).to("localScaleY", sx).to("localScaleZ", sx).duration(160);
      });
    }
    const rigs = [];
    const rigOfTr = /* @__PURE__ */ new Map();
    function makeMover() {
      const root = MOVER_RES.create();
      root.name = "mover";
      let an = null;
      let sock = null;
      const walkTree = (n) => {
        if (!an) an = n.getComponent(Laya.Animator);
        if (n.name === "hand_socket") sock = n;
        for (let i = 0; i < n.numChildren; i++) walkTree(n.getChildAt(i));
      };
      walkTree(root);
      if (!an || !sock) throw new Error("mover.glb: Animator or hand_socket missing");
      const layer = an.getControllerLayer();
      for (const c of ["lift", "drop"]) layer.getAnimatorState(c).clip.islooping = false;
      const rig = { an, sock, clip: "", carrying: false };
      rigs.push(rig);
      rigOfTr.set(root.transform, rig);
      return root;
    }
    const LIFT_SP = 2;
    const DROP_SP = 2;
    const LIFT_HANG = 200, LIFT_END = 375, DROP_HANG = 165;
    const WALK_V = 1.6;
    function playClip(r, clip, speed = 1) {
      r.an.speed = speed;
      if (r.clip === clip && clip !== "lift" && clip !== "drop") return;
      r.clip = clip;
      if (clip === "lift" || clip === "drop") r.an.play(clip);
      else r.an.crossFade(clip, 0.1);
    }
    function truckHome(side) {
      const x = truckHalf() + 0.32;
      const spots = [[-x, 3.3], [-x, 4.15], [x, 3.3], [x, 4.15]];
      const p = spots[side] || spots[0];
      return new Laya.Vector3(p[0], 0, p[1]);
    }
    function faceToward(tr, x, z) {
      tr.localRotationEulerY = Math.atan2(x - tr.localPositionX, z - tr.localPositionZ) * (180 / Math.PI);
    }
    function tweenXZ(tr, x, z, ms, then) {
      faceToward(tr, x, z);
      const rig = rigOfTr.get(tr);
      if (rig) {
        const v = Math.hypot(x - tr.localPositionX, z - tr.localPositionZ) / (ms * SLOW / 1e3);
        playClip(rig, rig.carrying ? "carry_walk" : "walk", Math.min(3, Math.max(0.8, v / WALK_V)));
      }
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
      while (crewRoot.numChildren < CREW_N) crewRoot.addChild(makeMover());
      const crew = [];
      for (let i = 0; i < CREW_N; i++) {
        const m = crewRoot.getChildAt(i);
        if (!crewBusyFlags[i]) {
          m.transform.localPosition = truckHome(i);
          m.transform.localRotationEulerY = 0;
          rigs[i].carrying = false;
          playClip(rigs[i], "idle");
        }
        crew.push(m);
      }
      return crew;
    }
    function carryOne(mesh, si, e, done, moverIdx) {
      const mover = ensureCrew()[moverIdx];
      const home = truckHome(moverIdx);
      const gen = animGen;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        rigs[moverIdx].carrying = false;
        playClip(rigs[moverIdx], "idle");
        crewBusyFlags[moverIdx] = false;
        logCrew();
        heldMeshes.delete(mesh);
        done();
      };
      const live = () => gen === animGen;
      const { x, z } = stackWorldPos(si);
      const door = new Laya.Vector3(doorPos.x, 0, doorPos.z);
      const pile = new Laya.Vector3(x - 0.2, 0, z + 0.25);
      const bayNow = () => bayWorldPos(Math.max(0, cargo.indexOf(e)));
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
        playClip(rigs[moverIdx], "idle");
        (stackPickupWait[si] || (stackPickupWait[si] = [])).push(afterArrive);
      };
      tweenXZ(mtr, door.x, door.z, 180, () => {
        tweenXZ(mtr, firstStop.x, firstStop.z, 220, afterArrive);
      });
      const pickup = () => {
        console.log("RR_PICKUP", moverIdx, si, Math.round(Laya.timer.currTimer));
        const rig = rigs[moverIdx];
        mtr.localRotationEulerY = Math.atan2(x - mtr.localPositionX, z - mtr.localPositionZ) * (180 / Math.PI);
        playClip(rig, "lift", LIFT_SP / SLOW);
        Laya.timer.once(LIFT_HANG * SLOW, null, () => {
          if (!live()) return;
          spawnPickupPuff(x, Math.max(0.3, worldP.y * 0.5), z);
          rig.carrying = true;
          if (!mesh.destroyed) {
            mesh.removeSelf();
            rig.sock.addChild(mesh);
            mesh.transform.localPosition = new Laya.Vector3(0, 0, 0);
            mesh.transform.localRotationEuler = new Laya.Vector3(0, 0, 0);
            mesh.transform.localScale = new Laya.Vector3(0.45, 0.45, 0.45);
            const hp = mesh.transform.position;
            console.log("RR_HANG", moverIdx, "mesh@socket", hp.x.toFixed(2), hp.y.toFixed(2), hp.z.toFixed(2));
          }
          Laya.timer.once((LIFT_END - LIFT_HANG) * SLOW, null, () => {
            if (!live()) return;
            tweenXZ(mtr, door.x, door.z, 200, () => {
              releaseStack();
              console.log("RR_RELEASE", moverIdx, si, Math.round(Laya.timer.currTimer));
              tweenXZ(mtr, bayNow().x, BAY_Z - 0.45, 220, () => {
                const b0 = bayNow();
                mtr.localRotationEulerY = Math.atan2(b0.x - mtr.localPositionX, b0.z - mtr.localPositionZ) * (180 / Math.PI);
                playClip(rig, "drop", DROP_SP / SLOW);
                Laya.timer.once(DROP_HANG * SLOW, null, () => {
                  if (!live()) return;
                  rig.carrying = false;
                  const bay = bayNow();
                  const handWorld = mesh.destroyed ? bay.clone() : mesh.transform.position.clone();
                  if (!mesh.destroyed) {
                    mesh.removeSelf();
                    flyRoot.addChild(mesh);
                    mesh.transform.position = handWorld;
                  }
                  if (mesh.destroyed) {
                    releaseStack();
                    land(e);
                    tweenXZ(mtr, home.x, home.z, 240, () => {
                      finish();
                    });
                    return;
                  }
                  const tr = mesh.transform;
                  Laya.Tween.create(tr).to("localPositionX", bay.x).to("localPositionY", bay.y + 0.12).to("localPositionZ", bay.z).to("localScaleX", CARGO_S * 1.1).to("localScaleY", CARGO_S * 1.1).to("localScaleZ", CARGO_S * 1.1).duration(160 * SLOW).then(() => {
                    if (!live()) return;
                    Laya.Tween.create(tr).to("localPositionY", bay.y).to("localScaleX", CARGO_S).to("localScaleY", CARGO_S * 0.9).to("localScaleZ", CARGO_S).duration(80 * SLOW).then(() => {
                      if (!live()) return;
                      if (!mesh.destroyed) {
                        mesh.removeSelf();
                        mesh.destroy();
                      }
                      land(e);
                      tweenXZ(mtr, home.x, home.z, 240, () => {
                        mtr.localRotationEulerY = 0;
                        finish();
                      });
                    });
                  });
                });
              });
            });
          });
        });
      };
    }
    function spawnClearFx(si) {
      const { x, z } = stackLocalPos(si);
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
    function onStackClick(si, bi) {
      var _a, _b;
      if (state.status !== "playing") return;
      const st = state.stacks[si];
      if (!st || bi !== st.length - 1) {
        console.log("RR_BURIED", si, bi);
        if (levelIndex === 1 && !buriedHintShown) {
          buriedHintShown = true;
          showBubble(COPY.L2_BURIED, 2200);
        } else flash(COPY.BURIED, 800);
        renderUI();
        return;
      }
      const moverIdx = idleMover();
      if (moverIdx < 0) {
        console.log("RR_BUSY_REJECT");
        flash("搬工还在路上", 700);
        renderUI();
        return;
      }
      const mesh = (_a = stackMeshes[si]) == null ? void 0 : _a[bi];
      const r = clickStack(state, si, bi);
      if (!r) return;
      const e = { c: r.color, mesh: null, pack: 0 };
      cargo.push(e);
      if (r.packed) {
        e.pack = ++packSeq;
        cargo.filter((x) => x.c === r.color && !x.pack).forEach((x) => x.pack = e.pack);
      }
      console.log("RR_CLICK", si, r.color, r.packed ? "PACK" : "-", `car ${state.car.length}/${state.slotCount}`, state.status);
      if (state.status === "lost") {
        lostAt = Date.now();
        const gen = animGen;
        Laya.timer.once(2500, null, () => gen === animGen && renderUI());
      }
      crewBusyFlags[moverIdx] = true;
      logCrew();
      if (mesh) heldMeshes.add(mesh);
      rebuildRoom(true);
      const top = (_b = stackMeshes[si]) == null ? void 0 : _b[st.length - 1];
      if (top) pulseTop(top);
      if (flashCells.length) {
        flashCells.forEach((i) => spawnClearFx(i));
        flashCells = [];
        const gen = animGen;
        Laya.timer.once(1100, null, () => gen === animGen && rebuildRoom(true));
      }
      if (mesh) carryOne(mesh, si, e, () => renderUI(), moverIdx);
      else {
        crewBusyFlags[moverIdx] = false;
        logCrew();
        land(e);
      }
      renderUI();
    }
    const _pv = new Laya.Vector4();
    function itemScreen(si, bi) {
      var _a, _b;
      const m = (_a = stackMeshes[si]) == null ? void 0 : _a[bi];
      if (!m || m.destroyed) return null;
      const p = m.transform.position.clone();
      p.y += ((_b = FURN_TOP[state.stacks[si][bi]]) != null ? _b : 0.6) * 0.5;
      camera.worldToViewportPoint(p, _pv);
      return _pv.clone();
    }
    function pickAt(x, y) {
      const ppu = scene.height / camera.orthographicVerticalSize;
      let best = null;
      let bd = 0.55 * ppu;
      state.stacks.forEach((st, si) => st.forEach((_, bi) => {
        const v = itemScreen(si, bi);
        const d = v ? Math.hypot(v.x - x, v.y - y) : Infinity;
        if (d < bd) {
          bd = d;
          best = [si, bi];
        }
      }));
      return best;
    }
    function flash(msg, ms) {
      flashMsg = msg;
      flashUntil = Date.now() + ms;
    }
    const VIEW_TOP = 130;
    const VIEW_BOTTOM_RATIO = 0.72;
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
      if (levelIndex === 0) {
        bubbleTx.text = COPY.L1_STEP[l1RedPacked ? 2 : cargo.some((e) => e.c === "红") ? 1 : 0];
        bubble.visible = true;
        bubbleUntil = 0;
      } else if (bubbleUntil && Date.now() >= bubbleUntil) bubble.visible = false;
      if (!bubble.visible) return;
      const bw = Math.min(w - 60, bubbleTx.textWidth + 64);
      const bh = 70;
      bubble.graphics.clear();
      bubble.graphics.drawRoundRect(0, 0, bw, bh, 28, 28, 28, 28, "#fff6e4", "#c9a56a", 3);
      bubble.size(bw, bh);
      bubble.x = (w - bw) / 2;
      bubble.y = 150;
      bubbleTx.width = bw;
      bubbleTx.height = bh;
      bubbleTx.valign = "middle";
    }
    const STAR = [0, -14, 4, -4, 14, -4, 6, 2, 9, 14, 0, 7, -9, 14, -6, 2, -14, -4, -4, -4];
    function drawStars(g, x0, y, lit2, k, step) {
      for (let i = 0; i < 3; i++)
        g.drawPoly(x0 + i * step, y, STAR.map((v) => v * k), i < lit2 ? "#ffd56a" : "#5a6570", "#222", 1 + k);
    }
    function renderUI() {
      var _a;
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
      const nStars = starsOf(state, LEVELS2[levelIndex]);
      const stars = new Laya.Sprite();
      drawStars(stars.graphics, 16, 16, nStars, 1, 40);
      stars.x = w / 2 - 56;
      stars.y = 48;
      hud.addChild(stars);
      const nameTx = makeText((_a = LEVEL_TITLE[levelIndex]) != null ? _a : "", 22, "#f0e6d8");
      nameTx.width = w;
      nameTx.y = 85;
      hud.addChild(nameTx);
      ruleTx.visible = levelIndex === 0 && state.status === "playing";
      ruleTx.width = w;
      ruleTx.y = 114;
      overlay.removeChildren();
      overlay.graphics.clear();
      const n = state.car.length;
      if (state.status === "playing" && renderUI._lastFill !== n) {
        renderUI._lastFill = n;
        console.log("RR_TRUCK", n);
      }
      status.text = COPY.STATUS_TRUCK(n, state.slotCount) + (flashMsg && Date.now() < flashUntil ? " · " + flashMsg : "");
      status.visible = state.status === "playing";
      status.width = w;
      status.y = Math.floor(h * VIEW_BOTTOM_RATIO) + 14;
      const endReady = state.status === "won" ? !crewBusyAny() && packing === 0 : state.status === "lost" ? cargo.every((e) => e.mesh) || Date.now() - lostAt >= 2500 : false;
      btnNext.visible = levelIndex < LEVELS2.length - 1 && state.status === "won" && endReady;
      btnRestart.visible = !btnNext.visible && !(levelIndex === 0 && state.status === "playing" && !l1EverLost) && (state.status === "playing" || endReady);
      btnRestart.x = w / 2 - 105;
      btnRestart.y = h - 100;
      btnNext.x = w / 2 - 105;
      btnNext.y = h - 100;
      ui.setChildIndex(btnRestart, ui.numChildren - 1);
      ui.setChildIndex(btnNext, ui.numChildren - 1);
      banner.visible = endReady;
      banner.mouseEnabled = false;
      if (state.status === "won") banner.text = WIN_COPY[levelIndex];
      else if (state.status === "lost") banner.text = LOSE_COPY[levelIndex];
      banner.width = w;
      banner.y = Math.floor(h * 0.3);
      banner.color = state.status === "lost" ? "#ff6b6b" : "#2ecc71";
      banner.stroke = 6;
      banner.strokeColor = "#111111";
      if (endReady) {
        const starH = state.status === "won" ? 96 : 0;
        overlay.graphics.drawRoundRect(24, banner.y - 36 - starH, w - 48, banner.textHeight + 72 + starH, 32, 32, 32, 32, "rgba(20,24,32,0.55)", null, 0);
        if (starH) drawStars(overlay.graphics, w / 2 - 100, banner.y - 36 - starH / 2 + 18, nStars, 3, 100);
        if (renderUI._endLogged !== state.status + levelIndex) {
          renderUI._endLogged = state.status + levelIndex;
          console.log(
            "RR_END",
            state.status,
            "inflight",
            cargo.filter((e) => !e.mesh).length,
            state.status === "lost" ? "waited " + (Date.now() - lostAt) : `stars ${nStars} peak ${state.peak}/${LEVELS2[levelIndex].star3MaxPeak} items ${state.itemUses}`
          );
        }
      } else renderUI._endLogged = "";
      ui.setChildIndex(overlay, ui.getChildIndex(banner));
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
    let towerTops = [];
    let camYaw = 0;
    let camPitch = 0;
    const PITCH_MAX = 15;
    const ZOOM_Q = Number(new URLSearchParams(location.search).get("zoom"));
    let camZoom = ZOOM_Q > 0 ? Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, ZOOM_Q)) : 1;
    let camResetTween = false;
    const NEED_W = 7.3;
    const YAW_FIT = 0.3;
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
      const yawFit = 1 + YAW_FIT * (Math.abs(camYaw) / YAW_MAX);
      const aspect = W() / Math.max(220, H() * VIEW_BOTTOM_RATIO - VIEW_TOP);
      const size = Math.max(camBaseSize, NEED_W / aspect) / camZoom * pitchFit * yawFit;
      camera.orthographicVerticalSize = size;
      const pos = camera.transform.position.clone();
      const f = new Laya.Vector3(CAM_LOOK.x - pos.x, CAM_LOOK.y - pos.y, CAM_LOOK.z - pos.z);
      Laya.Vector3.normalize(f, f);
      const r = new Laya.Vector3();
      Laya.Vector3.cross(f, new Laya.Vector3(0, 1, 0), r);
      Laya.Vector3.normalize(r, r);
      const u = new Laya.Vector3();
      Laya.Vector3.cross(r, f, u);
      let top = -Infinity;
      for (const t of towerTops) top = Math.max(top, (t.x - CAM_LOOK.x) * u.x + (t.y - CAM_LOOK.y) * u.y + (t.z - CAM_LOOK.z) * u.z);
      const lift = Math.max(0, top + 0.35 - size / 2);
      if (lift > 0) camera.transform.position = new Laya.Vector3(pos.x + u.x * lift, pos.y + u.y * lift, pos.z + u.z * lift);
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
          const hit = pickAt(e.stageX, e.stageY);
          if (hit) {
            lastTapT = 0;
            onStackClick(hit[0], hit[1]);
            return;
          }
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
    globalThis.__rr = {
      items: () => state.stacks.map((st, si) => st.map((c, bi) => {
        const v = itemScreen(si, bi);
        return v && { si, bi, c, x: Math.round(v.x), y: Math.round(v.y) };
      })),
      state: () => JSON.parse(JSON.stringify(state)),
      cargo: () => cargo.map((e) => [e.c, !!e.mesh, e.pack]),
      cam: () => [camYaw, camPitch, camZoom, camera.orthographicVerticalSize],
      level: () => levelIndex,
      stage: () => [W(), H()]
    };
    buildTruckBody();
    rebuildRoom(true);
    ensureCrew();
    renderUI();
  }
  window.$_main_ = () => bootMover();
})();
