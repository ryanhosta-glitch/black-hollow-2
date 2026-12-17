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
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  const saved = () =>
    page.evaluate(() => localStorage.getItem("blackHollow.ferre.1"));
  const click = (id) => page.locator('[data-lesson="' + id + '"]').click();
  const screenshot = (name) =>
    page.screenshot({ path: "/tmp/day0-" + name + ".png", fullPage: false });
  const width = Number(process.env.FARM_WIDTH || 1280);
  await page.setViewportSize({ width, height: Number(process.env.FARM_HEIGHT || (width < 700 ? 700 : 850)) });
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
    const button =
      step.action === "dismiss"
        ? page.locator("#dismiss")
        : step.action
          ? page.locator('[data-act="' + step.action + '"]').first()
          : page.locator('[data-lesson="next"]');
    assert(await page.locator("main").isVisible());
    assert.equal(await page.locator("#training [data-act]").count(), 0);
    if (step.action) {
      assert(
        await button.evaluate((el) => el.classList.contains("lesson-target")),
        step.title,
      );
      assert(await button.isEnabled(), step.title);
      const visible = await button.evaluate((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        const limit = el.closest("dialog")
          ? innerHeight
          : document.querySelector("#training").getBoundingClientRect().top;
        return top >= 0 && bottom <= limit;
      });
      assert(visible, "Target hidden at " + step.title);
    }
    if (step.action === "buy:0") {
      assert(await page.locator('[data-act="buy:1"]').isDisabled());
      assert(await page.locator("#n0").isEnabled());
      await screenshot("market");

      await button.click();
      assert.match(await page.textContent("#retry"), /Quantity/);
      await page.fill("#n0", "2");
      await page.fill("#a0", "25");
      await button.click();
      await screenshot("order");
      assert.match(await page.textContent("#retry"), /50/);
      await page.fill("#a0", "50");
    }
    if (step.action === "hire:0") await screenshot("team");
    if (step.action === "design") {
      await page.selectOption("#decor", "Berry lights");
      await page.getByLabel("Coat color", { exact: true }).selectOption({ label: "Evergreen" });
      assert.equal(await page.locator("#design-coat").inputValue(), "#256451");
      assert.equal(await page.locator('#manager-preview path[fill="#256451"]').count(), 2);
    }
    if (step.action === "price:0") await page.fill("#p0", "50");
    if (step.action === "help") {
      await screenshot("shopper");
      const time = await page.innerText(".clock");
      await page.waitForTimeout(550);
      assert.equal(await page.innerText(".clock"), time);
    }
    if (step.hint) {
      if (step.action === "check:2") {
        assert.match(await page.innerText("#panel"), /6\.25%/);
        assert.match(await page.innerText("#panel"), /nearest cent/);
        await screenshot("town-tax");
      }
      if (step.action === "check:4") {
        assert.match(await page.innerText("#panel"), /Paid \$6\.25/);
        await screenshot("commission");
      }
      if (step.action === "check:6")
        assert.match(await page.innerText("#panel"), /Paid \$5\.00/);
      await page.fill("#answer", "7");
      await page.keyboard.press("Enter");
      assert(await page.textContent("#retry"));
      const current = trainingFarm(index);
      const answer = current.math.find((p) => !p.ok).value / 100;
      await page.fill("#answer", String(answer));
    }
    if (step.focus === "#panel .figures")
      assert.match(await page.innerText("#panel"), /145\.00/);
    if (step.modal) {
      assert(await page.locator("dialog").isVisible());
      await screenshot(step.modal);
      if (step.modal === "book") await page.fill("#search", "tax");
    }
    if (step.focus === ".certificate") await screenshot("certificate");
    assert(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      step.title,
    );
    if (width >= 781)
      assert(await page.evaluate(() =>
        window.scrollY === 0 && document.documentElement.scrollHeight <= innerHeight
      ), step.title);
    await button.click();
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
