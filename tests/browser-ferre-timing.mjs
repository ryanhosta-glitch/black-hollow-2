import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto(
    (process.env.BASE || "http://127.0.0.1:8162") + "/north_pole/farm/",
  );
  const click = (id) =>
    page
      .locator('[data-act="' + id + '"]')
      .first()
      .click();
  await page.locator('[data-lesson="exit"]').click();
  await click("tab:Market");
  for (const i of [0, 1, 2, 3, 5, 6, 7]) {
    await page.fill("#n" + i, "3");
    await page.fill("#a" + i, "0");
    await click("buy:" + i);
  }
  await click("tab:Team");
  await click("hire:0");
  await click("tab:Open farm");
  const start = Date.now();
  await click("open");
  await click("tab:Prices");
  await page.fill("#p0", "51.50");
  await click("price:0");
  await click("tab:Customers");
  await click("care");
  const wait = () =>
    page
      .locator('[data-act="resolve:1"],[data-act="close:1"],[data-act="audit"]')
      .first()
      .waitFor({ timeout: 165000 });
  await wait();
  if (await page.locator('[data-act="resolve:1"]').count()) {
    await click("resolve:1");
    await wait();
  }
  const elapsed = (Date.now() - start) / 1000;
  if (await page.locator('[data-act="close:1"]').count())
    await click("close:1");
  const s = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("blackHollow.ferre.1")),
  );
  console.log(
    "Normal shift seconds",
    elapsed,
    "sales cents",
    s.d.sales,
    "visits",
    s.d.visits,
  );
  assert.equal(s.prices[0], 5150);
  assert(s.d.visits > 0 && s.d.sales > 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
