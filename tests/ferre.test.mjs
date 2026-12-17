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
    const s = E.fresh(18);
    while (s.day < day) {
      trade(s);
      finish(s);
    }
    s.cash = 0;
    s.d.orders = s.d.opening;
    const pay = s.pay;
    trade(s);
    finish(s);
    assert.equal(s.history.filter((d) => d.takeover).length, day === 1 ? 2 : 1);
    assert.equal(s.pay - pay, 10400 + (day === 1 ? 20000 : 10000));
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
