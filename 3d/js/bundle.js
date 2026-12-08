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
  var BOX = 0.9;
  var GAP = 0.15;
  var LIFT = 0.18;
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
    const scene = new Laya.Scene3D();
    scene.name = "Room3D";
    Laya.stage.addChild(scene);
    const camera = new Laya.Camera(0, 0.1, 100);
    camera.orthographic = true;
    camera.orthographicVerticalSize = 9;
    camera.clearFlag = Laya.CameraClearFlags.SolidColor;
    camera.clearColor = new Laya.Color(0.173, 0.243, 0.314, 1);
    scene.addChild(camera);
    camera.transform.position = new Laya.Vector3(6.5, 9.5, 6.5);
    camera.transform.lookAt(new Laya.Vector3(0, 0.8, 0), new Laya.Vector3(0, 1, 0));
    scene.ambientColor = new Laya.Color(0.55, 0.55, 0.6);
    const lightNode = new Laya.Sprite3D("dirLight");
    const light = lightNode.addComponent(Laya.DirectionLightCom);
    light.color = new Laya.Color(1, 1, 1);
    light.intensity = 0.85;
    lightNode.transform.localRotationEuler = new Laya.Vector3(-40, 40, 0);
    scene.addChild(lightNode);
    const roomRoot = new Laya.Sprite3D("room");
    scene.addChild(roomRoot);
    const flyRoot = new Laya.Sprite3D("fly");
    scene.addChild(flyRoot);
    const ui = new Laya.Sprite();
    ui.name = "UI";
    ui.mouseThrough = false;
    Laya.stage.addChild(ui);
    const title = makeText("软软整理", 40, "#ffffff");
    const subtitle = makeText("", 22, "#dddddd");
    const hint = makeText("点托盘最前面的颜色 → 进货车槽；能搬走就自动清槽", 18, "#bbbbbb");
    const status = makeText("", 26, "#ffffff");
    const banner = makeText("", 48, "#ffffff");
    banner.bold = true;
    banner.leading = 12;
    ui.addChild(title);
    ui.addChild(subtitle);
    ui.addChild(hint);
    ui.addChild(status);
    ui.addChild(banner);
    const slotLayer = new Laya.Sprite();
    const trayLayer = new Laya.Sprite();
    const overlay = new Laya.Sprite();
    ui.addChild(slotLayer);
    ui.addChild(trayLayer);
    ui.addChild(overlay);
    const btnRestart = makeButton("重来", () => {
      if (animating) return;
      Laya.Tween.killAll(flyRoot, false);
      clearChildren(flyRoot);
      state = cloneLevel(LEVELS[levelIndex]);
      flashMsg = "";
      rebuildRoom(true);
      renderUI();
    });
    const btnNext = makeButton("下一关", () => {
      if (animating) return;
      if (levelIndex < LEVELS.length - 1) {
        levelIndex++;
        state = cloneLevel(LEVELS[levelIndex]);
        flashMsg = "";
        rebuildRoom(true);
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
    function makeBlock2D(color, w, h, label, dim) {
      const sp = new Laya.Sprite();
      const hex = rgbToHex(COLOR_RGB[color] || [0.6, 0.6, 0.6]);
      sp.graphics.drawRect(0, 0, w, h, hex, dim ? "#666666" : "#111111", dim ? 1 : 3);
      const tx = new Laya.Text();
      tx.text = label || color;
      tx.fontSize = Math.min(28, Math.floor(h * 0.45));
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
    function rgbToHex(rgb) {
      const c = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
      return `#${c(rgb[0])}${c(rgb[1])}${c(rgb[2])}`;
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
    function makeCube(color, dim, freeTop) {
      const mesh = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(BOX, BOX, BOX), "cube");
      const mat = new Laya.UnlitMaterial();
      mat.albedoColor = tint(color, dim ? 0.3 : freeTop ? 1.12 : 0.78);
      mesh.meshRenderer.sharedMaterial = mat;
      if (freeTop) {
        mesh.transform.localScale = new Laya.Vector3(1.1, 1.1, 1.1);
        const ring = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(BOX * 1.25, 0.06, BOX * 1.25));
        const rm = new Laya.UnlitMaterial();
        rm.albedoColor = new Laya.Color(1, 1, 1, 1);
        ring.meshRenderer.sharedMaterial = rm;
        ring.transform.localPosition = new Laya.Vector3(0, -BOX / 2 - 0.02, 0);
        mesh.addChild(ring);
      }
      return mesh;
    }
    function stackWorldX(si, n) {
      const span = n * (BOX + GAP) - GAP;
      return -span / 2 + si * (BOX + GAP) + BOX / 2;
    }
    function rebuildRoom(hard) {
      clearChildren(roomRoot);
      stackMeshes = [];
      const stacks = state.stacks;
      const n = Math.max(stacks.length, 1);
      const floorW = Math.max(4, n * (BOX + GAP) + 1.5);
      const floorD = 4.2;
      const floor = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(floorW, 0.08, floorD));
      const floorMat = new Laya.UnlitMaterial();
      floorMat.albedoColor = new Laya.Color(0.22, 0.27, 0.31, 1);
      floor.meshRenderer.sharedMaterial = floorMat;
      floor.transform.localPosition = new Laya.Vector3(0, -0.04, 0);
      roomRoot.addChild(floor);
      const wallMat = new Laya.UnlitMaterial();
      wallMat.albedoColor = new Laya.Color(0.55, 0.6, 0.64, 1);
      const wallB = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(floorW + 0.12, 2.2, 0.1));
      wallB.meshRenderer.sharedMaterial = wallMat;
      wallB.transform.localPosition = new Laya.Vector3(0, 1.1, -floorD / 2);
      roomRoot.addChild(wallB);
      const wallL = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(0.1, 2.2, floorD));
      wallL.meshRenderer.sharedMaterial = wallMat;
      wallL.transform.localPosition = new Laya.Vector3(-floorW / 2, 1.1, 0);
      roomRoot.addChild(wallL);
      stacks.forEach((stack, si) => {
        const col = [];
        const x = stackWorldX(si, n);
        stack.forEach((c, bi) => {
          const isTop = bi === stack.length - 1;
          const cube = makeCube(c, !isTop, isTop);
          const y = bi * (BOX + 0.04) + BOX / 2 + (isTop ? LIFT : 0);
          cube.transform.localPosition = new Laya.Vector3(x, y, 0);
          roomRoot.addChild(cube);
          col.push(cube);
        });
        stackMeshes.push(col);
      });
      camera.orthographicVerticalSize = Math.max(6.8, 5 + n * 0.5);
    }
    function pulseTop(mesh) {
      const t = mesh.transform;
      const sx = t.localScaleX;
      Laya.Tween.create(t).to("localScaleX", sx * 1.12).to("localScaleY", sx * 1.12).to("localScaleZ", sx * 1.12).duration(120).then(() => {
        Laya.Tween.create(t).to("localScaleX", sx).to("localScaleY", sx).to("localScaleZ", sx).duration(160);
      });
      const mat = mesh.meshRenderer.sharedMaterial;
      if (mat) {
        const c = mat.albedoColor;
        mat.albedoColor = new Laya.Color(Math.min(1, c.r * 1.3), Math.min(1, c.g * 1.3), Math.min(1, c.b * 1.3), 1);
      }
    }
    function animateRemovals(beforeStacks, beforeMeshes, done) {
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
      rem.forEach((r, idx) => {
        const mesh = r.mesh;
        const p = mesh.transform.position.clone();
        mesh.removeSelf();
        flyRoot.addChild(mesh);
        mesh.transform.position = p;
        const delay = idx * 40;
        const targetX = (r.si - (beforeStacks.length - 1) / 2) * 0.8;
        const targetZ = 3.8;
        Laya.timer.once(delay, null, () => {
          const tr = mesh.transform;
          Laya.Tween.create(tr).to("localPositionY", tr.localPositionY + 0.7).duration(140).then(() => {
            Laya.Tween.create(tr).to("localPositionX", targetX).to("localPositionY", 1.2).to("localPositionZ", targetZ).to("localScaleX", 0.15).to("localScaleY", 0.15).to("localScaleZ", 0.15).duration(280).then(() => {
              mesh.removeSelf();
              mesh.destroy();
              left--;
              if (left <= 0) done();
            });
          });
        });
      });
    }
    function onTrayClick(col) {
      if (animating || state.status !== "playing") return;
      const beforeSlots = state.slots.join(",");
      const beforeStacks = state.stacks.map((s) => s.slice());
      const beforeMeshes = stackMeshes;
      const beforeTopList = freeTops(state);
      const ok = clickTray(state, col);
      if (!ok) {
        flash("槽位满了或这列空了", 800);
        renderUI();
        return;
      }
      const stacksChanged = beforeStacks.some((s, i) => s.length !== (state.stacks[i] || []).length);
      if (!stacksChanged) {
        if (state.slots.join(",") !== beforeSlots) flash("进槽了", 400);
        renderUI();
        return;
      }
      animating = true;
      renderUI();
      animateRemovals(beforeStacks, beforeMeshes, () => {
        rebuildRoom(true);
        state.stacks.forEach((stack, si) => {
          if (stack.length === 0) return;
          const wasLen = beforeStacks[si] ? beforeStacks[si].length : 0;
          if (stack.length < wasLen) {
            const mesh = stackMeshes[si][stack.length - 1];
            if (mesh) pulseTop(mesh);
          }
        });
        animating = false;
        renderUI();
        void beforeTopList;
      });
    }
    function flash(msg, ms) {
      flashMsg = msg;
      flashUntil = Date.now() + ms;
    }
    const VIEW_TOP = 160;
    const VIEW_BOTTOM_RATIO = 0.52;
    const VIEW_BOTTOM_GAP = 40;
    function layoutScene3D() {
      const w = W();
      const h = H();
      const top = VIEW_TOP;
      const bottom = Math.floor(h * VIEW_BOTTOM_RATIO) - VIEW_BOTTOM_GAP;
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
      title.y = 20;
      subtitle.text = LEVELS[levelIndex].name + "（3D 灰盒）";
      subtitle.width = w;
      subtitle.y = 68;
      hint.width = w - 40;
      hint.x = 20;
      hint.y = 104;
      hint.wordWrap = true;
      slotLayer.removeChildren();
      trayLayer.removeChildren();
      overlay.removeChildren();
      const slotY = Math.floor(h * 0.52);
      const slotLabel = makeText("货车 · 5 槽", 20, "#aaaaaa");
      slotLabel.width = w;
      slotLabel.y = slotY - 30;
      slotLayer.addChild(slotLabel);
      const slotW = Math.min(72, (w - 50) / 5 - 8);
      const slotStartX = (w - (slotW + 8) * 5 + 8) / 2;
      for (let i = 0; i < state.slots.length; i++) {
        const x = slotStartX + i * (slotW + 8);
        const frame = new Laya.Sprite();
        frame.graphics.drawRect(0, 0, slotW, 72, "#1a1a1a", "#ffffff", 2);
        frame.x = x;
        frame.y = slotY;
        slotLayer.addChild(frame);
        const c = state.slots[i];
        if (c) {
          const blk = makeBlock2D(c, slotW - 8, 64);
          blk.x = x + 4;
          blk.y = slotY + 4;
          slotLayer.addChild(blk);
        } else {
          const tx = makeText(String(i + 1), 22, "#666666");
          tx.width = slotW;
          tx.x = x;
          tx.y = slotY + 22;
          slotLayer.addChild(tx);
        }
      }
      const trayY = Math.floor(h * 0.68);
      const trayLabel = makeText("托盘（只点每列最前）", 20, "#aaaaaa");
      trayLabel.width = w;
      trayLabel.y = trayY - 30;
      trayLayer.addChild(trayLabel);
      const cols = state.tray.length;
      const cardW = Math.min(110, (w - 30) / cols - 14);
      const cardH = 96;
      const trayStart = (w - (cardW + 14) * cols + 14) / 2;
      state.tray.forEach((col, ci) => {
        const x = trayStart + ci * (cardW + 14);
        for (let ri = col.length - 1; ri >= 0; ri--) {
          const c = col[ri];
          const y = trayY + ri * 22;
          const isFront = ri === 0;
          const blk = makeBlock2D(c, cardW, cardH, isFront ? c : "", !isFront);
          blk.x = x;
          blk.y = y;
          blk.alpha = isFront ? 1 : 0.55;
          if (isFront && state.status === "playing" && !animating) {
            blk.mouseEnabled = true;
            blk.on(Laya.Event.CLICK, null, () => onTrayClick(ci));
            blk.graphics.drawRect(-8, -8, cardW + 16, cardH + 16, null, "#111111", 4);
            blk.graphics.drawRect(-4, -4, cardW + 8, cardH + 8, null, "#ffffff", 7);
          }
          trayLayer.addChild(blk);
        }
        if (col.length === 0) {
          const empty = new Laya.Sprite();
          empty.graphics.drawRect(0, 0, cardW, cardH, "#222222", "#444444", 1);
          empty.x = x;
          empty.y = trayY;
          trayLayer.addChild(empty);
        }
      });
      btnRestart.x = w / 2 - 215;
      btnRestart.y = h - 120;
      btnNext.x = w / 2 + 15;
      btnNext.y = h - 120;
      btnNext.visible = levelIndex < LEVELS.length - 1 && state.status === "won";
      status.text = "进行中" + (flashMsg && Date.now() < flashUntil ? " · " + flashMsg : "");
      status.visible = state.status === "playing";
      status.width = w;
      status.y = slotY + 86;
      banner.visible = state.status !== "playing";
      if (state.status === "won") {
        banner.text = levelIndex < LEVELS.length - 1 ? "过关！\n房间搬空了，点「下一关」" : "全部过关！\n房间都搬空了";
      } else if (state.status === "lost") {
        banner.text = "失败 ✗\n货车 5 个槽都堵死了\n点「重来」再试";
      }
      banner.width = w;
      banner.y = Math.floor(h * 0.3);
      banner.color = state.status === "lost" ? "#ff6b6b" : "#2ecc71";
      banner.stroke = 6;
      banner.strokeColor = "#111111";
      if (state.status !== "playing") {
        const mask = new Laya.Sprite();
        mask.graphics.drawRect(0, trayY - 10, w, 200, "rgba(0,0,0,0.35)");
        overlay.addChild(mask);
      }
    }
    Laya.stage.on(Laya.Event.RESIZE, null, () => {
      layoutScene3D();
      renderUI();
    });
    rebuildRoom(true);
    renderUI();
  }
  window.$_main_ = () => {
    startGreybox();
    return Promise.resolve();
  };
})();
