import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { course, trainingFarm } from "../north_pole/farm/training.mjs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const url =
    (process.env.BASE || "http://127.0.0.1:8162") + "/north_pole/farm/";
  const page = await browser.newPage({
    viewport: { width: 1280, height: 850 },
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const saved = () =>
    page.evaluate(() => localStorage.getItem("blackHollow.ferre.1"));
  const click = (id) => page.locator('[data-lesson="' + id + '"]').click();
  const screenshot = (name) =>
    page.screenshot({ path: "/tmp/day0-" + name + ".png", fullPage: true });
  await page.goto(url);
  await page.waitForSelector("#training h2");
  await page.evaluate(() => document.fonts.ready);
  await screenshot("welcome");
  for (const [index, step] of course.entries()) {
    assert.equal(await saved(), null);
    assert.equal(await page.locator("#training h2").textContent(), step.title);
    if (index === 2) {
      await click("back");
      await click("next");
      await page.reload();
      await page.waitForSelector("#training h2");
      assert.equal(
        await page.locator("#training h2").textContent(),
        step.title,
      );
    }
    if (step.action === "Order") {
      await page.setViewportSize({ width: 375, height: 700 });
      await click("next");
      assert.match(await page.textContent("#retry"), /Quantity/);
      await page.fill("#quantity", "2");
      await page.fill("#total", "25");
      await click("next");
      await screenshot("order");
      assert.match(await page.textContent("#retry"), /50/);
      await page.fill("#total", "50");
    }
    if (step.action === "Set") await page.fill("#price", "50");
    if (step.action === "Apply design")
      await page.selectOption("#lights", "Berry lights");
    if (step.action === "Check answer") {
      await page.fill("#answer", "7");
      await page.keyboard.press("Enter");
      assert(await page.textContent("#retry"));
      const current = trainingFarm(index);
      const answer = current.math.find((p) => !p.ok).value / 100;
      await page.fill("#answer", String(answer));
    }
    if (step.action === "My bonuses") await screenshot("commission");
    if (step.title === "Read your pay slip")
      assert.match(await page.innerText("#training"), /142\.00/);
    assert(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      step.title,
    );
    await click("next");
  }
  const first = JSON.parse(await saved());
  assert.equal(first.day, 1);
  assert.equal(first.pay, 0);
  assert.equal(first.cash, 500000);
  for (const k of ["team", "sites", "lots", "history", "math", "awards"])
    assert.deepEqual(first[k], []);
  await page.locator('nav [data-act="tab:Market"]').click();
  await page.fill("#n0", "4");
  const before = await saved();
  await page.locator('header [data-act="train"]').click();
  await page.selectOption(".lesson-progress select", "4");
  assert.match(await page.textContent("#training h2"), /second tree/);
  await click("exit");
  assert.equal(await saved(), before);
  assert.equal(await page.inputValue("#n0"), "4");
  await page.locator('[data-act="book"]').click();
  await page.locator('dialog [data-act="train"]').click();
  await page.selectOption(".lesson-progress select", "5");
  await page.reload();
  await page.waitForSelector("#training h2");
  assert.match(await page.innerText("#training h2"), /sales/);
  await click("exit");
  assert.equal(await saved(), before);
  await page.reload();
  assert(!(await page.isVisible("#training")));
  assert.deepEqual(errors, []);
  console.log(
    course.length,
    "steps, retry, back, resume, topic selection, return to Day 1 and saved farm passed",
  );
} finally {
  await browser.close();
}
