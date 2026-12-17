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
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
