import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 600 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  const click = (id) =>
    page
      .locator('[data-act="' + id + '"]')
      .first()
      .click();
  const state = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("blackHollow.ferre.1")),
    );
  const dismiss = () => page.locator("#dismiss").click();
  const download = async (id) => {
    const [d] = await Promise.all([page.waitForEvent("download"), click(id)]);
    return readFile(await d.path(), "utf8");
  };
  await page.route("https://**", (r) => r.abort());
  await page.goto(
    (process.env.BASE || "http://127.0.0.1:8162") + "/casa_game.html",
  );
  await page.locator('a[href*="north_pole/farm"]').click();
  await page.locator('[data-lesson="exit"]').click();
  await page.locator("#scene svg.panorama").waitFor();
  errors.length = 0;
  await page.screenshot({ path: "/tmp/ferre.png" });
  await click("files");
  await click("practice");
  await click("tab:Team");
  await click("hire:0");
  await click("exit");
  assert.equal((await state()).team.length, 0);
  await click("guide");
  await page.fill("#a0", "100000001");
  await click("buy:0");
  await click("tab:Team");
  await click("hire:0");
  await click("tab:Build");
  await click("build:0");
  await click("tab:Design");
  await page.getByLabel("Coat color", { exact: true }).selectOption({ label: "Snow blue" });
  await page.getByLabel("Building paint", { exact: true }).selectOption({ label: "Evergreen" });
  assert.equal(await page.locator('#manager-preview path[fill="#306591"]').count(), 2);
  const beforeDesign = (await state()).look;
  assert.notEqual(beforeDesign.coat, "#306591");
  await page.getByLabel("Custom coat color", { exact: true }).fill("#2155a4");
  assert.equal(await page.locator("#coat-preset").inputValue(), "");
  assert.equal(await page.locator('#manager-preview path[fill="#2155a4"]').count(), 2);
  await click("design");
  assert.equal((await state()).look.coat, "#2155a4");
  assert.equal((await state()).look.paint, "#256451");
  assert.equal(await page.locator("#scene #paint stop").first().getAttribute("stop-color"), "#256451");
  assert.equal(await page.locator("#scene #coat stop").first().getAttribute("stop-color"), "#2155a4");
  await page.reload();
  await click("tab:Design");
  assert.equal(await page.locator("#design-coat").inputValue(), "#2155a4");
  assert.equal(await page.locator("#coat-preset").inputValue(), "");
  await click("tab:Open farm");
  await page.fill("#p0", "55");
  await click("price:0");
  await click("files");
  const json = await download("export");
  await dismiss();
  await click("tab:Team");
  await click("hire:0");
  await click("files");
  const selectSave = (name, data) => page.setInputFiles("#file", {
    name,
    mimeType: "application/json",
    buffer: Buffer.from(data),
  });
  const beforeImport = await state();
  await selectSave("worksheet.json", '{"wrong":');
  await page.getByRole("alert").filter({ hasText: /could not be read as JSON/ }).waitFor();
  await selectSave("worksheet.json", '{"worksheet":true}');
  await page.getByRole("alert").filter({ hasText: /does not contain a Ferre/ }).waitFor();
  assert.deepEqual(await state(), beforeImport);
  await selectSave("Ferre-day-1.json", json);
  await page.getByText("Day 1 · Nov 25 · Morning").waitFor();
  await click("cancelLoad");
  assert.deepEqual(await state(), beforeImport);
  await selectSave("Ferre-day-1.json", json);
  await click("loadSave");
  await page.waitForSelector("dialog", { state: "hidden" });
  assert.deepEqual(await state(), JSON.parse(json));
  await click("tab:Open farm");
  await page.fill("#end", "09:30");
  await page.selectOption("#speed", "12×");
  let start = Date.now();
  for (let day = 1; day <= 31; day++) {
    if (day === 4) {
      await click("files");
      const day4 = JSON.parse(await download("export"));
      const legacy = structuredClone(day4);
      delete legacy.look.coat;
      delete legacy.look.paint;
      const migratedDay4 = structuredClone(day4);
      migratedDay4.look.coat = "#bc4836";
      migratedDay4.look.paint = "#994331";
      const corrupted = structuredClone(legacy);
      corrupted.cash++;
      await selectSave("Ferre-day-4.json", JSON.stringify(corrupted));
      await page.getByRole("alert").filter({ hasText: /financial records for day 4/ }).waitFor();
      assert.deepEqual(await state(), day4);
      await selectSave("Ferre-day-4.json", JSON.stringify(legacy));
      await page.getByText("Day 4 · Nov 28 · Morning").waitFor();
      await click("loadSave");
      assert.deepEqual(await state(), migratedDay4);

      const autosave = await browser.newPage({ viewport: { width: 1366, height: 600 } });
      try {
        await autosave.addInitScript((data) => localStorage.setItem("blackHollow.ferre.1", data),
          JSON.stringify(legacy));
        await autosave.goto(page.url());
        await autosave.getByText("Nov 28 · Day 4 of 31").waitFor();
        assert.deepEqual(await autosave.evaluate(() => JSON.parse(localStorage.getItem("blackHollow.ferre.1"))), migratedDay4);
      } finally {
        await autosave.close();
      }
    }
    if (day > 1) await click("tab:Open farm");
    await click("open");
    if (day === 1) await page.reload();
    while (true) {
      await page
        .locator(
          '[data-act="resolve:1"],[data-act="close:1"],[data-act="audit"]',
        )
        .first()
        .waitFor();
      const s = await state();
      if (s.phase === "event") await click("resolve:1");
      else if (s.phase === "closing") await click("close:1");
      else break;
    }
    await click("audit");
    const closing = await state();
    assert(await page.evaluate(() =>
      window.scrollY === 0 && document.documentElement.scrollHeight <= innerHeight
    ), "Closing fits in the Chromebook viewport");
    assert(closing.d.settlement.taxPaid && closing.d.settlement.commissionPaid);
    if (day === 2) {
      const ledger = page.getByText("Ledger for checking", { exact: true });
      await ledger.click();
      await page.locator("summary").getByText("Transactions", { exact: true }).click();
      await page.getByRole("columnheader", { name: "Tax held" }).waitFor();
      await page.reload();
    }
    for (const p of (await state()).math.filter((p) => !p.ok)) {
      await page.fill("#answer", (p.value / 100).toFixed(2));
      await page.keyboard.press("Enter");
    }
    assert.equal((await state()).phase, "audit");
    await click("advance");
  }
  assert.equal((await state()).phase, "done");
  await click("files");
  const skills = await download("csv");
  for (const name of [
    "Multiplication",
    "Sales tax",
    "Inventory reconciliation",
    "Commission",
    "Employee wages",
  ])
    assert(skills.includes(name));
  await click("archive:0");
  const archive = JSON.parse(await download("archiveExport:0"));
  assert.equal(archive.history.length, 31);
  await dismiss();
  await click("files");
  const legacyArchive = structuredClone(archive);
  delete legacyArchive.look.coat;
  delete legacyArchive.look.paint;
  await selectSave("Ferre-season.json", JSON.stringify(legacyArchive));
  await page.getByText("Day 31 · Dec 25 · Season review").waitFor();
  await click("loadSave");
  assert.deepEqual(await state(), archive);
  await click("files");
  await click("report");
  await page.getByText(/Math skills ·/).waitFor();
  const unreadableSave = '{"version":1,"day":';
  await page.addInitScript((raw) => {
    localStorage.setItem("blackHollow.ferre.1", raw);
  }, unreadableSave);
  await page.reload();
  await page.getByText(/browser autosave could not be opened/).waitFor();
  assert.equal(await page.locator('[data-act="open"]').count(), 0);
  await click("files");
  assert.equal(await page.evaluate(() => localStorage.getItem("blackHollow.ferre.1")), unreadableSave);
  assert(await download("export") === unreadableSave, "Recovery exports the original unreadable save");
  assert.deepEqual(errors, []);
  console.log(
    "31 short shifts, exports and archive passed in",
    Date.now() - start,
    "ms",
  );
} finally {
  await browser.close();
}
