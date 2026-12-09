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
    LEVELS2.forEach((L2, i) => {
      const sol = solve(cloneLevel(L2));
      assert(!!sol, `${L2.name} unsolvable`);
      const s = cloneLevel(L2);
      for (const si of sol) assert(!!clickStack(s, si), `${L2.name} click ${si}`);
      assert(s.status === "won", `${L2.name} solution should win, got ${s.status}`);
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
    const peaks = LEVELS2.map((L2) => {
      const s = cloneLevel(L2);
      for (const si of solve(cloneLevel(L2))) clickStack(s, si);
      return s.peak;
    });
    LEVELS2.forEach((L2, i) => assert(starsOf(__spreadProps(__spreadValues({}, cloneLevel(L2)), { status: "won", peak: peaks[i] }), L2) === 3, `${L2.name} DFS 解法应 3★ (peak ${peaks[i]} / ${L2.star3MaxPeak})`));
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
    L1_STEP: ["点一下红沙发，它就上车啦", "再点一个红沙发，第3件凑满就打包～", "红的打包走啦！接着点黄纸箱吧"],
    L2_BURIED: "上面压着的，要先拿走哦",
    L3_INTRO: "蓝色来啦～先拿最上面的",
    BURIED: "先拿最上面的",
    BUSY: "搬工还在路上",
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
  var KEY = { 红: "red", 黄: "yellow", 蓝: "blue", 绿: "green" };
  var MAIN_HEX = { 红: "#ca3f30", 黄: "#f1c40f", 蓝: "#549fe9", 绿: "#4f8d3e" };
  var DIM = "#676767";
  var OUTLINE = "#fff3c0";
  var MOVER_HEX = "#7a5cc4";
  var Main = class extends Laya.Script {
    onStart() {
      boot();
    }
  };
  Main = __decorateClass([
    regClass("e60XQm7tTY2BwFAdxb8D1g")
  ], Main);
  var L = null;
  var TEX = {};
  function boot() {
    return __async(this, null, function* () {
      L = yield Laya.loader.fetch("res2d/layout.json", "json");
      const files = (yield Laya.loader.fetch("res2d/files.json", "json")) || [];
      const texs = yield Promise.all(files.map((f) => Laya.loader.load("res2d/" + f)));
      files.forEach((f, i) => texs[i] && (TEX[f.replace(/\.png$/, "")] = texs[i]));
      console.log("RR_ART", files.length ? files.join(",") : "none (placeholders)");
      start();
    });
  }
  function mulHex(hex, tint) {
    if (!tint) return hex;
    const a = parseInt(hex.slice(1, 7), 16), b = parseInt(tint.slice(1, 7), 16);
    const ch = (s) => Math.round((a >> s & 255) * (b >> s & 255) / 255);
    return "#" + (1 << 24 | ch(16) << 16 | ch(8) << 8 | ch(0)).toString(16).slice(1);
  }
  var lighten = (hex, k) => mulHex("#" + hex.slice(1).replace(/../g, (h) => Math.min(255, Math.round(parseInt(h, 16) + (255 - parseInt(h, 16)) * k)).toString(16).padStart(2, "0")), null);
  function paint(g, key, tint, placeholder) {
    const s = L.sprites[key];
    const t = TEX[key];
    const k = key.startsWith("furn_") ? L.furnScale : 1;
    if (t) g.drawTexture(t, -s.anchor[0] * k, -s.anchor[1] * k, t.width / L.texScale * k, t.height / L.texScale * k, null, 1, tint);
    else placeholder(s.size[0], s.size[1], s.anchor[0], s.anchor[1]);
  }
  function isoBox(g, w, hv, hex, tint) {
    const a = w / 2, b = w / 4, line = mulHex("#3a2a20", tint);
    g.drawPoly(0, 0, [-a, 0, 0, b, 0, b - hv, -a, -hv], mulHex(hex, tint), line, 2);
    g.drawPoly(0, 0, [0, b, a, 0, a, -hv, 0, b - hv], mulHex(mulHex(hex, "#c8c8c8"), tint), line, 2);
    g.drawPoly(0, 0, [-a, -hv, 0, -b - hv, a, -hv, 0, b - hv], mulHex(lighten(hex, 0.35), tint), line, 2);
  }
  function furnSprite(c, tint) {
    var _a;
    const sp = new Laya.Sprite();
    const key = "furn_" + ((_a = KEY[c]) != null ? _a : "red");
    paint(sp.graphics, key, tint, (w) => {
      var _a2;
      return isoBox(sp.graphics, w, L.sprites[key].stackH, (_a2 = MAIN_HEX[c]) != null ? _a2 : "#999999", tint);
    });
    return sp;
  }
  function start() {
    const SLOW = Math.max(1, Number(new URLSearchParams(location.search).get("slow")) || 1);
    try {
      runLogicCheck();
    } catch (e) {
      console.error(e);
    }
    const W = () => Laya.stage.width;
    const H = () => Laya.stage.height;
    const TW = L.tile[0] / 2, TH = L.tile[1] / 2;
    const iso = (gx, gy) => [L.origin[0] + (gx - gy) * TW, L.origin[1] + (gx + gy) * TH];
    const TRUCK = L.truck.at;
    let levelIndex = Math.max(0, Math.min(LEVELS2.length - 1, (Number(new URLSearchParams(location.search).get("lv")) || 1) - 1));
    const SLOTS_Q = Number(new URLSearchParams(location.search).get("slots")) || 0;
    const newState = () => {
      const st = cloneLevel(LEVELS2[levelIndex]);
      if (SLOTS_Q > 0) st.slotCount = st.slotBase = SLOTS_Q;
      return st;
    };
    let state = newState();
    let flashMsg = "", flashUntil = 0;
    let cargo = [];
    let packSeq = 0, packing = 0, lostAt = 0, animGen = 0;
    let stackSprites = [];
    let tempSprites = [];
    let cleaned = [];
    const held = /* @__PURE__ */ new Set();
    const world = new Laya.Sprite();
    Laya.stage.addChild(world);
    Laya.stage.bgColor = "#d7a28a";
    const ZC = [375, 860];
    world.pivotX = ZC[0];
    world.pivotY = ZC[1];
    world.x = ZC[0];
    world.y = ZC[1];
    const depth = (sp, sub = 0) => sp.zOrder = Math.round(sp.y * 10) + sub;
    const add = (sp, x, y, sub = 0) => {
      sp.pos(x, y);
      world.addChild(sp);
      depth(sp, sub);
      return sp;
    };
    const room = new Laya.Sprite();
    paint(room.graphics, "room", null, () => {
      const g = room.graphics, c = (x, y) => iso(x, y);
      const F = L.floor;
      const [t, r, b, l] = [c(-F, -F), c(F, -F), c(F, F), c(-F, F)];
      const WALL = 150;
      g.drawPoly(0, 0, [l[0], l[1], t[0], t[1], t[0], t[1] - WALL, l[0], l[1] - WALL], "#e9d3b8", "#b8916a", 2);
      g.drawPoly(0, 0, [t[0], t[1], r[0], r[1], r[0], r[1] - WALL, t[0], t[1] - WALL], "#f3e2cc", "#b8916a", 2);
      g.drawPoly(0, 0, [t[0], t[1], r[0], r[1], b[0], b[1], l[0], l[1]], "#c99a6b", "#8a6240", 3);
      for (let k = -1; k <= 1; k++) {
        const a = c(k * F / 2, -F), z = c(k * F / 2, F), p = c(-F, k * F / 2), q = c(F, k * F / 2);
        g.drawLine(a[0], a[1], z[0], z[1], "#b8885a", 1);
        g.drawLine(p[0], p[1], q[0], q[1], "#b8885a", 1);
      }
    });
    if (TEX.room) room.pos(L.origin[0], L.origin[1]);
    room.zOrder = -1e6;
    world.addChild(room);
    const truck = new Laya.Sprite();
    paint(truck.graphics, "truck", null, (w, h, ax, ay) => {
      const g = truck.graphics;
      g.drawRect(-ax, -ay + 40, w, h - 70, "#8fd3c1", "#3d6f62", 3);
      g.drawRect(-ax + 14, -ay + 52, w - 28, 50, "#cfeee5", null, 0);
      g.drawRect(-ax, -ay + h - 62, w, 32, "#6fb7a4", "#3d6f62", 2);
      for (const x of [-250, -150, 150, 250]) g.drawCircle(x, -18, 20, "#33363b", "#111", 2);
    });
    add(truck, TRUCK[0], TRUCK[1]);
    const tailgate = new Laya.Sprite();
    if (TEX.truck_tailgate) tailgate.graphics.drawTexture(TEX.truck_tailgate, -L.sprites.truck.anchor[0], -L.sprites.truck.anchor[1], TEX.truck_tailgate.width / L.texScale, TEX.truck_tailgate.height / L.texScale);
    tailgate.visible = false;
    add(tailgate, TRUCK[0], TRUCK[1]);
    const slotXY = (i) => {
      const s = L.truck.slots, k = Math.min(i, s.length - 1);
      return [TRUCK[0] + s[k][0], TRUCK[1] + s[k][1] - (i - k) * 40];
    };
    const CARGO_Z = Math.round(TRUCK[1] * 10) + 1;
    const nStacks = () => LEVELS2[levelIndex].stacks.length;
    function stackGrid(si) {
      var _a, _b;
      const n = nStacks();
      if (si >= n) return L.temp[si - n];
      return (_b = (_a = L.stacks[n]) == null ? void 0 : _a[si]) != null ? _b : [(si - (n - 1) / 2) * 1.2, 0];
    }
    const stackH = (c) => {
      var _a;
      return L.sprites["furn_" + ((_a = KEY[c]) != null ? _a : "red")].stackH * L.furnScale;
    };
    function itemXY(si, bi) {
      const [x, y] = iso(...stackGrid(si));
      let up = 0;
      for (let j = 0; j < bi; j++) up += stackH(state.stacks[si][j]);
      return [x, y - up];
    }
    const MS = L.sprites.mover;
    const LOOP = { idle: true, walk: true, carry_walk: true, lift: false, drop: false };
    const setOf = (dir) => dir === "up" ? __spreadProps(__spreadValues({}, MS), { scale: 1 }) : __spreadProps(__spreadValues({}, MS.down), { scale: MS.down.scale });
    const frameCache = {};
    function moverFrames(dir, anim) {
      const key = "mover_" + anim + "_" + dir;
      const t = TEX[key];
      if (!t) return null;
      if (!frameCache[key]) {
        const fw = setOf(dir).size[0] * L.texScale, n = Math.max(1, Math.round(t.width / fw));
        frameCache[key] = Array.from({ length: n }, (_, i) => Laya.Texture.create(t, i * fw, 0, fw, t.height));
      }
      return frameCache[key];
    }
    const nFrames = (m, anim) => {
      var _a, _b;
      return (_b = (_a = moverFrames(m.dir, anim)) == null ? void 0 : _a.length) != null ? _b : MS.placeholderFrames[anim];
    };
    function handLocal(m) {
      var _a, _b, _c;
      const c = setOf(m.dir), h = (_c = (_b = (_a = c.handFrames) == null ? void 0 : _a[m.anim]) == null ? void 0 : _b[m.f]) != null ? _c : c.hand;
      return [h[0] * c.scale, h[1] * c.scale];
    }
    const carried = (m) => m.sp.numChildren > 1 ? m.sp.getChildAt(m.sp.getChildIndex(m.body) === 0 ? 1 : 0) : null;
    function syncHand(m) {
      const f = carried(m);
      if (!f) return;
      m.sp.setChildIndex(f, m.dir === "up" ? 0 : 1);
      const [x, y] = handLocal(m);
      f.pos(x, y);
      f.scaleX = L.handScale * m.sp.scaleX;
    }
    function drawMover(m) {
      const g = m.body.graphics;
      g.clear();
      const fr = moverFrames(m.dir, m.anim);
      if (fr) {
        const c = setOf(m.dir);
        g.drawTexture(fr[m.f], -c.anchor[0] * c.scale, -c.anchor[1] * c.scale, c.size[0] * c.scale, c.size[1] * c.scale);
        return;
      }
      const walk = m.anim === "walk" || m.anim === "carry_walk";
      const leg = walk ? m.f % 2 ? 7 : -7 : 0;
      const n = nFrames(m, m.anim);
      const armUp = m.anim === "carry_walk" ? 1 : m.anim === "lift" ? m.f / (n - 1) : m.anim === "drop" ? 1 - m.f / (n - 1) : 0;
      const bob = m.anim === "idle" && m.f % 2 ? 2 : 0;
      g.drawRect(-14 + leg, -36, 11, 36, "#3b3150", null, 0);
      g.drawRect(3 - leg, -36, 11, 36, "#3b3150", null, 0);
      g.drawRect(-20, -92 + bob, 40, 60, MOVER_HEX, "#2c2140", 2);
      g.drawCircle(0, -104 + bob, 15, "#f3d2b3", "#2c2140", 2);
      g.drawRect(8, -84 + bob - armUp * 14, 26 + armUp * 4, 10, "#f3d2b3", "#2c2140", 1);
    }
    function setDir(m, dir) {
      if (m.dir === dir) return;
      m.dir = dir;
      drawMover(m);
      syncHand(m);
    }
    function play(m, anim) {
      if (m.anim === anim && LOOP[anim]) return;
      m.anim = anim;
      m.t = 0;
      m.f = 0;
      drawMover(m);
      syncHand(m);
    }
    const crew = [];
    const homeXY = (i) => [TRUCK[0] + L.truck.homes[i][0], TRUCK[1] + L.truck.homes[i][1]];
    for (let i = 0; i < 4; i++) {
      const sp = new Laya.Sprite(), body = new Laya.Sprite();
      sp.addChild(body);
      const m = { sp, body, anim: "", t: 0, f: 0, busy: false, dir: "down" };
      crew.push(m);
      add(sp, ...homeXY(i), 5);
      play(m, "idle");
    }
    const face = (m, x) => {
      if (Math.abs(x - m.sp.x) > 1) {
        m.sp.scaleX = x > m.sp.x ? 1 : -1;
        syncHand(m);
      }
    };
    let crewLogged = -1;
    const logCrew = () => {
      const n = crew.filter((m) => m.busy).length;
      if (n !== crewLogged) {
        crewLogged = n;
        console.log(`RR_CREW ${n}/4`);
      }
    };
    function idleCrew() {
      crew.forEach((m, i) => {
        var _a;
        if (m.busy) return;
        Laya.Tween.killAll(m.sp);
        m.sp.pos(...homeXY(i));
        m.sp.scaleX = m.sp.x < 375 ? 1 : -1;
        (_a = carried(m)) == null ? void 0 : _a.destroy();
        m.dir = "down";
        play(m, "idle");
      });
    }
    Laya.timer.frameLoop(1, null, () => {
      const dt = Laya.timer.delta;
      for (const m of crew) {
        m.t += dt;
        const n = nFrames(m, m.anim);
        const raw = Math.floor(m.t * MS.fps[m.anim] / 1e3);
        const f = LOOP[m.anim] ? raw % n : Math.min(n - 1, raw);
        if (f !== m.f) {
          m.f = f;
          drawMover(m);
          syncHand(m);
        }
        depth(m.sp, 5);
      }
    });
    function walkTo(m, [x, y], ms, then) {
      face(m, x);
      if (Math.abs(y - m.sp.y) > 1) setDir(m, y < m.sp.y ? "up" : "down");
      play(m, m.sp.numChildren > 1 ? "carry_walk" : "walk");
      const gen = animGen;
      Laya.Tween.create(m.sp).to("x", x).to("y", y).duration(ms * SLOW).then(() => gen === animGen && then());
    }
    function puff(x, y, n, color, r) {
      for (let i = 0; i < n; i++) {
        const p = new Laya.Sprite();
        p.graphics.drawRect(-6, -6, 12, 12, color, null, 0);
        add(p, x, y, 9);
        const a = i / n * Math.PI * 2;
        Laya.Tween.create(p).to("x", x + Math.cos(a) * r).to("y", y + Math.sin(a) * r * 0.5 - 30).to("scaleX", 0.2).to("scaleY", 0.2).to("alpha", 0).duration(380 + i * 15).then(() => p.destroy());
      }
    }
    function rebuildRoom() {
      for (const col of stackSprites) for (const s of col) if (!held.has(s)) s.destroy();
      for (const s of tempSprites) if (!held.has(s)) s.destroy();
      stackSprites = [];
      tempSprites = [];
      state.stacks.forEach((st, si) => {
        var _a;
        if (st.length === 0 && !cleaned[si] && ((_a = LEVELS2[levelIndex].stacks[si]) == null ? void 0 : _a.length)) {
          cleaned[si] = true;
          const [x, y] = iso(...stackGrid(si));
          puff(x, y - 20, 10, "#fff1b0", 70);
        }
        stackSprites.push(st.map((c, bi) => {
          const top = bi === st.length - 1;
          const sp = furnSprite(c, top ? null : DIM);
          if (top) sp.filters = [new Laya.GlowFilter(OUTLINE, 10, 0, 0)];
          const [x, y] = itemXY(si, bi);
          add(sp, x, y, 0);
          sp.zOrder = Math.round(iso(...stackGrid(si))[1] * 10) + bi;
          return sp;
        }));
      });
      if (levelIndex >= ITEMS_FROM_LEVEL) state.temp.forEach((c, k) => {
        const sp = furnSprite(c, null);
        sp.scale(L.tempScale, L.tempScale);
        add(sp, ...iso(...L.temp[k]));
        tempSprites.push(sp);
      });
    }
    function cargoSprite(c, x, y) {
      const sp = furnSprite(c, null);
      sp.scale(L.cargoScale, L.cargoScale);
      sp.pos(x, y);
      world.addChild(sp);
      sp.zOrder = CARGO_Z;
      return sp;
    }
    function placeCargo() {
      cargo.forEach((e, i) => {
        if (!e.sp) return;
        const [x, y] = slotXY(i);
        if (Math.abs(e.sp.x - x) < 0.5 && Math.abs(e.sp.y - y) < 0.5) return;
        Laya.Tween.killAll(e.sp);
        Laya.Tween.create(e.sp).to("x", x).to("y", y).duration(200 * SLOW);
      });
    }
    function land(e) {
      const i = cargo.indexOf(e);
      if (i < 0 || e.sp) return;
      e.sp = cargoSprite(e.c, ...slotXY(i));
      console.log("RR_LAND", i, e.c, Math.round(Laya.timer.currTimer));
      tryPack(e.pack);
      renderUI();
    }
    function packSprite(c) {
      var _a;
      const sp = new Laya.Sprite();
      paint(sp.graphics, "packbox", null, (w) => isoBox(sp.graphics, w, L.sprites.packbox.stackH, "#d9a86c", null));
      const tag = TEX.packbox_tag;
      const col = (_a = MAIN_HEX[c]) != null ? _a : "#ffffff";
      const s = L.sprites.packbox;
      if (tag) sp.graphics.drawTexture(tag, -s.anchor[0], -s.anchor[1], tag.width / L.texScale, tag.height / L.texScale, null, 1, col);
      else {
        const a = s.size[0] / 2, hv = s.stackH;
        sp.graphics.drawPoly(0, 0, [-a, -hv * 0.55, 0, a / 2 - hv * 0.55, 0, a / 2 - hv * 0.3, -a, -hv * 0.3], mulHex("#ffffff", col), null, 0);
      }
      return sp;
    }
    function tryPack(id) {
      const g = id ? cargo.filter((x) => x.pack === id) : [];
      if (g.length !== 3 || g.some((x) => !x.sp)) return;
      const gen = animGen;
      packing++;
      console.log("RR_PACK", g[0].c, "slots", g.map((x) => cargo.indexOf(x)).join(","));
      const mx = g[1].sp.x, my = g[1].sp.y;
      for (const x of g) {
        Laya.Tween.killAll(x.sp);
        Laya.Tween.create(x.sp).to("x", mx).to("y", my - 20).to("scaleX", 0.15).to("scaleY", 0.15).duration(260 * SLOW);
      }
      Laya.timer.once(260 * SLOW, null, () => {
        if (gen !== animGen) return;
        for (const x of g) x.sp.destroy();
        cargo = cargo.filter((x) => !g.includes(x));
        if (levelIndex === 0 && g[0].c === "红") l1RedPacked = true;
        const box = packSprite(g[0].c);
        box.pos(mx, my);
        world.addChild(box);
        box.zOrder = CARGO_Z + 1;
        puff(mx, my - 30, 6, "#ffffff", 50);
        Laya.Tween.create(box).to("y", my - 60).duration(180 * SLOW).then(() => Laya.Tween.create(box).to("y", my - 600).to("scaleX", 0.5).to("scaleY", 0.5).to("alpha", 0.3).duration(420 * SLOW).then(() => {
          box.destroy();
          if (gen !== animGen) return;
          packing--;
          renderUI();
        }));
        placeCargo();
        renderUI();
      });
    }
    const stackQ = [];
    const stackWait = [];
    function carry(mi, sp, si, e) {
      const m = crew[mi];
      const gen = animGen;
      const live = () => gen === animGen;
      m.busy = true;
      logCrew();
      const [sx, sy] = stackGrid(si);
      const [dxg, dyg] = L.door;
      const dl = Math.hypot(dxg - sx, dyg - sy) || 1;
      const ux = (dxg - sx) / dl, uy = (dyg - sy) / dl;
      const R = 0.62;
      const at = (k) => iso(sx + ux * (R + 0.42 * k), sy + uy * (R + 0.42 * k));
      const door = iso(dxg, dyg);
      const q = stackQ[si] || (stackQ[si] = []);
      const ticket = {};
      const ahead = q.length;
      q.push(ticket);
      let released = false;
      const release = () => {
        var _a, _b;
        if (released) return;
        released = true;
        const i = q.indexOf(ticket);
        if (i < 0) return;
        q.splice(i, 1);
        if (i === 0) (_b = (_a = stackWait[si]) == null ? void 0 : _a.shift()) == null ? void 0 : _b();
      };
      const finish = () => {
        m.busy = false;
        setDir(m, "down");
        play(m, "idle");
        m.sp.scaleX = m.sp.x < 375 ? 1 : -1;
        logCrew();
        renderUI();
      };
      const arrive = () => {
        if (!live()) return;
        if (q[0] === ticket) {
          const [px, py] = at(0);
          if (Math.abs(m.sp.x - px) < 1 && Math.abs(m.sp.y - py) < 1) pickup();
          else walkTo(m, [px, py], 160, pickup);
          return;
        }
        play(m, "idle");
        (stackWait[si] || (stackWait[si] = [])).push(arrive);
      };
      walkTo(m, door, 180, () => walkTo(m, at(ahead), 220, arrive));
      const pickup = () => {
        face(m, iso(sx, sy)[0]);
        setDir(m, "up");
        play(m, "lift");
        Laya.timer.once(200 * SLOW, null, () => {
          if (!live()) return;
          const [ix, iy] = iso(sx, sy);
          puff(ix, iy - 30, 6, "#ffffff", 40);
          if (sp && !sp.destroyed) {
            held.add(sp);
            sp.removeSelf();
            sp.filters = null;
            sp.zOrder = 0;
            m.sp.addChild(sp);
            sp.scaleY = L.handScale;
            syncHand(m);
          }
          Laya.timer.once(175 * SLOW, null, () => {
            if (!live()) return;
            walkTo(m, door, 200, () => {
              release();
              console.log("RR_RELEASE", mi, si, Math.round(Laya.timer.currTimer));
              const bay = () => slotXY(Math.max(0, cargo.indexOf(e)));
              walkTo(m, [bay()[0], TRUCK[1] + L.truck.dropDy], 220, () => {
                face(m, bay()[0] + 1);
                setDir(m, "down");
                play(m, "drop");
                Laya.timer.once(165 * SLOW, null, () => {
                  if (!live()) return;
                  const done = () => {
                    held.delete(sp);
                    land(e);
                    walkTo(m, homeXY(mi), 240, finish);
                  };
                  if (!sp || sp.destroyed) return done();
                  const hl = handLocal(m), hx = m.sp.x + hl[0] * m.sp.scaleX, hy = m.sp.y + hl[1];
                  sp.removeSelf();
                  sp.scale(L.handScale, L.handScale);
                  add(sp, hx, hy);
                  sp.zOrder = CARGO_Z + 1;
                  const [bx, by] = bay();
                  const k = L.cargoScale;
                  Laya.Tween.create(sp).to("x", bx).to("y", by - 12).to("scaleX", k * 1.1).to("scaleY", k * 1.1).duration(160 * SLOW).then(() => {
                    if (!live()) return;
                    Laya.Tween.create(sp).to("y", by).to("scaleX", k).to("scaleY", k * 0.9).duration(80 * SLOW).then(() => {
                      if (!live()) return;
                      sp.destroy();
                      done();
                    });
                  });
                });
              });
            });
          });
        });
      };
    }
    function abortAnims() {
      var _a;
      animGen++;
      for (const m of crew) m.busy = false;
      logCrew();
      for (const q of [...stackQ, ...stackWait]) if (q) q.length = 0;
      for (const e of cargo) (_a = e.sp) == null ? void 0 : _a.destroy();
      cargo = [];
      packing = 0;
      for (const s of held) if (!s.destroyed) s.destroy();
      held.clear();
      idleCrew();
    }
    const ui = new Laya.Sprite();
    Laya.stage.addChild(ui);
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
      const g = sp.graphics;
      const redraw = (p) => {
        g.clear();
        g.drawRoundRect(0, 0, 210, 78, 28, 28, 28, 28, p ? "#6a8f7a" : "#7fb392", "#ffffff", 3);
        g.drawRoundRect(6, 6, 198, 66, 24, 24, 24, 24, p ? "#5e8570" : "#8fc2a0", null, 0);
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
    const title = makeText("软软整理", 36, "#ffffff");
    const status = makeText("", 22, "#ffffff");
    const banner = makeText("", 46, "#ffffff");
    banner.bold = true;
    banner.leading = 12;
    banner.mouseEnabled = false;
    const hud = new Laya.Sprite();
    const overlay = new Laya.Sprite();
    overlay.mouseEnabled = false;
    const ruleTx = makeText(COPY.RULE, 22, "#fff3c4");
    const bubble = new Laya.Sprite();
    bubble.mouseEnabled = false;
    const bubbleTx = makeText("", 30, "#5a3d1a");
    bubble.addChild(bubbleTx);
    const ITEM_BAR = 154;
    const itemBar = new Laya.Sprite();
    for (const n of [hud, title, ruleTx, status, itemBar, overlay, banner, bubble]) ui.addChild(n);
    let bubbleUntil = 0;
    const showBubble = (t, ms) => {
      bubbleTx.text = t;
      bubble.visible = true;
      bubbleUntil = Date.now() + ms;
      Laya.timer.once(ms, bubble, renderUI);
    };
    let l1EverLost = false, l1RedPacked = false, l1RedClicks = 0, buriedHintShown = false;
    function loadLevel(i) {
      if (levelIndex === 0 && state.status === "lost") l1EverLost = true;
      abortAnims();
      levelIndex = i;
      state = newState();
      flashMsg = "";
      cleaned = [];
      l1RedPacked = false;
      l1RedClicks = 0;
      buriedHintShown = false;
      bubble.visible = false;
      if (levelIndex === 2) showBubble(COPY.L3_INTRO, 2500);
      rebuildRoom();
      renderUI();
    }
    const btnRestart = makeButton(COPY.BTN_RETRY, () => loadLevel(levelIndex));
    const btnNext = makeButton(COPY.BTN_NEXT, () => levelIndex < LEVELS2.length - 1 && loadLevel(levelIndex + 1));
    ui.addChild(btnRestart);
    ui.addChild(btnNext);
    const flash = (msg, ms) => {
      flashMsg = msg;
      flashUntil = Date.now() + ms;
    };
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
      const mi = crew.findIndex((m) => !m.busy);
      if (mi < 0) {
        console.log("RR_BUSY_REJECT");
        flash(COPY.BUSY, 700);
        renderUI();
        return;
      }
      const sp = isTemp ? tempSprites[si - nS] : (_a = stackSprites[si]) == null ? void 0 : _a[bi];
      const r = isTemp ? clickTemp(state, si - nS) : clickStack(state, si, bi);
      if (!r) return;
      const e = { c: r.color, sp: null, pack: 0 };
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
      if (sp) held.add(sp);
      rebuildRoom();
      const top = isTemp ? null : (_b = stackSprites[si]) == null ? void 0 : _b[st.length - 1];
      if (top) {
        top.scale(1.12, 1.12);
        Laya.Tween.create(top).to("scaleX", 1).to("scaleY", 1).duration(220);
      }
      carry(mi, sp != null ? sp : null, si, e);
      renderUI();
    }
    function itemStage(si, bi) {
      var _a, _b;
      const nS = state.stacks.length;
      const sp = si >= nS ? tempSprites[si - nS] : (_a = stackSprites[si]) == null ? void 0 : _a[bi];
      if (!sp || sp.destroyed || held.has(sp)) return null;
      const c = si >= nS ? state.temp[si - nS] : state.stacks[si][bi];
      const s = L.sprites["furn_" + ((_b = KEY[c]) != null ? _b : "red")];
      const p = world.localToGlobal(new Laya.Point(sp.x, sp.y - s.size[1] * L.furnScale * 0.45 * sp.scaleY), true);
      return [p.x, p.y];
    }
    function pickAt(x, y) {
      let best = null;
      let bd = 70 * world.scaleX;
      const test = (si, bi) => {
        const v = itemStage(si, bi);
        const d = v ? Math.hypot(v[0] - x, v[1] - y) : Infinity;
        if (d < bd) {
          bd = d;
          best = [si, bi];
        }
      };
      state.stacks.forEach((st, si) => st.forEach((_, bi) => test(si, bi)));
      state.temp.forEach((_, k) => test(state.stacks.length + k, 0));
      return best;
    }
    const STAR = [0, -14, 4, -4, 14, -4, 6, 2, 9, 14, 0, 7, -9, 14, -6, 2, -14, -4, -4, -4];
    const drawStars = (g, x0, y, lit, k, step) => {
      for (let i = 0; i < 3; i++) g.drawPoly(x0 + i * step, y, STAR.map((v) => v * k), i < lit ? "#ffd56a" : "#5a6570", "#222", 1 + k);
    };
    let endLogged = "";
    function renderUI() {
      var _a;
      const w = W(), h = H();
      title.width = w;
      title.y = 10;
      hud.removeChildren();
      const badge = new Laya.Sprite();
      badge.graphics.drawRoundRect(0, 0, 86, 52, 26, 26, 26, 26, "#f4e3c2", "#c9a56a", 3);
      const lvTx = makeText(String(levelIndex + 1), 28, "#5a3d1a");
      lvTx.width = 86;
      lvTx.height = 52;
      lvTx.valign = "middle";
      badge.addChild(lvTx);
      badge.pos(24, 42);
      hud.addChild(badge);
      const nStars = starsOf(state, LEVELS2[levelIndex]);
      const stars = new Laya.Sprite();
      drawStars(stars.graphics, 16, 16, nStars, 1, 40);
      stars.pos(w / 2 - 56, 48);
      hud.addChild(stars);
      const nameTx = makeText((_a = LEVEL_TITLE[levelIndex]) != null ? _a : "", 22, "#f0e6d8");
      nameTx.width = w;
      nameTx.y = 85;
      hud.addChild(nameTx);
      ruleTx.visible = levelIndex === 0 && state.status === "playing";
      ruleTx.width = w;
      ruleTx.y = 114;
      status.text = COPY.STATUS_TRUCK(state.car.length, state.slotCount) + (flashMsg && Date.now() < flashUntil ? " · " + flashMsg : "");
      status.visible = state.status === "playing";
      tailgate.visible = state.slotCount > 7;
      status.width = w;
      status.y = h - ITEM_BAR - 46;
      itemBar.graphics.clear();
      itemBar.graphics.drawRect(0, h - ITEM_BAR, w, ITEM_BAR, "rgba(0,0,0,0.12)", null, 0);
      const busy = crew.some((m) => m.busy);
      const endReady = state.status === "won" ? !busy && packing === 0 : state.status === "lost" ? cargo.every((e) => e.sp) || Date.now() - lostAt >= 8e3 : false;
      btnNext.visible = levelIndex < LEVELS2.length - 1 && state.status === "won" && endReady;
      btnRestart.visible = !btnNext.visible && !(levelIndex === 0 && state.status === "playing" && !l1EverLost) && (state.status === "playing" || endReady);
      btnRestart.pos(w / 2 - 105, h - 100);
      btnNext.pos(w / 2 - 105, h - 100);
      overlay.graphics.clear();
      banner.visible = endReady;
      banner.text = state.status === "won" ? WIN_COPY[levelIndex] : state.status === "lost" ? LOSE_COPY[levelIndex] : "";
      banner.width = w;
      banner.y = Math.floor(h * 0.3);
      banner.color = state.status === "lost" ? "#fff1e6" : "#2ecc71";
      banner.stroke = 6;
      banner.strokeColor = "#111111";
      if (endReady) {
        const starH = state.status === "won" ? 96 : 0;
        overlay.graphics.drawRoundRect(24, banner.y - 36 - starH, w - 48, banner.textHeight + 72 + starH, 32, 32, 32, 32, "rgba(20,24,32,0.55)", null, 0);
        if (starH) drawStars(overlay.graphics, w / 2 - 100, banner.y - 36 - starH / 2 + 18, nStars, 3, 100);
        if (endLogged !== state.status + levelIndex) {
          endLogged = state.status + levelIndex;
          console.log(
            "RR_END",
            state.status,
            "inflight",
            cargo.filter((e) => !e.sp).length,
            state.status === "lost" ? "waited " + (Date.now() - lostAt) : `stars ${nStars} peak ${state.peak}/${LEVELS2[levelIndex].star3MaxPeak}`
          );
        }
      } else endLogged = "";
      if (state.status !== "playing") bubble.visible = false;
      else if (levelIndex === 0) {
        const reds = Math.min(3, l1RedClicks);
        bubbleTx.text = `${COPY.L1_STEP[l1RedPacked ? 2 : reds >= 1 ? 1 : 0]}  已收 ${reds}/3 件同款`;
        bubble.visible = true;
      } else if (Date.now() >= bubbleUntil) bubble.visible = false;
      if (bubble.visible) {
        const bw = Math.min(w - 60, bubbleTx.textWidth + 64), bh = 70;
        bubble.graphics.clear();
        bubble.graphics.drawRoundRect(0, 0, bw, bh, 28, 28, 28, 28, "#fff6e4", "#c9a56a", 3);
        bubble.pos((w - bw) / 2, 150);
        bubbleTx.width = bw;
        bubbleTx.height = bh;
        bubbleTx.valign = "middle";
      }
      ui.setChildIndex(btnRestart, ui.numChildren - 1);
      ui.setChildIndex(btnNext, ui.numChildren - 1);
    }
    const ZMIN = 0.8, ZMAX = 1.6;
    let zoom = 1, pinch0 = 0, zoom0 = 1, lastTap = 0, lastX = 0, lastY = 0, multi = false;
    const setZoom = (z) => {
      zoom = Math.max(ZMIN, Math.min(ZMAX, z));
      world.scale(zoom, zoom);
    };
    const touchDist = () => {
      const t = Laya.InputManager.touches;
      return t.length >= 2 ? Math.hypot(t[0].pos.x - t[1].pos.x, t[0].pos.y - t[1].pos.y) : 0;
    };
    Laya.stage.on(Laya.Event.MOUSE_DOWN, null, () => {
      const d = touchDist();
      if (d > 0) {
        pinch0 = d;
        zoom0 = zoom;
        multi = true;
      } else if (Laya.InputManager.touches.length <= 1) multi = false;
    });
    Laya.stage.on(Laya.Event.MOUSE_MOVE, null, () => {
      const d = touchDist();
      if (d > 0 && pinch0 > 0) setZoom(zoom0 * d / pinch0);
    });
    Laya.stage.on(Laya.Event.MOUSE_UP, null, (e) => {
      if (Laya.InputManager.touches.length > 1) return;
      if (multi) {
        if (Laya.InputManager.touches.length === 0) {
          multi = false;
          pinch0 = 0;
        }
        return;
      }
      const y = e.stageY;
      if (y < 130 || y > H() - ITEM_BAR) return;
      const hit = pickAt(e.stageX, y);
      if (hit) {
        lastTap = 0;
        onStackClick(hit[0], hit[1]);
        return;
      }
      const now = Laya.timer.currTimer;
      if (now - lastTap < 900 && Math.hypot(e.stageX - lastX, y - lastY) < 60) {
        lastTap = 0;
        Laya.Tween.create(world).to("scaleX", 1).to("scaleY", 1).duration(300).then(() => zoom = 1);
      } else {
        lastTap = now;
        lastX = e.stageX;
        lastY = y;
      }
    });
    Laya.stage.on(Laya.Event.RESIZE, null, renderUI);
    globalThis.__rr = {
      items: () => state.stacks.map((st, si) => st.map((c, bi) => {
        const v = itemStage(si, bi);
        return v && { si, bi, c, x: Math.round(v[0]), y: Math.round(v[1]) };
      })),
      state: () => JSON.parse(JSON.stringify(state)),
      cargo: () => cargo.map((e) => [e.c, !!e.sp, e.pack]),
      level: () => levelIndex,
      stage: () => [W(), H()],
      zoom: (z) => z ? setZoom(z) : zoom,
      movers: () => crew.map((m) => ({ dir: m.dir, anim: m.anim, f: m.f, x: Math.round(m.sp.x), y: Math.round(m.sp.y), sx: m.sp.scaleX, kids: m.sp.numChildren, carryIdx: m.sp.numChildren > 1 ? m.sp.getChildIndex(m.body) === 0 ? 1 : 0 : -1 }))
    };
    if (new URLSearchParams(location.search).get("fps") === "1") {
      const ft = makeText("", 26, "#ffffff");
      ft.stroke = 4;
      ft.strokeColor = "#000000";
      ft.align = "left";
      ft.width = 220;
      ft.pos(16, 136);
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
    rebuildRoom();
    renderUI();
  }
})();
