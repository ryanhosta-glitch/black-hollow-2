import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../north_pole/farm/engine.mjs";
const restore = (s) => E.restore(JSON.stringify(s));
function trade(s) {
  E.open(s);
  while (["live", "event"].includes(s.phase)) {
    if (s.event) E.resolve(s, 1);
    E.tick(s);
  }
  if (s.phase === "closing") E.close(s, true);
}
function finish(s) {
  E.audit(s);
  for (const p of s.math) if (!p.ok) E.answerMath(s, p, p.value);
  E.advance(s);
}
test("31 days with exact balance and portable resume", () => {
  let s = E.fresh(12);
  E.hire(s, 0);
  E.build(s, 0);
  E.build(s, 6);
  E.build(s, 5);
  while (s.phase !== "done") {
    for (let i = 0; i < 9; i++) {
      const n = Math.max(0, 6 - E.qty(s, i));
      E.order(s, i, n, n * E.unit(s, i));
    }
    E.advertise(s, 0, 0, "Trees");
    const a = restore(s);
    trade(s);
    trade(a);
    assert.deepEqual(a, s);
    finish(s);
    s = restore(s);
  }
  assert.equal(s.history.length, 31);
  assert.equal(
    s.cash,
    500000 + s.history.reduce((a, d) => a + E.net(d) + (d.grant || 0), 0),
  );
  assert.equal(
    s.pay,
    s.history.reduce((a, d) => a + d.salary, 0),
  );
  assert(s.history.every((d) => d.sales > 0));
  const oldArchive = structuredClone(s);
  delete oldArchive.look.coat;
  delete oldArchive.look.paint;
  assert.deepEqual(restore(oldArchive), s);
  assert.equal(E.share(2000000), 312500);
});
test("mistakes do not change amounts and block advancement", () => {
  const s = E.fresh(1),
    v = E.unit(s, 0);
  E.order(s, 0, 1, 0);
  assert.equal(s.cash, 500000 - v);
  trade(s);
  E.audit(s);
  E.advance(s);
  assert.equal(s.day, 1);
  E.answerMath(s, s.math[0], v);
  assert.equal(s.d.rewards.length, 0);
});
test("malformed saves, invalid inventory and duplicate charges", () => {
  const s = E.fresh(2);
  for (const x of [
    { cash: 0 },
    { version: 2 },
    { lots: [{ n: -1 }] },
    { math: [{}] },
    { day: 2 },
    { sites: [null] },
  ])
    assert.throws(() => restore({ ...s, ...x }));
  trade(s);
  E.audit(s);
  const a = restore(s);
  E.audit(s);
  assert.deepEqual(a, s);
});
test("paid recovery days stop at Christmas", () => {
  for (const day of [1, 30]) {
    let s = E.fresh(18);
    while (s.day < day) {
      trade(s);
      finish(s);
    }
    s.cash = 0;
    s.d.orders = s.d.opening;
    delete s.d.ledger;
    s = restore(s);
    const pay = s.pay;
    trade(s);
    finish(s);
    assert.equal(s.history.filter((d) => d.takeover).length, day === 1 ? 2 : 1);
    assert.equal(s.pay - pay, 10100 + (day === 1 ? 20000 : 10000));
    restore(s);
  }
});
test("storm and overtime restore, no duplicate sales", () => {
  const s = E.fresh(17);
  E.hire(s, 0);
  E.order(s, 0, 1, 0);
  s.disruption = 0;
  E.open(s);
  s.disruption = s.minute;
  E.tick(s);
  assert.equal(s.phase, "event");
  const a = restore(s);
  E.tick(a);
  assert.deepEqual(a, s);
  E.resolve(s, 2);
  s.minute = s.end - 1;
  s.block = 2;
  s.queue = [{ name: "Pat", budget: 9000, i: 0, wait: 0, limit: 30, group: 0 }];
  E.tick(s);
  assert.equal(s.phase, "closing");
  s.seed = 1;
  E.close(s, true);
  assert.equal(s.d.units[0], 1);
  assert.equal(s.d.wages[0].extra, 8);
  E.close(s, true);
  assert.equal(s.d.units[0], 1);
});
test("weather, construction, resignation, durable stock and awards", () => {
  const s = E.fresh(8);
  E.build(s, 6);
  E.hire(s, 0);
  s.start = 0;
  s.end = 60;
  for (const i of [0, 3, 4]) E.order(s, i, 1, 0);
  assert(!E.qty(s, 4));
  for (let k = 0; k < 3; k++) {
    s.forecast[0] = 2;
    trade(s);
    finish(s);
  }
  assert.equal(s.team.length, 0);
  assert(E.built(s, 6));
  assert(E.grade(s.lots[0]) >= 2);
  E.removeLot(s, 1);
  assert.equal(E.qty(s, 3), 1);
  assert.equal(E.grade(s.lots[1]), 0);
  E.removeLot(s, 0, true);
  assert.equal(s.donated, 0);
});
test("weather reward needs an actual avoided downgrade", () => {
  const s = E.fresh(31);
  E.build(s, 2);
  s.sites[0].left = 0;
  E.order(s, 0, 2, 0);
  s.lots[0].wear = 0.5;
  s.forecast[0] = 2;
  s.start = 0;
  s.end = 1;
  trade(s);
  E.audit(s);
  assert(s.awards.includes("Wind protection"));
  const t = E.fresh(31);
  E.build(t, 2);
  t.sites[0].left = 0;
  t.forecast[0] = 2;
  trade(t);
  E.audit(t);
  assert(!t.awards.includes("Wind protection"));
});
test("no charity bonus for buying and dumping trees or repeated donation", () => {
  const s = E.fresh(1);
  s.day = 31;
  E.order(s, 0, 1, 0);
  E.removeLot(s, 0, true);
  assert.equal(s.donated, 0);
  s.lots[0].age = 1;
  E.removeLot(s, 0, true);
  E.removeLot(s, 0, true);
  assert.equal(s.donated, 1);
  trade(s);
  E.audit(s);
  assert.equal(s.awards.length, 0);
});
test("midday restore is deterministic and cannot replay an order", () => {
  let a = E.fresh(42);
  E.hire(a, 0);
  E.order(a, 1, 3, 1);
  E.open(a);
  for (let i = 0; i < 200; i++) {
    if (a.event) E.resolve(a, 1);
    E.tick(a);
  }
  const b = restore(a);
  E.order(b, 1, 3, 1);
  trade(a);
  trade(b);
  assert.deepEqual(a, b);
});
test("save files preserve safe-integer order mistakes and allow a correction", () => {
  let s = E.fresh(42);
  const entered = 10000000100;
  E.order(s, 0, 1, entered);
  s = restore(s);
  assert.deepEqual(s.math[0].answers, [entered]);
  assert.equal(s.math[0].ok, false);
  trade(s);
  finish(s);
  assert.equal(s.day, 2);
  assert.equal(restore(s).math[0].answers[0], entered);
});
test("example files load and legacy schema migrates", async () => {
  const { readFile } = await import("node:fs/promises");
  for (const f of ["empty-lot", "opening-day"]) {
    const s = E.restore(
      await readFile(
        new URL("../north_pole/farm/" + f + ".json", import.meta.url),
        "utf8",
      ),
    );
    delete s.version;
    s.schema = 0;
    assert.equal(restore(s).version, 1);
  }
});

test("a legacy Day 4 migration preserves the farm and only fills empty schema slots", () => {
  const s = E.fresh(19);
  E.hire(s, 0);
  E.build(s, 0);
  while (s.day < 4) {
    E.order(s, 0, 4, 1);
    trade(s);
    finish(s);
  }
  Object.assign(s.look, { name: "Night market", sign: "Holiday trees", paint: "#ABCDEF", decor: "Berry lights" });
  const legacy = structuredClone(s);
  delete legacy.version;
  legacy.schema = 0;
  delete legacy.look.coat;
  delete legacy.look.path;
  delete legacy.mess;
  delete legacy.work;
  delete legacy.departures;
  delete legacy.d.ledger;
  for (const day of legacy.history) delete day.ledger;

  const migrated = E.restore("\uFEFF" + JSON.stringify(legacy));
  const { d, history, ...rest } = migrated;
  const { d: expectedDay, history: expectedHistory, ...expected } = s;
  assert.deepEqual(rest, expected);
  assert.deepEqual(history, legacy.history);
  assert.deepEqual(history.map(({ ledger, ...day }) => day),
    expectedHistory.map(({ ledger, ...day }) => day));
  const { ledger, ...summary } = d;
  assert.deepEqual(summary, legacy.d);
  assert.equal(ledger.cash, s.cash);
  assert.equal(ledger.inventoryValue, E.stock(s));
  assert.equal(ledger.resumed, true);
  assert.deepEqual(ledger.rows, []);
  assert.equal(expectedDay.ledger.resumed, false);

  let roundTrip = migrated;
  for (let i = 0; i < 3; i++) roundTrip = restore(roundTrip);
  assert.deepEqual(roundTrip, migrated);
});

test("legacy cosmetics cannot bypass financial and settlement validation", () => {
  const s = closingDrawer(10000);
  E.audit(s);
  delete s.look.coat;
  delete s.look.paint;
  const checkFailure = (change, message) => {
    const altered = structuredClone(s);
    change(altered);
    assert.throws(() => restore(altered), { name: "FarmSaveError", message });
  };
  checkFailure((save) => save.cash++, /financial records for day 1/);
  checkFailure((save) => save.d.fees[0].v++, /financial records for day 1/);
  checkFailure((save) => save.pay++, /earnings do not match/);
  checkFailure((save) => save.d.ledger.rows[0].cash++, /transaction ledger for day 1/);
  checkFailure((save) => save.d.settlement.commissionPaid = false, /tax or commission/);
  checkFailure((save) => save.look.coat = null, /invalid farm appearance/);
  checkFailure((save) => save.version = 9, /unsupported version/);
});

function closingDrawer(sales) {
  const s = E.fresh(15);
  if (sales) {
    E.order(s, 0, 1, E.unit(s, 0));
    s.prices[0] = sales;
    E.open(s);
    s.queue = [{ name: "Sam", i: 0, budget: 20000, wait: 0, limit: 50, group: 0 }];
    E.assist(s, "ring");
  }
  s.phase = "closing";
  s.minute = s.end;
  E.close(s, false);
  return s;
}

test("6.25% town tax and 5% commission round to cents on pretax sales", () => {
  for (const [sales, tax, commission] of [
    [10000, 625, 500],
    [1000, 63, 50],
    [999, 62, 50],
    [1010, 63, 51],
    [8, 1, 0],
    [0, 0, 0],
  ]) {
    const s = closingDrawer(sales);
    E.audit(s);
    assert.equal(s.d.tax, tax);
    assert.equal(s.d.settlement.commission, commission);
    assert.equal(s.d.settlement.taxPaid, true);
    assert.equal(s.d.settlement.commissionPaid, true);
    assert.equal(s.d.ledger.rows.reduce((a, r) => a + (r.tax || 0), 0), 0);
    assert.equal(s.d.ledger.rows.find((r) => r.label === "Town tax collected")?.tax ?? 0, tax);
  }
});

test("an in-progress legacy audit settles each payment once after reload", () => {
  let s = closingDrawer(10000);
  delete s.d.ledger;
  s.math = [];
  s.d.rewards = s.d.rewards.filter((r) => r.name !== "Multiplication");
  const initial = s.cash;
  E.audit(s, { guided: true });
  const base = s.d.salary;
  assert.equal(s.cash, initial - base + 625);
  for (let i = 0; i < 7; i++) {
    const p = s.math[i],
      cash = s.cash,
      pay = s.pay;
    E.answerMath(s, p, p.value + 1);
    assert.equal(s.cash, cash);
    assert.equal(s.pay, pay);
    E.advance(s);
    assert.equal(s.day, 1);
    s = restore(s);
    const current = s.math[i];
    E.answerMath(s, current, current.value);
    E.answerMath(s, current, current.value);
    assert.equal(s.cash, cash - (i === 2 ? 625 : i === 4 ? 500 : 0));
    assert.equal(s.pay, pay + (i === 4 ? 500 : 0));
    s = restore(s);
  }
  assert.equal(s.d.salary, base + 500);
  assert.equal(s.cash, initial - s.d.salary);
  assert.equal(s.math[5].value, E.net(s.d));
  assert.equal(s.math[6].value, s.cash);
  assert.equal(s.d.rewards.length, 1);
  E.advance(s);
  assert.equal(s.history[0].closing, s.cash);
  assert.equal(s.cash, 500000 + E.net(s.history[0]));
  restore(s);
});

test("reject inconsistent payment flags and preserve a legacy 6% audit without charging again", () => {
  const s = closingDrawer(10000);
  delete s.d.ledger;
  s.math = [];
  s.d.rewards = s.d.rewards.filter((r) => r.name !== "Multiplication");
  E.audit(s, { guided: true });
  const broken = structuredClone(s);
  broken.d.settlement.taxPaid = true;
  assert.throws(() => restore(broken));
  s.cash -= 625 + 500;
  s.pay += 500;
  s.d.salary += 500;
  delete s.d.settlement;
  s.d.tax = 600;
  s.math = [
    s.math[0],
    { ...s.math[1], q: "6% of $100.00", value: 600, skill: "Percentages" },
    ...s.math.slice(-2),
  ];
  const legacy = restore(s);
  finish(legacy);
  assert.equal(legacy.history[0].tax, 600);
  assert.equal(legacy.pay, s.pay + 400);
  assert.equal(legacy.cash, s.cash - 400);
  restore(legacy);
});
test("automatic settlement is independent of answers and the next day reconciles real stock", () => {
  let s = closingDrawer(10000);
  const before = s.cash;
  E.audit(s);
  assert.equal(s.cash, before - s.d.salary);
  assert.equal(s.d.settlement.commission, 500);
  assert.equal(s.d.ledger.rows.filter((r) => r.kind === "commission").length, 1);
  assert.equal(s.math.at(-1).skill, "Addition");
  const settled = restore(s);
  E.audit(settled);
  E.answerMath(settled, settled.math.at(-1), 0);
  assert.equal(settled.cash, s.cash);
  assert.equal(settled.pay, s.pay);
  finish(settled);
  assert.equal(settled.day, 2);
  const cost = E.unit(settled, 1);
  E.order(settled, 1, 1, cost);
  trade(settled);
  E.audit(settled);
  assert.equal(settled.math.at(-1).skill, "Inventory reconciliation");
  assert.equal(settled.math.at(-1).value, E.qty(settled, 1) * 100);
  restore(settled);
  settled.d.ledger.rows[0].cash++;
  assert.throws(() => restore(settled));
});

test("a displaced tree stays saleable and the manager can put it back", () => {
  const s = E.fresh(31);
  E.order(s, 0, 9, 9 * E.unit(s, 0));
  E.open(s);
  s.disruption = null;
  s.forecast[0] = s.weather[0] = 2;
  s.minute = s.start + 8;
  E.tick(s);
  assert.equal(s.mess[0].kind, "wind");
  assert.equal(E.qty(s, 0), 9);
  const saved = restore(s);
  E.assist(saved, "care");
  assert.equal(saved.mess.length, 0);
  assert.equal(restore(saved).work.actor, 7);
  assert.equal(E.qty(saved, 0), 9);
});
test("shoppers leave a tree behind and staff clear it", () => {
  const s = E.fresh(31);
  E.order(s, 0, 4, 4 * E.unit(s, 0));
  E.hire(s, 5);
  E.open(s);
  s.disruption = null;
  s.minute = 610;
  s.forecast[0] = s.weather[0] = 0;
  s.queue = [
    { i: 0, name: "Sam", wait: 9, group: 0, limit: 55, budget: 15000 },
  ];
  E.tick(s);
  assert.equal(s.mess[0].kind, "aisle");
  for (let i = 0; i < 60 && !s.work; i++) E.tick(s);
  assert.equal(s.work.actor, 5);
  assert.equal(s.work.kind, "aisle");
});
