const { chromium } = require("playwright");
const fs = require("node:fs");

(async () => {
  fs.mkdirSync("artifacts", { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const failures = [];
  page.on("pageerror", error => failures.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") failures.push(message.text());
  });
  try {
    await page.goto("http://127.0.0.1:4173/tests/demo3d-smoke.html", { waitUntil: "load", timeout: 30000 });
    await page.waitForFunction(() => document.querySelector("#summary")?.textContent.includes("測試完成") || document.querySelector("#summary")?.textContent.includes("測試未能完成"), { timeout: 30000 });
    const report = await page.locator("#results").innerText();
    console.log(report);
    if (failures.length) console.error("Browser errors:", failures.join(" | "));
    if (report.includes("FAIL")) throw new Error("ASTRA smoke test reported a failure");
    if (!report.includes("敵方生命值確實下降") || !report.includes("攻擊動畫結束並解除動畫鎖")) {
      throw new Error("Expected combat assertions were not reported");
    }
    if (failures.length) throw new Error("Browser errors: " + failures.join(" | "));
  } catch (error) {
    await page.screenshot({ path: "artifacts/astra-smoke-failure.png", fullPage: true }).catch(() => {});
    throw error;
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
