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
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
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
  var TEMP_MAX = 3;
  var ITEMS_FROM_LEVEL = 5;
  var LEVELS2 = LEVELS;
  function cloneLevel(level) {
    var _a;
    const n = (_a = level.slotCount) != null ? _a : SLOT_COUNT;
    return { stacks: level.stacks.map((s) => s.slice()), temp: [], hist: [], slotBase: n, car: [], slotCount: n, status: "playing", peak: 0, itemUses: 0 };
  }
  function cloneState(s) {
    return __spreadProps(__spreadValues({}, s), { stacks: s.stacks.map((x) => x.slice()), car: s.car.slice(), temp: s.temp.slice(), hist: s.hist.map((h) => ({ stacks: h.stacks.map((x) => x.slice()), car: h.car.slice(), temp: h.temp.slice() })) });
  }
  function roomEmpty(state) {
    return state.temp.length === 0 && state.stacks.every((s) => s.length === 0);
  }
  var snap = (s) => ({ stacks: s.stacks.map((x) => x.slice()), car: s.car.slice(), temp: s.temp.slice() });
  function place(state, color) {
    state.car.push(color);
    const packed = state.car.filter((c) => c === color).length === 3;
    if (packed) state.car = state.car.filter((c) => c !== color);
    state.peak = Math.max(state.peak, state.car.length);
    settle(state);
    return { color, packed };
  }
  function settle(state) {
    if (state.car.length >= state.slotCount) state.status = "lost";
    else if (roomEmpty(state)) state.status = "won";
    else state.status = "playing";
  }
  function clickStack(state, si, bi) {
    const st = state.stacks[si];
    if (state.status !== "playing" || !st || st.length === 0) return null;
    if (bi !== void 0 && bi !== st.length - 1) return null;
    state.hist.push(snap(state));
    return place(state, st.pop());
  }
  function clickTemp(state, k) {
    if (state.status !== "playing" || k < 0 || k >= state.temp.length) return null;
    state.hist.push(snap(state));
    return place(state, state.temp.splice(k, 1)[0]);
  }
  var itemOk = (s) => s.status !== "won";
  function canUndo(s) {
    return itemOk(s) && s.hist.length > 0;
  }
  function useUndo(s) {
    if (!canUndo(s)) return false;
    const to = Math.max(0, s.hist.length - 3);
    const h = s.hist[to];
    s.stacks = h.stacks.map((x) => x.slice());
    s.car = h.car.slice();
    s.temp = h.temp.slice();
    s.hist.length = to;
    s.itemUses++;
    settle(s);
    return true;
  }
  function canMoveOut(s) {
    return itemOk(s) && s.temp.length === 0 && s.car.length >= 3;
  }
  function useMoveOut(s) {
    if (!canMoveOut(s)) return null;
    const out = s.car.splice(0, 3);
    s.temp.push(...out);
    s.hist.length = 0;
    s.itemUses++;
    settle(s);
    return out;
  }
  function canAddSlot(s) {
    return itemOk(s) && s.slotCount === s.slotBase;
  }
  function useAddSlot(s) {
    if (!canAddSlot(s)) return false;
    s.slotCount++;
    s.itemUses++;
    settle(s);
    return true;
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
      const n = cloneState(s);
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
    itemChecks();
    console.log("logic_check OK");
  }
  function itemChecks() {
    const lv = (stacks, slotCount = 7) => cloneLevel({ name: "t", stacks, slotCount });
    const car = (s) => s.car.join("");
    const click = (s, ...cols) => cols.forEach((c) => assert(!!clickStack(s, c), "click " + c));
    const u0 = lv([["红"], ["黄"], ["蓝"]]);
    assert(!canUndo(u0) && !useUndo(u0) && u0.itemUses === 0, "撤回：没点过 → 不可用、不计次");
    click(u0, 0);
    assert(canUndo(u0) && useUndo(u0), "撤回：点过 1 次可用");
    assert(u0.stacks[0].join() === "红" && u0.car.length === 0 && u0.hist.length === 0 && u0.itemUses === 1, "撤回：不足 3 步 → 回到开局");
    const u1 = lv([["红"], ["黄"], ["蓝"], ["绿"], ["红", "红"]]);
    click(u1, 0, 1, 2, 3, 4);
    useUndo(u1);
    assert(car(u1) === "红黄", "撤回 3 步：回到第 2 次点击之后，得 " + car(u1));
    assert(u1.stacks[2].join() === "蓝" && u1.stacks[4].join() === "红,红", "撤回：堆也复原");
    useUndo(u1);
    assert(car(u1) === "" && u1.hist.length === 0 && u1.itemUses === 2, "再撤回：不足 3 步回开局");
    assert(!canUndo(u1), "撤回到头后不可再撤回");
    const u2 = lv([["红", "红", "红"], ["黄"], ["蓝"], ["绿"]]);
    click(u2, 0, 0, 0);
    assert(u2.car.length === 0, "三红打包");
    click(u2, 1, 2);
    useUndo(u2);
    assert(car(u2) === "红红" && u2.stacks[0].length === 1 && u2.stacks[1].length === 1, "撤回连同打包：红红回到车上 " + car(u2));
    const u3 = lv([["红", "红", "黄", "黄", "蓝", "蓝", "绿"]]);
    click(u3, 0, 0, 0, 0, 0, 0, 0);
    assert(u3.status === "lost", "先输");
    assert(canUndo(u3) && useUndo(u3) && u3.status === "playing" && u3.car.length === 4, "失败后撤回 3 步 → 继续玩，车上 4 件");
    assert(clickStack(u3, 0) !== null, "撤回后能继续点");
    const u4 = lv([["红", "黄", "蓝", "绿", "红", "黄"]]);
    click(u4, 0, 0, 0);
    useAddSlot(u4);
    useUndo(u4);
    assert(u4.slotCount === 8 && u4.itemUses === 2, "撤回不退加的格/不退次数");
    const w0 = lv([["红"]]);
    click(w0, 0);
    assert(w0.status === "won" && !canUndo(w0) && !canMoveOut(w0) && !canAddSlot(w0), "won 后三种道具都不可用");
    const m0 = lv([["红", "黄", "蓝", "绿", "红"]]);
    click(m0, 0, 0);
    assert(!canMoveOut(m0) && useMoveOut(m0) === null && m0.itemUses === 0 && car(m0) === "红绿", "移出：车上不足 3 件 → 不可用，不改局面");
    click(m0, 0);
    assert(canMoveOut(m0), "移出：车上刚好 3 件可用");
    const m1 = lv([["红", "红", "黄", "蓝", "绿", "红", "黄"]]);
    click(m1, 0, 0, 0, 0, 0);
    assert(car(m1) === "黄红绿蓝黄", "进车顺序 " + car(m1));
    const out = useMoveOut(m1);
    assert(out.join() === "黄,红,绿" && car(m1) === "蓝黄" && m1.temp.join() === "黄,红,绿" && m1.itemUses === 1, "移出最早 3 件（按进车顺序），余下保序");
    assert(!canMoveOut(m1) && useMoveOut(m1) === null, "暂存区非空 → 不能再移出");
    assert(TEMP_MAX === 3 && m1.temp.length <= TEMP_MAX, "暂存区上限 3");
    const mm = lv([["红", "红", "黄", "黄", "蓝", "蓝", "绿"]]);
    click(mm, 0, 0, 0, 0, 0, 0, 0);
    assert(mm.status === "lost" && car(mm) === "绿蓝蓝黄黄红红", "先输 " + car(mm));
    assert(useMoveOut(mm).join() === "绿,蓝,蓝" && mm.status === "playing" && mm.car.length === 4, "失败后移出 → 继续玩");
    assert(clickStack(mm, 0) === null, "堆已空：点堆无效");
    assert(mm.status === "playing" && !roomEmpty(mm), "堆空但暂存区没清 → 不算过关");
    const pk = lv([["紫"]]);
    pk.car = ["红", "蓝", "蓝"];
    pk.temp = ["蓝", "黄", "红"];
    assert(clickTemp(pk, 5) === null && clickTemp(pk, -1) === null, "暂存区下标越界无效");
    const rp = clickTemp(pk, 0);
    assert(rp.packed && rp.color === "蓝" && car(pk) === "红" && pk.temp.join() === "黄,红" && pk.hist.length === 1, "放回第 3 个蓝：自动打包；算一次点击 " + car(pk));
    useUndo(pk);
    assert(car(pk) === "红蓝蓝" && pk.temp.join() === "蓝,黄,红", "撤回放回的那次点击：件回暂存区");
    const r1 = clickTemp(mm, 1);
    assert(r1.color === "蓝" && !r1.packed && car(mm) === "黄黄红红蓝" && mm.temp.join() === "绿,蓝", "放回 1 件（占格）" + car(mm));
    clickTemp(mm, 1);
    assert(mm.status === "playing" && mm.car.length === 6, "车 6/7 仍在玩");
    clickTemp(mm, 0);
    assert(mm.status === "lost" && mm.car.length === 7 && mm.temp.length === 0, "放回到 7/7 且不凑 3 → 判负");
    assert(clickTemp(mm, 0) === null, "lost 后不能放回");
    const t1 = lv([["红", "黄", "蓝"], ["紫"]]);
    click(t1, 0, 0, 0);
    useMoveOut(t1);
    click(t1, 1);
    assert(roomEmpty(t1) === false && t1.stacks.every((x) => x.length === 0) && t1.temp.join() === "蓝,黄,红" && t1.status === "playing", "堆空+暂存非空 → 不算过关");
    clickTemp(t1, 0);
    clickTemp(t1, 0);
    assert(t1.status === "playing" && t1.temp.length === 1, "暂存没清完 → playing");
    clickTemp(t1, 0);
    assert(roomEmpty(t1) && t1.status === "won" && car(t1) === "紫蓝黄红", "暂存清空且堆空 → won（与原规则一致：全清即胜，不要求车上清空）");
    const p0 = lv([["蓝", "黄", "蓝", "蓝"]], 3);
    click(p0, 0, 0, 0);
    assert(p0.status === "lost" && car(p0) === "蓝蓝黄", "3 格车 3/3 判负");
    assert(canAddSlot(p0) && useAddSlot(p0) && p0.slotCount === 4 && p0.status === "playing" && p0.itemUses === 1, "失败后加一格 → 4 格，继续玩");
    assert(!canAddSlot(p0) && !useAddSlot(p0) && p0.slotCount === 4 && p0.itemUses === 1, "加一格每局最多一次，不计次");
    click(p0, 0);
    assert(p0.status === "won" && car(p0) === "黄", "第 3 个蓝凑满打包 → 车上剩 1 件，堆空 → 过关");
    assert(starsOf(p0, { name: "t", stacks: [], star3MaxPeak: 9 }) === 2, "加一格 1 次 → 2★");
    const p1 = lv([["蓝", "红", "黄", "绿"]], 3);
    click(p1, 0, 0, 0);
    useAddSlot(p1);
    click(p1, 0);
    assert(p1.status === "lost" && p1.car.length === 4 && p1.slotCount === 4, "加一格后 4/4 且不凑 3 → 判负");
    assert(clickStack(p1, 0) === null && !canAddSlot(p1), "判负后不能再点、不能再加格");
    assert(canUndo(p1) && useUndo(p1) && p1.slotCount === 4 && p1.itemUses === 2 && p1.status === "playing", "判负后撤回 → 继续玩，格数/次数不退");
    const a3 = cloneLevel(LEVELS2[5]);
    useAddSlot(a3);
    assert(a3.slotCount === 8 && cloneLevel(LEVELS2[5]).slotCount === 7, "加一格只影响本局");
    const a1 = lv([["红", "黄", "蓝", "绿", "紫", "橙", "青", "粉"]]);
    click(a1, 0, 0, 0, 0, 0);
    assert(a1.hist.length === 5, "5 次点击 → 历史 5");
    const a1out = useMoveOut(a1);
    assert(a1.hist.length === 0 && a1out.join() === "粉,青,橙" && car(a1) === "紫绿" && a1.temp.join() === "粉,青,橙", "移出清空撤回历史");
    assert(!canUndo(a1) && !useUndo(a1) && a1.itemUses === 1, "移出后没再点过 → 撤回不可用（不能把移出撤掉）");
    clickTemp(a1, 0);
    assert(a1.hist.length === 1 && canUndo(a1), "移出后放回 1 件 → 可撤回");
    useUndo(a1);
    assert(car(a1) === "紫绿" && a1.temp.join() === "粉,青,橙" && a1.hist.length === 0 && a1.itemUses === 2, "撤回退到移出之后那一刻（暂存区仍有移出的件）" + car(a1) + "/" + a1.temp.join());
    assert(!canUndo(a1), "退到移出之后那一刻后不可再撤回");
    const a2 = lv([["红", "黄", "蓝", "绿", "紫", "橙"], ["青", "粉"]]);
    click(a2, 0, 0, 0, 0);
    useMoveOut(a2);
    const afterOut = JSON.stringify([a2.stacks, a2.car, a2.temp]);
    click(a2, 0, 0, 1, 1);
    useUndo(a2);
    assert(a2.hist.length === 1, "移出后 4 次点击，撤回 3 步 → 历史剩 1");
    useUndo(a2);
    assert(JSON.stringify([a2.stacks, a2.car, a2.temp]) === afterOut && a2.hist.length === 0, "再撤回：不足 3 步 → 退回移出之后那一刻");
    const ax = lv([["红", "黄", "蓝", "绿", "紫", "橙", "青"]]);
    useAddSlot(ax);
    click(ax, 0, 0, 0, 0);
    useMoveOut(ax);
    assert(ax.slotCount === 8 && ax.hist.length === 0, "移出后加的格保留");
    const c1 = lv([["红", "黄", "蓝", "绿", "紫", "橙", "青", "粉"]]);
    assert(!canMoveOut(c1), "C：开局车上 0 件 → 移出不可用");
    click(c1, 0);
    click(c1, 0);
    assert(!canMoveOut(c1), "C：车上 2 件 → 不可用");
    click(c1, 0);
    assert(canMoveOut(c1), "C：暂存空 + 车上 3 件 → 可用");
    useMoveOut(c1);
    assert(!canMoveOut(c1) && c1.temp.length === 3, "C：暂存区非空 → 不可用");
    click(c1, 0, 0, 0);
    assert(c1.car.length >= 3 && c1.temp.length === 3 && !canMoveOut(c1), "C：车上 ≥3 但暂存区非空 → 不可用");
    const sw = () => lv([["红", "红", "红"], ["黄"]]);
    const g1 = sw();
    click(g1, 0);
    useUndo(g1);
    click(g1, 0, 0, 0, 1);
    assert(g1.status === "won" && g1.itemUses === 1 && starsOf(g1, { name: "s", stacks: [], star3MaxPeak: 9 }) === 2, "用 1 次撤回 → 2★");
    const g2 = sw();
    useAddSlot(g2);
    click(g2, 0);
    useUndo(g2);
    click(g2, 0, 0, 0, 1);
    assert(g2.status === "won" && g2.itemUses === 2 && starsOf(g2, { name: "s", stacks: [], star3MaxPeak: 9 }) === 1, "加一格+撤回共 2 次 → 1★");
    const g3 = lv([["红", "红", "红", "黄", "黄", "黄"]]);
    click(g3, 0, 0, 0);
    assert(useMoveOut(g3) === null && g3.itemUses === 0, "不可用的道具不计次数");
    const g4 = lv([["红", "黄", "蓝"], ["蓝", "黄", "红"], ["黄", "红", "蓝"]]);
    click(g4, 0, 0, 0, 1, 1, 1);
    const g5 = lv([["红", "红", "红", "黄", "黄", "黄"]]);
    click(g5, 0, 0, 0, 0, 0, 0);
    assert(g5.status === "won" && g5.itemUses === 0 && starsOf(g5, { name: "s", stacks: [], star3MaxPeak: 9 }) === 3, "不用道具、peak ≤ 阈值 → 3★（道具规则不影响原评星）");
    void g4;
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
    ITEMS_INTRO: "从这关起有 3 个小道具：车满了就用～",
    ITEM_LOSE_HINT: "\n车满啦，用个小道具腾腾位置？",
    ITEM_AD: "广告看完啦，道具 +1",
    ITEM_BUSY: "搬工还在路上",
    ITEM_NO_UNDO: "还没有可撤回的操作",
    ITEM_NO_OUT_TEMP: "暂存区还有件，先放回车上",
    ITEM_NO_OUT_CAR: "车上不足 3 件",
    ITEM_NO_SLOT: "这一关已经加过一格啦",
    TEMP_HINT: "暂存区的件，点一下放回车上",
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
    return __async(this, null, function* () {
      const names = ["mover", "sofa", "box", "lamp", "books", "truck", "packbox", "room"];
      const [mv, sofa, box, lamp, books, truck, packbox, room] = yield Promise.all(names.map((n) => Laya.loader.load(`res/${n}.glb`)));
      if (!mv || !sofa || !box || !lamp || !books || !truck || !packbox || !room) throw new Error("glb load failed");
      GLB_SCENE.truck = truck;
      GLB_SCENE.packbox = packbox;
      GLB_SCENE.room = room;
      GLB_FURN["绿"] = books;
      MOVER_RES = mv;
      GLB_FURN["红"] = sofa;
      GLB_FURN["黄"] = box;
      GLB_FURN["蓝"] = lamp;
      startGreybox();
    });
  }
  var GLB_FURN = {};
  var GLB_SCENE = {};
  var GLB_GAIN = 0.9;
  var GLB_MAIN = { 红: [202 / 255, 63 / 255, 48 / 255], 黄: [241 / 255, 196 / 255, 15 / 255], 蓝: [84 / 255, 159 / 255, 233 / 255], 绿: [79 / 255, 141 / 255, 62 / 255] };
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
    camera.clearColor = new Laya.Color(0.843, 0.635, 0.541, 1);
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
    let l1RedClicks = 0;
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
      l1RedClicks = 0;
      buriedHintShown = false;
      if (levelIndex === 2) showBubble(COPY.L3_INTRO, 2500);
      if (levelIndex === ITEMS_FROM_LEVEL && !packGranted) showBubble(COPY.ITEMS_INTRO, 3500);
      grantPack();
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
    function glowMat(r, g, b) {
      const m = new Laya.UnlitMaterial();
      m.albedoColor = new Laya.Color(r, g, b, 1);
      return m;
    }
    const SCENE_MATS = {};
    let ATLAS_TEX = null;
    const GAIN_F = Math.pow(GLB_GAIN, 2.2);
    function sceneMat(src) {
      const key = src.name;
      let m = SCENE_MATS[key];
      if (!m) {
        m = src.clone();
        m.lock = true;
        const tex = m.getTexture("u_BaseColorTexture");
        if (tex) {
          if (!ATLAS_TEX) ATLAS_TEX = tex;
          else m.setTexture("u_BaseColorTexture", ATLAS_TEX);
        }
        SCENE_MATS[key] = m;
      }
      return m;
    }
    function setFactor(m, r, g = r, b = r) {
      m == null ? void 0 : m.setVector4("u_BaseColorFactor", new Laya.Vector4(r, g, b, 1));
    }
    function useSceneMats(n) {
      const mr = n.getComponent(Laya.MeshRenderer);
      if (mr) mr.sharedMaterials = mr.sharedMaterials.map(sceneMat);
      for (let i = 0; i < n.numChildren; i++) useSceneMats(n.getChildAt(i));
    }
    function findNode(n, name) {
      if (n.name === name) return n;
      for (let i = 0; i < n.numChildren; i++) {
        const r = findNode(n.getChildAt(i), name);
        if (r) return r;
      }
      return null;
    }
    function boxPart(parent, sx, sy, sz, x, y, z, material) {
      const m = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createBox(sx, sy, sz));
      m.meshRenderer.sharedMaterial = material;
      m.transform.localPosition = new Laya.Vector3(x, y, z);
      parent.addChild(m);
      return m;
    }
    function addGlbFurniture(root, color, k, freeTop, dim) {
      const kp = (dim ? 0.55 : freeTop ? 0.95 : 0.8) * GLB_GAIN;
      const walk = (n) => {
        const mr = n.getComponent(Laya.MeshRenderer);
        if (mr) {
          if (n.name === "outline_shell") {
            const rgb = GLB_MAIN[color];
            const o = color === "黄" ? glowMat(1, 0.93, 0.55) : glowMat(Math.min(1, rgb[0] + 0.25), Math.min(1, rgb[1] + 0.25), Math.min(1, rgb[2] + 0.25));
            o.cull = Laya.RenderState.CULL_FRONT;
            mr.sharedMaterial = o;
            n.active = freeTop;
          } else {
            mr.sharedMaterials = mr.sharedMaterials.map((m0) => {
              const m = m0.clone();
              const f = Math.pow(m0.name === "pages_mat" ? kp : k * GLB_GAIN * (color === "绿" && freeTop ? 1.25 : 1), 2.2);
              m.setVector4("u_BaseColorFactor", new Laya.Vector4(f, f, f, 1));
              if (dim) {
                const a = Math.min(0.25, 0.18 * Math.pow(GLB_GAIN / 1.15, 2.2)), tex = m.getTexture("u_BaseColorTexture");
                if (tex) {
                  m.setTexture("u_EmissionTexture", tex);
                  m.setDefine(Laya.Shader3D.getDefineByName("EMISSIONMAP"), true);
                }
                m.setDefine(Laya.Shader3D.getDefineByName("EMISSION"), true);
                m.setVector3("u_EmissionFactor", new Laya.Vector3(a, a, a));
              }
              return m;
            });
          }
        }
        for (let i = 0; i < n.numChildren; i++) walk(n.getChildAt(i));
      };
      const s = GLB_FURN[color].create();
      walk(s);
      root.addChild(s);
    }
    function makeFurniture(color, dim, freeTop, cargo2 = false) {
      const root = new Laya.Sprite3D("furn_" + color);
      const k = (dim ? 0.3 : freeTop ? 1.15 : 0.78) * (color === "黄" ? 0.85 : 1);
      if (freeTop && !cargo2) {
        const blob = new Laya.MeshSprite3D(Laya.PrimitiveMesh.createCylinder(CELL * 0.95 / 2 / 1.05, 4e-3, 20));
        const bm = glowMat(0.15, 0.1, 0.08);
        bm.albedoColor = new Laya.Color(0.4, 0.29, 0.22, 1);
        blob.meshRenderer.sharedMaterial = bm;
        blob.transform.localPosition = new Laya.Vector3(0, 0.019, 0);
        root.addChild(blob);
        root.transform.localScale = new Laya.Vector3(1.05, 1.05, 1.05);
      }
      addGlbFurniture(root, color, k, freeTop, dim);
      if (cargo2) {
        const o = findNode(root, "outline_shell");
        if (o) o.active = false;
      }
      return root;
    }
    const STACK_POS = {
      3: [[-0.8, -0.9], [0.9, -0.6], [0.1, 0.75]],
      4: [[-1, -0.95], [0.5, -0.95], [-0.25, 0.55], [1.25, 0.55]],
      5: [[-1.1, -1], [0.2, -1], [1.5, -1], [-0.45, 0.5], [0.85, 0.5]],
      6: [[-1.05, -0.8], [-1.05, 0.45], [0.2, -0.8], [0.2, 0.45], [1.45, -0.8], [1.45, 0.45]]
    };
    const TEMP_POS = [[2.45, -0.9], [2.45, 0.05], [2.45, 1]];
    const TEMP_S = 0.62;
    let tempMeshes = [];
    function stackLocalPos(si) {
      var _a;
      const n = LEVELS2[levelIndex].stacks.length;
      if (si >= n) {
        const t = TEMP_POS[si - n];
        return { x: t[0], z: t[1] };
      }
      const p = (_a = STACK_POS[n]) == null ? void 0 : _a[si];
      if (p) return { x: p[0], z: p[1] };
      const span = n * (CELL + GAP) - GAP;
      return { x: -span / 2 + si * (CELL + GAP) + CELL / 2, z: 0 };
    }
    const MOVER_S = 1.2;
    const MOVER_R = 0.27 * MOVER_S;
    const FOOT_R = { 红: 0.55, 黄: 0.49, 蓝: 0.43, 绿: 0.45 };
    function footR(si) {
      var _a, _b;
      if (si >= state.stacks.length) return 0.45;
      return (_b = FOOT_R[(_a = state.stacks[si]) == null ? void 0 : _a[0]]) != null ? _b : 0.55;
    }
    function stackWorldPos(si) {
      const p = stackLocalPos(si);
      return { x: p.x + ROOM_SHIFT.x, z: p.z + ROOM_SHIFT.z };
    }
    const BAY_W = 0.6;
    const BAY_Z = 3.6;
    const BAY_Y = 0.45;
    const WALL = 0.22;
    const DIV = 0.1;
    const CARGO_S = 0.5;
    const TRUCK_N = 7;
    const truckInner = () => TRUCK_N * BAY_W / 2;
    const truckHalf = () => truckInner() - DIV / 2 + WALL;
    function bayWorldPos(i) {
      const n = TRUCK_N;
      if (i >= n && slot7) {
        const p = slot7.transform.position;
        return new Laya.Vector3(p.x, p.y + 0.5 * (i - n), p.z);
      }
      const k = Math.min(i, n - 1);
      return new Laya.Vector3((k - (n - 1) / 2) * BAY_W, BAY_Y + (i >= n ? 0.5 * (i - n + 1) : 0), BAY_Z);
    }
    let truckSlots = [];
    let tailgate = null, slot7 = null;
    function buildTruckBody() {
      clearChildren(truckRoot);
      const t = GLB_SCENE.truck.create();
      useSceneMats(t);
      setFactor(SCENE_MATS.truck_mat, GAIN_F);
      t.transform.localPosition = new Laya.Vector3(0, 0, 3.1);
      const shell = findNode(t, "outline_shell");
      if (shell) shell.active = false;
      tailgate = findNode(t, "tailgate_ext");
      slot7 = findNode(t, "slot_7");
      if (!tailgate || !slot7) throw new Error("truck.glb 缺 tailgate_ext / slot_7");
      tailgate.active = false;
      truckRoot.addChild(t);
      truckSlots = [];
      if (state.slotBase > TRUCK_N) throw new Error(`本关车格 ${state.slotBase} > 货车 glb ${TRUCK_N} 格`);
      for (let i = 0; i < TRUCK_N; i++) {
        const sl = findNode(t, `slot_${i}`);
        if (!sl) throw new Error(`truck.glb 缺 slot_${i}`);
        truckSlots.push(sl);
      }
      let worst = 0;
      truckSlots.forEach((sl, i) => {
        const p = sl.transform.position, b = bayWorldPos(i);
        worst = Math.max(worst, Math.abs(p.x - b.x), Math.abs(p.y - b.y), Math.abs(p.z - b.z));
      });
      console.log("RR_TRUCK_SLOTS", truckSlots.length, "max |slot-bayWorldPos|", worst.toFixed(4));
      if (worst > 0.01) throw new Error("truck.glb slot 与 bayWorldPos 不一致");
    }
    function bayParent(i) {
      if (i >= TRUCK_N && slot7) return slot7;
      return truckSlots[Math.min(i, truckSlots.length - 1)];
    }
    const bayLift = (i) => i > TRUCK_N ? 0.5 * (i - TRUCK_N) : 0;
    function logBayAlign(i) {
      const e = cargo[i];
      if (!(e == null ? void 0 : e.mesh) || e.mesh.destroyed || i > TRUCK_N) return;
      const b = bayWorldPos(i);
      const sp = bayParent(i).transform.position;
      const v = e.mesh.transform.position;
      console.log(
        "RR_BAY_ALIGN",
        i,
        e.c,
        "visual",
        `(${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)})`,
        "bay",
        `(${b.x.toFixed(3)},${b.y.toFixed(3)},${b.z.toFixed(3)})`,
        "dx",
        (v.x - b.x).toFixed(3),
        "dy",
        (v.y - b.y).toFixed(3),
        "dz",
        (v.z - b.z).toFixed(3),
        "slot-bay dx",
        (sp.x - b.x).toFixed(3),
        "dz",
        (sp.z - b.z).toFixed(3),
        "yaw",
        camYaw.toFixed(1),
        "pitch",
        camPitch.toFixed(1)
      );
    }
    function placeCargo() {
      cargo.forEach((e, i) => {
        if (!e.mesh || e.mesh.destroyed) return;
        const par = bayParent(i), tr = e.mesh.transform;
        const y = bayLift(i);
        if (e.mesh.parent === par && Math.abs(tr.localPositionX) < 1e-3 && Math.abs(tr.localPositionY - y) < 1e-3 && Math.abs(tr.localPositionZ) < 1e-3) return;
        const gen = animGen;
        Laya.Tween.killAll(tr, false);
        if (e.mesh.parent !== par) {
          const w = tr.position.clone();
          e.mesh.removeSelf();
          par.addChild(e.mesh);
          tr.position = w;
        }
        Laya.Tween.create(tr).to("localPositionX", 0).to("localPositionY", y).to("localPositionZ", 0).duration(200 * SLOW).then(() => gen === animGen && logBayAlign(cargo.indexOf(e)));
      });
    }
    function mountCargo(e, i) {
      const m = makeFurniture(e.c, false, true, true);
      m.transform.localScale = new Laya.Vector3(CARGO_S, CARGO_S, CARGO_S);
      m.transform.localPosition = new Laya.Vector3(0, bayLift(i), 0);
      bayParent(i).addChild(m);
      e.mesh = m;
    }
    function land(e) {
      const i = cargo.indexOf(e);
      if (i < 0 || e.mesh) return;
      mountCargo(e, i);
      logBayAlign(i);
      tryPack(e.pack);
      renderUI();
    }
    const TAG_MATS = {};
    function makePack(color) {
      const box = GLB_SCENE.packbox.create();
      useSceneMats(box);
      setFactor(SCENE_MATS.pack_mat, GAIN_F);
      const tag = findNode(box, "tier_tag");
      if (tag) {
        let m = TAG_MATS[color];
        if (!m) {
          m = SCENE_MATS.pack_tag_mat.clone();
          m.lock = true;
          const c = GLB_MAIN[color];
          const f = c.map((v) => Math.pow(Math.min(1, v * 1.1 * GLB_GAIN), 2.2) / 0.83);
          setFactor(m, f[0], f[1], f[2]);
          TAG_MATS[color] = m;
        }
        tag.getComponent(Laya.MeshRenderer).sharedMaterial = m;
      }
      return box;
    }
    function tryPack(id) {
      const g = id ? cargo.filter((x) => x.pack === id) : [];
      if (g.length !== 3 || g.some((x) => !x.mesh)) return;
      const gen = animGen;
      packing++;
      console.log("RR_PACK", g[0].c, "slots", g.map((x) => cargo.indexOf(x)).join(","));
      const mid = g[1].mesh.transform.position.clone();
      for (const x of g) {
        const w = x.mesh.transform.position.clone();
        x.mesh.removeSelf();
        truckRoot.addChild(x.mesh);
        x.mesh.transform.position = w;
        Laya.Tween.killAll(x.mesh.transform, false);
        Laya.Tween.create(x.mesh.transform).to("localPositionX", mid.x).to("localPositionY", mid.y + 0.25).to("localPositionZ", mid.z).to("localScaleX", 0.3).to("localScaleY", 0.3).to("localScaleZ", 0.3).duration(260 * SLOW);
      }
      Laya.timer.once(260 * SLOW, null, () => {
        if (gen !== animGen) return;
        for (const x of g) x.mesh.destroy();
        cargo = cargo.filter((x) => !g.includes(x));
        if (levelIndex === 0 && g[0].c === "红") l1RedPacked = true;
        const box = makePack(g[0].c);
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
    const WALL_K = 1.6;
    function rebuildRoom(_hard) {
      clearChildren(roomRoot);
      stackMeshes = [];
      tempMeshes = [];
      const stacks = state.stacks;
      const lv = LEVELS2[levelIndex];
      const allClear = roomEmpty(state);
      const boost = allClear ? 1.18 : 1;
      const room = GLB_SCENE.room.create();
      useSceneMats(room);
      setFactor(SCENE_MATS.room_mat, GAIN_F * boost);
      setFactor(SCENE_MATS.room_wall_mat, GAIN_F * boost * WALL_K);
      roomRoot.addChild(room);
      doorPos = { x: 0.35 + ROOM_SHIFT.x, z: 1.95 + ROOM_SHIFT.z };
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
        }
      });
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
      if (levelIndex >= ITEMS_FROM_LEVEL) {
        TEMP_POS.forEach(([x, z]) => {
          boxPart(roomRoot, 0.8, 0.012, 0.8, x, 4e-3, z, glowMat(1, 0.93, 0.76));
          boxPart(roomRoot, 0.68, 0.02, 0.68, x, 0.012, z, glowMat(0.62, 0.46, 0.34));
        });
        state.temp.forEach((c, k) => {
          const furn = makeFurniture(c, false, true);
          furn.transform.localScale = new Laya.Vector3(TEMP_S, TEMP_S, TEMP_S);
          furn.transform.localPosition = new Laya.Vector3(TEMP_POS[k][0], 0.02, TEMP_POS[k][1]);
          roomRoot.addChild(furn);
          tempMeshes.push(furn);
        });
      }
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
      const x = truckHalf() + 0.4;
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
      while (crewRoot.numChildren < CREW_N) {
        const m = makeMover();
        m.transform.localScale = new Laya.Vector3(MOVER_S, MOVER_S, MOVER_S);
        crewRoot.addChild(m);
      }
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
      const dl = Math.hypot(door.x - x, door.z - z) || 1;
      const dx = (door.x - x) / dl, dz = (door.z - z) / dl;
      const R = footR(si) + MOVER_R + 0.08;
      const pile = new Laya.Vector3(x + dx * R, 0, z + dz * R);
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
      const stagingFor = (k) => new Laya.Vector3(pile.x + dx * (2 * MOVER_R + 0.15) * k, 0, pile.z + dz * (2 * MOVER_R + 0.15) * k);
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
      const nS = state.stacks.length;
      const isTemp = si >= nS;
      const st = state.stacks[si];
      if (!isTemp && (!st || bi !== st.length - 1)) {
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
      const mesh = isTemp ? tempMeshes[si - nS] : (_a = stackMeshes[si]) == null ? void 0 : _a[bi];
      const r = isTemp ? clickTemp(state, si - nS) : clickStack(state, si, bi);
      if (!r) return;
      const e = { c: r.color, mesh: null, pack: 0 };
      cargo.push(e);
      if (r.packed) {
        e.pack = ++packSeq;
        cargo.filter((x) => x.c === r.color && !x.pack).forEach((x) => x.pack = e.pack);
      }
      if (levelIndex === 0 && r.color === "红") l1RedClicks++;
      console.log(isTemp ? "RR_CLICK_TEMP" : "RR_CLICK", si, r.color, r.packed ? "PACK" : "-", `car ${state.car.length}/${state.slotCount}`, state.status);
      if (state.status === "lost") {
        lostAt = Date.now();
        const gen = animGen;
        Laya.timer.once(8e3, null, () => gen === animGen && renderUI());
      }
      crewBusyFlags[moverIdx] = true;
      logCrew();
      if (mesh) heldMeshes.add(mesh);
      rebuildRoom(true);
      const top = isTemp ? null : (_b = stackMeshes[si]) == null ? void 0 : _b[st.length - 1];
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
      const nS = state.stacks.length;
      const m = si >= nS ? tempMeshes[si - nS] : (_a = stackMeshes[si]) == null ? void 0 : _a[bi];
      if (!m || m.destroyed) return null;
      const p = m.transform.position.clone();
      p.y += ((_b = FURN_TOP[si >= nS ? state.temp[si - nS] : state.stacks[si][bi]]) != null ? _b : 0.6) * (si >= nS ? TEMP_S : 1) * 0.5;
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
      state.temp.forEach((_, k) => {
        const si = state.stacks.length + k;
        const v = itemScreen(si, 0);
        const d = v ? Math.hypot(v.x - x, v.y - y) : Infinity;
        if (d < bd) {
          bd = d;
          best = [si, 0];
        }
      });
      return best;
    }
    function flash(msg, ms) {
      flashMsg = msg;
      flashUntil = Date.now() + ms;
    }
    const ITEM_KINDS = ["undo", "out", "slot"];
    const ITEM_LABEL = { undo: "撤回", out: "移出", slot: "+1格" };
    const inv = { undo: 0, out: 0, slot: 0 };
    const ITEM_SAVE_KEY = "ruanruan_items_v1";
    let packGranted = false;
    try {
      const j = JSON.parse(Laya.LocalStorage.getItem(ITEM_SAVE_KEY) || "null");
      if (j == null ? void 0 : j.granted) {
        packGranted = true;
        for (const k of ITEM_KINDS) inv[k] = Math.max(0, j[k] | 0);
      }
    } catch (e) {
    }
    function saveItems() {
      try {
        Laya.LocalStorage.setItem(ITEM_SAVE_KEY, JSON.stringify(__spreadValues({ granted: packGranted }, inv)));
      } catch (e) {
      }
    }
    function grantPack() {
      if (packGranted || levelIndex < ITEMS_FROM_LEVEL) return;
      packGranted = true;
      inv.undo = inv.out = inv.slot = 1;
      saveItems();
      console.log("RR_PACK_GRANT", JSON.stringify(inv));
    }
    const itemsShown = () => levelIndex >= ITEMS_FROM_LEVEL && state.status !== "won";
    function itemWhy(k) {
      if (state.status === "won") return "won";
      if (crewBusyAny() || packing > 0) return COPY.ITEM_BUSY;
      if (k === "undo") return canUndo(state) ? "" : COPY.ITEM_NO_UNDO;
      if (k === "slot") return canAddSlot(state) ? "" : COPY.ITEM_NO_SLOT;
      if (state.temp.length > 0) return COPY.ITEM_NO_OUT_TEMP;
      return canMoveOut(state) ? "" : COPY.ITEM_NO_OUT_CAR;
    }
    const IW = 150, IH = 78;
    const itemBtns = {};
    for (const k of ITEM_KINDS) {
      const sp = new Laya.Sprite();
      sp.mouseEnabled = true;
      sp.size(IW, IH);
      const label = makeText(ITEM_LABEL[k], 28, "#1a2e22");
      label.width = IW;
      label.y = 8;
      label.bold = true;
      const sub = makeText("", 20, "#1a2e22");
      sub.width = IW;
      sub.y = 46;
      sp.addChild(label);
      sp.addChild(sub);
      sp.on(Laya.Event.CLICK, sp, () => tapItem(k));
      ui.addChild(sp);
      itemBtns[k] = { sp, label, sub };
    }
    function redrawItems() {
      const show = itemsShown();
      ITEM_KINDS.forEach((k, i) => {
        const b = itemBtns[k];
        b.sp.visible = show;
        b.sp.x = 24 + i * (IW + 12);
        b.sp.y = H() - 100;
        if (!show) return;
        const ad = inv[k] <= 0;
        const usable = !itemWhy(k);
        const g = b.sp.graphics;
        g.clear();
        const fill2 = ad ? "#e9b44c" : usable ? "#7fb392" : "#6b7480";
        g.drawRoundRect(0, 0, IW, IH, 24, 24, 24, 24, fill2, "#ffffff", 3);
        if (state.status === "lost" && k === "out" && usable && !ad) g.drawRoundRect(-5, -5, IW + 10, IH + 10, 28, 28, 28, 28, null, "#ffd56a", 5);
        b.label.color = usable || ad ? "#1a2e22" : "#d5dbe2";
        b.sub.color = b.label.color;
        b.sub.text = ad ? "▶ 广告 +1" : `×${inv[k]}`;
        ui.setChildIndex(b.sp, ui.numChildren - 1);
      });
    }
    function tapItem(k) {
      if (!itemsShown()) return;
      if (inv[k] <= 0) {
        inv[k]++;
        saveItems();
        console.log("RR_AD", k, JSON.stringify(inv));
        flash(COPY.ITEM_AD, 1e3);
        renderUI();
        return;
      }
      const why = itemWhy(k);
      if (why) {
        flash(why, 1100);
        renderUI();
        return;
      }
      inv[k]--;
      saveItems();
      console.log("RR_ITEM", k, "before", JSON.stringify({ car: state.car, temp: state.temp, slots: state.slotCount, st: state.status }));
      if (k === "undo") doUndo();
      else if (k === "out") doMoveOut();
      else doAddSlot();
      console.log("RR_ITEM_DONE", k, JSON.stringify({ car: state.car, temp: state.temp, slots: state.slotCount, st: state.status, uses: state.itemUses, inv }));
    }
    function afterItem() {
      renderUI._endLogged = "";
      renderUI._lastFill = -1;
      renderUI();
    }
    function doUndo() {
      const old = cargo;
      abortAnims();
      for (const e of old) if (e.mesh && !e.mesh.destroyed) {
        e.mesh.removeSelf();
        e.mesh.destroy();
      }
      useUndo(state);
      state.stacks.forEach((st, si) => {
        if (st.length) cleaned[si] = false;
      });
      flashCells = [];
      cargo = state.car.map((c) => ({ c, mesh: null, pack: 0 }));
      cargo.forEach((e, i) => mountCargo(e, i));
      ensureCrew();
      rebuildRoom(true);
      afterItem();
    }
    function doMoveOut() {
      useMoveOut(state);
      const gone = cargo.splice(0, 3);
      const gen = animGen;
      const nS = state.stacks.length;
      gone.forEach((e, k) => {
        const m = e.mesh;
        if (!m || m.destroyed) return;
        const tr = m.transform;
        const w = tr.position.clone();
        Laya.Tween.killAll(tr, false);
        m.removeSelf();
        flyRoot.addChild(m);
        tr.position = w;
        const p = stackWorldPos(nS + k);
        Laya.Tween.create(tr).to("localPositionX", p.x).to("localPositionY", 0.1).to("localPositionZ", p.z).to("localScaleX", TEMP_S).to("localScaleY", TEMP_S).to("localScaleZ", TEMP_S).duration(380 * SLOW).then(() => {
          if (!m.destroyed) {
            m.removeSelf();
            m.destroy();
          }
          if (k === 2 && gen === animGen) rebuildRoom(true);
        });
      });
      placeCargo();
      flash(COPY.TEMP_HINT, 2200);
      afterItem();
    }
    function doAddSlot() {
      useAddSlot(state);
      if (tailgate) tailgate.active = true;
      flash(`车厢 +1 格，现在 ${state.slotCount} 格`, 1400);
      afterItem();
    }
    const VIEW_TOP = 130;
    const BOTTOM_BAR = 200;
    const viewBottom = () => H() - BOTTOM_BAR;
    function layoutScene3D() {
      const w = W();
      const h = H();
      const top = VIEW_TOP;
      const bottom = Math.floor(viewBottom());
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
        const reds = Math.min(3, l1RedClicks);
        bubbleTx.text = `${COPY.L1_STEP[l1RedPacked ? 2 : reds >= 1 ? 1 : 0]}  已收 ${reds}/3 件同款`;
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
    function drawStars(g, x0, y, lit, k, step) {
      for (let i = 0; i < 3; i++)
        g.drawPoly(x0 + i * step, y, STAR.map((v) => v * k), i < lit ? "#ffd56a" : "#5a6570", "#222", 1 + k);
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
      status.y = Math.floor(viewBottom()) + 14;
      const endReady = state.status === "won" ? !crewBusyAny() && packing === 0 : state.status === "lost" ? cargo.every((e) => e.mesh) || Date.now() - lostAt >= 8e3 : false;
      btnNext.visible = levelIndex < LEVELS2.length - 1 && state.status === "won" && endReady;
      btnRestart.visible = !btnNext.visible && !(levelIndex === 0 && state.status === "playing" && !l1EverLost) && (state.status === "playing" || endReady);
      btnRestart.x = itemsShown() ? 24 + 3 * (IW + 12) : w / 2 - 105;
      btnRestart.y = h - 100;
      btnNext.x = w / 2 - 105;
      btnNext.y = h - 100;
      redrawItems();
      ui.setChildIndex(btnRestart, ui.numChildren - 1);
      ui.setChildIndex(btnNext, ui.numChildren - 1);
      banner.visible = endReady;
      banner.mouseEnabled = false;
      if (state.status === "won") banner.text = WIN_COPY[levelIndex];
      else if (state.status === "lost") banner.text = LOSE_COPY[levelIndex] + (levelIndex >= ITEMS_FROM_LEVEL ? COPY.ITEM_LOSE_HINT : "");
      banner.width = w;
      banner.y = Math.floor(h * 0.3);
      banner.color = state.status === "lost" ? "#fff1e6" : "#2ecc71";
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
      ui.setChildIndex(overlay, Math.max(0, ui.getChildIndex(banner) - 1));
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
    const CAM_EL0 = Math.atan2(CAM_OFF.y, CAM_HL) + 25 * Math.PI / 180;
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
      const aspect = W() / Math.max(220, viewBottom() - VIEW_TOP);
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
      const inRoomView = (y) => y >= VIEW_TOP && y <= viewBottom();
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
      inv: () => __spreadValues({}, inv),
      temps: () => state.temp.map((c, k) => {
        const v = itemScreen(state.stacks.length + k, 0);
        return v && { si: state.stacks.length + k, c, x: Math.round(v.x), y: Math.round(v.y) };
      }),
      cam: () => [camYaw, camPitch, camZoom, camera.orthographicVerticalSize],
      level: () => levelIndex,
      stage: () => [W(), H()]
    };
    if (new URLSearchParams(location.search).get("fps") === "1") {
      const ft = makeText("", 26, "#ffffff");
      ft.stroke = 4;
      ft.strokeColor = "#000000";
      ft.align = "left";
      ft.width = 220;
      ft.x = 16;
      ft.y = 136;
      ui.addChild(ft);
      let frames = 0, t0 = Date.now();
      Laya.timer.frameLoop(1, null, () => {
        frames++;
        const dt = Date.now() - t0;
        if (dt >= 500) {
          ft.text = `FPS ${Math.round(frames * 1e3 / dt)}`;
          frames = 0;
          t0 = Date.now();
        }
      });
    }
    grantPack();
    console.log("RR_ITEM_SAVE", JSON.stringify(__spreadValues({ granted: packGranted }, inv)));
    buildTruckBody();
    rebuildRoom(true);
    ensureCrew();
    renderUI();
  }
  window.$_main_ = () => bootMover();
})();
