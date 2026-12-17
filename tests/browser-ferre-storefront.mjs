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
  await p.locator("#scene svg.panorama").waitFor();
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
  await p.setViewportSize({ width: 1366, height: 600 });
  await p.getByRole("button", { name: "Next shopper" }).click();
  assert.match(await p.locator("#queue-card").textContent(), /Sky.*I’m looking for.*Hot chocolate/s);
  await p.getByRole("button", { name: "Previous shopper" }).click();
  assert.match(await p.locator("#queue-card").textContent(), /Kit.*I’m looking for.*Blue spruce/s);
  assert(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
  await p.locator('[data-act="ring"]').click();
  assert.match(await scene.textContent(), /\+\$74\.00/);
  const checkout = scene.locator("[data-sale-key]");
  await checkout.locator(".checkout-handoff").waitFor();
  assert.equal(await checkout.locator('[data-tree-art="spruce"]').count(), 1);
  assert.equal(await checkout.locator(".checkout-counter text").first().textContent(), "$74.00");
  const checkoutNode = await checkout.elementHandle();
  await p.locator('[data-act="help"]').click();
  assert.equal(await checkoutNode.evaluate((el) => el.isConnected), true);
  assert.match(await scene.textContent(), /\+\$74\.00/);
  for (const [width, height] of [[1024, 540], [1366, 600]]) {
    await p.setViewportSize({ width, height });
    const bounds = await checkout.locator(".checkout-counter").boundingBox();
    const frame = await scene.boundingBox();
    assert(bounds.x >= frame.x && bounds.x + bounds.width <= frame.x + frame.width);
    assert(bounds.y >= frame.y && bounds.y + bounds.height <= frame.y + frame.height);
    assert(await p.evaluate(() =>
      window.scrollY === 0 && document.documentElement.scrollHeight <= innerHeight));
  }
  await checkout.locator(".checkout-handoff").evaluate((el) => {
    const [motion] = el.getAnimations();
    motion.pause();
    motion.currentTime = 1750;
  });
  await p.screenshot({ path: "/tmp/ferre-checkout-chromebook.png" });
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await checkout.locator(".checkout-handoff").evaluate((el) => el.getAnimations().length), 0);
  await p.emulateMedia({ reducedMotion: "no-preference" });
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
  // A sleeve can rotate, but its first point must not leave the shoulder.
  const geometry = await scene.evaluate((el) => {
    const sizes = (selector) =>
      [...el.querySelectorAll(selector)].map((node) => node.getScreenCTM().a);
    const joints = [...el.querySelectorAll(".reach")].map((arm) => {
      const animation = arm.getAnimations()[0];
      const shoulder = arm.parentElement;
      const sleeve = arm.querySelector("path");
      return [0, 825, 1650].map((t) => {
        if (animation) {
          animation.pause();
          animation.currentTime = t;
        }
        const root = new DOMPoint(0, 0).matrixTransform(
          shoulder.getScreenCTM(),
        );
        const start = sleeve
          .getPointAtLength(0)
          .matrixTransform(sleeve.getScreenCTM());
        return Math.hypot(start.x - root.x, start.y - root.y);
      });
    });
    return {
      joints,
      front: sizes(".waiting")[0],
      back: sizes(".employee")[0],
      rows: sizes(".tree-row"),
    };
  });
  assert(geometry.joints.length >= 3);
  assert(geometry.joints.flat().every((d) => d < 0.01));
  assert(geometry.front > geometry.back);
  assert(
    geometry.rows[0] < geometry.rows[1] && geometry.rows[1] < geometry.rows[2],
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
