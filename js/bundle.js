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
  var COLOR_HEX = {
    红: "#e74c3c",
    黄: "#f1c40f",
    蓝: "#3498db",
    绿: "#2ecc71",
    紫: "#9b59b6",
    橙: "#e67e22"
  };
  function hex(c) {
    return COLOR_HEX[c] || "#95a5a6";
  }
  var Main = class extends Laya.Script {
    onStart() {
      startGreybox(this.owner);
    }
  };
  Main = __decorateClass([
    regClass("e60XQm7tTY2BwFAdxb8D1g")
  ], Main);
  function startGreybox(root) {
    try {
      runLogicCheck();
    } catch (e) {
      console.error(e);
    }
    const layer = root || Laya.stage;
    const ui = new Laya.Sprite();
    ui.name = "ClearRoomUI";
    layer.addChild(ui);
    const W = () => Laya.stage.width;
    const H = () => Laya.stage.height;
    let levelIndex = 0;
    let state = cloneLevel(LEVELS[levelIndex]);
    let flashMsg = "";
    let flashUntil = 0;
    const title = makeText("软软整理", 40, "#ffffff");
    const subtitle = makeText("", 22, "#dddddd");
    const hint = makeText("点托盘最前面的颜色 → 进货车槽；能搬走就自动清槽", 18, "#bbbbbb");
    const status = makeText("", 26, "#ffffff");
    const banner = makeText("", 52, "#ffffff");
    banner.bold = true;
    banner.leading = 14;
    ui.addChild(title);
    ui.addChild(subtitle);
    ui.addChild(hint);
    ui.addChild(status);
    ui.addChild(banner);
    const roomLayer = new Laya.Sprite();
    const slotLayer = new Laya.Sprite();
    const trayLayer = new Laya.Sprite();
    const overlay = new Laya.Sprite();
    ui.addChild(roomLayer);
    ui.addChild(slotLayer);
    ui.addChild(trayLayer);
    ui.addChild(overlay);
    const btnRestart = makeButton("重来", () => {
      state = cloneLevel(LEVELS[levelIndex]);
      flashMsg = "";
      render();
    });
    const btnNext = makeButton("下一关", () => {
      if (levelIndex < LEVELS.length - 1) {
        levelIndex++;
        state = cloneLevel(LEVELS[levelIndex]);
        flashMsg = "";
        render();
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
    function makeBlock(color, w, h, label, dim) {
      const sp = new Laya.Sprite();
      const fill = hex(color);
      sp.graphics.drawRect(0, 0, w, h, fill, dim ? "#666666" : "#111111", dim ? 1 : 3);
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
    function onTrayClick(col) {
      if (state.status !== "playing") return;
      const before = state.slots.join(",");
      const ok = clickTray(state, col);
      if (!ok) {
        flash("槽位满了或这列空了", 800);
        render();
        return;
      }
      if (state.status !== "playing") flashMsg = "";
      else if (state.slots.join(",") !== before) flash("搬走！", 400);
      render();
    }
    function flash(msg, ms) {
      flashMsg = msg;
      flashUntil = Date.now() + ms;
    }
    function render() {
      const w = W();
      const h = H();
      title.width = w;
      title.x = 0;
      title.y = 24;
      subtitle.text = LEVELS[levelIndex].name + "（灰盒）";
      subtitle.width = w;
      subtitle.y = 72;
      hint.width = w - 40;
      hint.x = 20;
      hint.y = 110;
      hint.wordWrap = true;
      roomLayer.removeChildren();
      slotLayer.removeChildren();
      trayLayer.removeChildren();
      overlay.removeChildren();
      const stacks = state.stacks;
      const n = Math.max(stacks.length, 1);
      const stackW = Math.min(100, (w - 40) / n - 12);
      const blockH = 48;
      const roomTop = 170;
      const roomLabel = makeText("房间（上层才能搬）", 20, "#aaaaaa");
      roomLabel.width = w;
      roomLabel.y = roomTop - 28;
      roomLayer.addChild(roomLabel);
      const floorY = roomTop + 6 * (blockH + 6);
      stacks.forEach((stack, si) => {
        const x = 20 + si * (stackW + 12) + (w - 40 - n * (stackW + 12) + 12) / 2;
        stack.forEach((c, bi) => {
          const isTop = bi === stack.length - 1;
          const y = floorY - bi * (blockH + 6);
          const blk = makeBlock(c, stackW, blockH, c, !isTop);
          blk.x = x;
          blk.y = y;
          if (isTop) {
            blk.graphics.drawRect(-7, -7, stackW + 14, blockH + 14, null, "#111111", 4);
            blk.graphics.drawRect(-4, -4, stackW + 8, blockH + 8, null, "#ffffff", 6);
          }
          roomLayer.addChild(blk);
        });
      });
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
          const blk = makeBlock(c, slotW - 8, 64);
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
          const blk = makeBlock(c, cardW, cardH, isFront ? c : "", !isFront);
          blk.x = x;
          blk.y = y;
          blk.alpha = isFront ? 1 : 0.55;
          if (isFront && state.status === "playing") {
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
      banner.y = Math.floor((floorY + slotY) / 2) - 70;
      banner.color = state.status === "lost" ? "#ff6b6b" : "#2ecc71";
      banner.stroke = 6;
      banner.strokeColor = "#111111";
      if (state.status !== "playing") {
        const mask = new Laya.Sprite();
        mask.graphics.drawRect(0, trayY - 10, w, 200, "rgba(0,0,0,0.35)");
        overlay.addChild(mask);
      }
    }
    Laya.stage.on(Laya.Event.RESIZE, null, render);
    render();
  }
  window.$_main_ = () => {
    startGreybox(Laya.stage);
    return Promise.resolve();
  };
})();
