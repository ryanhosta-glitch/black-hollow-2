import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import * as E from "../north_pole/farm/engine.mjs";
const farm = E.fresh(2026);
for (let i = 0; i < 8; i++) E.build(farm, i);
farm.sites.forEach((b) => (b.left = 0));
for (let i = 0; i < 9; i++) E.order(farm, i, 3, 3 * E.unit(farm, i));
for (let i = 0; i < 7; i++) E.hire(farm, i);
farm.look.decor = "Berry lights";
farm.start = 660;
E.open(farm);
farm.queue = ["Sam", "Kit", "Sky", "Taylor", "Drew", "Jess"].map((name, k) => ({
  name,
  i: [6, 2, 8, 4, 1, 5][k],
  group: k % 3,
  budget: 15000,
  wait: k * 5,
  limit: 35,
  family: k === 3 ? 3 : 1,
  help: false,
}));
farm.d.visits = farm.queue.length;
E.assist(farm, "ring");
farm.minute += 5;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.clock.install();
  await p.clock.pauseAt(new Date(Date.now() + 1000));
  await p.addInitScript(
    (s) => localStorage.setItem("blackHollow.ferre.1", JSON.stringify(s)),
    E.restore(JSON.stringify(farm)),
  );
  await p.goto(
    (process.env.BASE || "http://127.0.0.1:8162") + "/north_pole/farm/",
  );
  await p.evaluate(() => document.fonts.ready);
  const scene = p.locator("#scene");
  for (const width of [1400, 390, 320]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(200);
    assert.equal(await scene.locator(".merchandise").count(), 9);
    assert.equal(await scene.locator(".employee").count(), 7);
    assert.equal(await scene.locator(".departing").count(), 1);
    assert.match(await scene.textContent(), /Yes!/);
    assert.equal(
      await scene.locator('[data-product="6"]').getAttribute("data-count"),
      "2",
    );
    assert(await scene.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    await scene.screenshot({ path: "/tmp/lot" + width + ".png" });
  }
  await p.locator('[data-act="ring"]').click();
  assert.match(await scene.textContent(), /\+\$74\.00/);
  await p.setViewportSize({ width: 1280, height: 960 });
  const yard = E.fresh(31);
  E.order(yard, 0, 10, 10 * E.unit(yard, 0));
  E.order(yard, 1, 7, 7 * E.unit(yard, 1));
  E.build(yard, 0);
  E.hire(yard, 0);
  E.open(yard);
  yard.disruption = null;
  async function picture(name) {
    await p.evaluate(
      async ({ yard }) => {
        const { scene } = await import("/north_pole/farm/scene.mjs");
        document.querySelector("#scene").innerHTML = scene(yard);
      },
      { yard },
    );
    await scene.screenshot({ path: "/tmp/yard-" + name + ".png" });
  }
  for (const [w, name] of [
    [0, "morning"],
    [1, "snow"],
    [4, "melt"],
    [2, "wind"],
  ]) {
    yard.minute = yard.start + (w === 0 ? 0 : 188);
    yard.forecast[0] = yard.weather[0] = w;
    yard.mess = [];
    yard.queue = [];
    yard.departures = [];
    E.tick(yard);
    await picture(name);
    assert((await scene.locator(".tree-row").count()) >= 3);
    if (w) assert.equal(await scene.locator('[data-shot="mess"]').count(), 1);
  }
  E.assist(yard, "care");
  yard.minute += 4;
  await picture("repair");
  assert.equal(await scene.locator('[data-shot="repair"]').count(), 1);
  yard.minute += 10;
  yard.queue = [
    { name: "Sky", i: 0, group: 0, wait: 6, limit: 35, budget: 10000 },
  ];
  await picture("browse");
  assert.equal(await scene.locator(".handled").count(), 1);
  E.assist(yard, "help");
  await picture("help");
  assert.equal(await scene.locator('[data-shot="help"]').count(), 1);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
