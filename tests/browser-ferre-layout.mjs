import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1100 },
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404"))
      errors.push(msg.text());
  });
  const url =
    (process.env.BASE || "http://127.0.0.1:8162") + "/north_pole/farm/";
  const click = (x) =>
    page
      .locator('[data-act="' + x + '"]')
      .first()
      .click();
  const sample = await readFile(
    new URL("../north_pole/farm/opening-day.json", import.meta.url),
    "utf8",
  );
  await page.addInitScript(
    (value) => localStorage.setItem("blackHollow.ferre.1", value),
    sample,
  );
  await page.goto(url);
  await page.locator("#scene svg.panorama").waitFor();
  assert.equal(await page.locator("#scene use[href='#window']").count(), 3);
  await page.evaluate(() => document.fonts.ready);
  async function shot(name) {
    await page.screenshot({
      path: "/tmp/ferre-" + name + ".png",
      fullPage: true,
    });
  }
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    for (const label of [
      "Morning",
      "Market",
      "Team",
      "Build",
      "Design",
      "Advertise",
      "Open farm",
      "Reports",
    ]) {
      await click("tab:" + label);
      if (
        (width === 1440 || width === 390) &&
        ["Morning", "Market", "Team"].includes(label)
      )
        await shot(label + width);
      if (await page.evaluate(() => document.body.scrollWidth > innerWidth))
        errors.push(width + " " + label + " overflow");
    }
  }
  const noPageScroll = () => page.evaluate(() =>
    window.scrollY === 0 &&
    document.documentElement.scrollHeight <= innerHeight &&
    document.documentElement.scrollWidth <= innerWidth
  );
  for (const [width, height] of [[1024, 540], [1366, 560]]) {
    await page.setViewportSize({ width, height });
    await click("tab:Market");
    const next = page.locator("#desk-pages").getByRole("button", { name: "Next page" });
    await next.click();
    assert(await page.locator("#panel").evaluate((el) => el.scrollTop > 0));
    await page.locator("#desk-pages").getByRole("button", { name: "Previous page" }).click();
    assert(await noPageScroll());
    await page.locator("#panel").hover();
    await page.mouse.wheel(0, 600);
    assert.equal(await page.locator("#panel").evaluate((el) => el.scrollTop), 0);
    await click("tab:Open farm");
    const open = await page.locator('[data-act="open"]').boundingBox();
    assert(open.y + open.height <= height, "Opening controls fit in the Chromebook viewport");
  }
  await page.setViewportSize({ width: 1366, height: 560 });
  await click("tab:Open farm");
  await page.selectOption("#speed", "3×");
  await click("open");
  await page.locator(".walker").first().waitFor({ timeout: 20000 });
  const desk = await page.locator("#desk").boundingBox();
  const action = await page.locator("#scene").boundingBox();
  assert(desk.x + desk.width <= action.x);
  assert(action.width / (desk.width + action.width) > 0.49);
  assert(action.width / (desk.width + action.width) < 0.55);
  assert.equal(desk.y, action.y);
  assert(await noPageScroll());
  await shot("live");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
