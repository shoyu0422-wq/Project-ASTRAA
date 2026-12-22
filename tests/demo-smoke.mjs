import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const combatSource = await readFile(new URL("../demo3d.js", import.meta.url), "utf8");
if (!combatSource.includes("if(!hitApplied&&t>=.5){hitApplied=true;spawnImpactSparks(target);onHit()}")) throw new Error("Combat damage and impact sparks must resolve at the attack hit frame.");
if (!combatSource.includes("playStrike(a,t,a.atk+bonus,()=>damage(a,t))")) throw new Error("Allied attacks must defer damage until the hit frame.");
if (!combatSource.includes("onHit=()=>{},onComplete=()=>{}")) throw new Error("Strike animation must expose a completion callback.");
if (!combatSource.includes("onComplete();")) throw new Error("Strike completion callback must run after cleanup.");
if (!combatSource.includes("sprite.material.opacity=t<.5?0:")) throw new Error("Damage numbers must appear at impact, not before it.");
if (combatSource.includes("setTimeout(step,460)")) throw new Error("Enemy actions must wait for strike animation completion.");
if (combatSource.split("playStrike(e,target,e.atk+elevationBonus,()=>damage(e,target),()=>setTimeout(step,160))").length - 1 !== 2) throw new Error("Both enemy attack paths must wait for strike completion.");
if (!combatSource.includes("const lungeDistance=attacker.type===\"hero\"?.48:0;")) throw new Error("Hero strike must include a forward lunge.");
const lungeFunction = combatSource.match(/function heroLungeOffset\(t,distance\)\{[\s\S]*?\n\}/)?.[0];
if (!lungeFunction) throw new Error("Hero lunge path function is missing.");
const heroLungeOffset = new Function(`${lungeFunction}; return heroLungeOffset;`)();
const lungeSamples = [0,.09,.18,.34,.5,.63,.76,1].map(t => heroLungeOffset(t,.48));
if (Math.abs(lungeSamples[0]) > 1e-9 || Math.abs(lungeSamples.at(-1)) > 1e-9) throw new Error("Hero lunge must start and finish on the original tile.");
if (Math.abs(lungeSamples[4]-.48) > 1e-9) throw new Error("Hero lunge must reach the intended forward distance at impact.");
if (lungeSamples[1] >= 0 || lungeSamples[4] <= lungeSamples[3] || lungeSamples[6] !== 0) throw new Error("Hero lunge preparation, advance, and recovery path is invalid.");
if (!combatSource.includes("attacker.group.position.copy(startPosition).addScaledVector(lungeDirection,lungeOffset);")) throw new Error("Hero lunge must animate the unit transform.");
if (!combatSource.includes("attacker.group.position.copy(startPosition);")) throw new Error("Hero must recover to the original tactical tile after the strike.");
if (!combatSource.includes('if(key==="unit"||value?.isObject3D)')) throw new Error("Lunge afterimages must strip circular Three.js metadata before cloning.");
if (!combatSource.includes("g.userData={...g.userData,kind:\"unit\"}")) throw new Error("Hero sword reference must survive unit metadata initialization.");
if (!combatSource.includes("target.group.rotation.z=targetRotation.z+(t>=.5&&t<.82?")) throw new Error("Strike impact must visibly rotate the target in a hit reaction.");
if (!combatSource.includes("target.group.rotation.copy(targetRotation);")) throw new Error("Target rotation must be restored after the hit reaction.");
if (!combatSource.includes("arc.rotation.z=-.25+(t<.68?-.9*Math.sin")) throw new Error("Sword energy arc must sweep during the strike.");
if (!combatSource.includes('over||phase!=="ally"||busy||activeAnimations>0||a.team!=="ally"||!a.alive||!t.alive')) throw new Error("Attack actions must reject invalid battle states and defeated units.");
if (!combatSource.includes('over||phase!=="ally"||busy||activeAnimations>0||u.team!=="ally"||!u.alive||u!==selected')) throw new Error("Movement must reject invalid battle states and non-selected units.");
if (!combatSource.includes("if(!hitApplied&&t>=.5){hitApplied=true;spawnImpactSparks(target);onHit()}")) throw new Error("Strike damage must resolve once at the lunge impact frame.");

const server = spawn("python", ["-m", "http.server", "4173"], {
  stdio: "ignore",
  detached: false
});
let browser;
try {
  await new Promise(resolve => setTimeout(resolve, 1200));
  browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"]
  });
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("http://127.0.0.1:4173/demo3d.html", { waitUntil: "networkidle" });
  await page.waitForSelector("#viewport canvas");
  if (!(await page.locator("#battleResult").isHidden())) throw new Error("Battle result should be hidden at battle start.");
  if (!(await page.locator("#resultRestart").evaluate(el => typeof el.onclick === "function"))) throw new Error("Battle result restart handler is not connected.");
  await page.locator("#cameraReset").click();
  await page.waitForFunction(() => {
    const canvas = document.querySelector("#viewport canvas");
    return canvas && canvas.width > 0 && canvas.height > 0;
  });
  if (await page.locator("#unitRoster .roster-unit").count() !== 3) throw new Error("Squad roster should show all three allied units.");
  await page.getByRole("button", { name: "選擇盾衛・布蘭" }).click();
  if (await page.locator("#name").innerText() !== "盾衛・布蘭") throw new Error("Roster selection did not switch to the shield unit.");
  if (await page.locator("#skill").innerText() !== "盾牆防禦") throw new Error("Shield unit trait did not update after roster selection.");
  await page.getByRole("button", { name: "選擇隊長・雷恩" }).click();
  if (await page.locator("#skill").innerText() !== "堅定號令") throw new Error("Hero selection did not restore hero trait.");
  if (await page.locator("#skill").innerText() !== "堅定號令") throw new Error("Hero combat trait did not render.");
  if (await page.locator("#skillNote").innerText() !== "每場戰鬥一次，提升全隊士氣 18 點。") throw new Error("Hero combat trait description mismatch.");
  if (await page.locator("#name").innerText() !== "隊長・雷恩") {
    throw new Error("Initial selected unit did not render correctly.");
  }
  if (await page.locator("#morale").innerText() !== "82") throw new Error("Initial morale mismatch.");
  if (await page.locator("#enemyCount").innerText() !== "3") throw new Error("Initial enemy objective count mismatch.");
  if (await page.locator("#allyCount").innerText() !== "3") throw new Error("Initial allied force count mismatch.");
  if (!(await page.locator("#guard").isDisabled())) throw new Error("Guard stance should only be available to the shield unit.");
  await page.locator("#command").click();
  if (await page.locator("#morale").innerText() !== "100") throw new Error("Morale command failed.");
  if (await page.locator("#unitStatus").innerText() !== "行動已使用") throw new Error("Unit action status did not update after command.");
  if (!(await page.locator("#command").isDisabled())) throw new Error("Command should be once per battle.");
  await page.locator("#reset").click();
  if (await page.locator("#morale").innerText() !== "82") throw new Error("Reset did not restore morale.");
  await page.locator("#end").click();
  await page.waitForFunction(() => document.querySelector("#phase")?.textContent === "我方行動" &&
    document.querySelector("#turn")?.textContent === "02", { timeout: 12000 });
  await page.locator("#end").click();
  await page.waitForFunction(() => document.querySelector("#turn")?.textContent === "03", { timeout: 15000 });
  await page.waitForFunction(() => document.querySelector("#log")?.textContent.includes("沿地形路線接近"), { timeout: 15000 });
  if (await page.locator("#allyCount").innerText() !== "3") throw new Error("Allied force count changed without a unit defeat.");
  await page.goto("http://127.0.0.1:4173/demo3d.html?test=1", { waitUntil: "networkidle" });
  await page.waitForSelector("#viewport canvas");
  const prepared = await page.evaluate(() => window.__ASTRA_TEST__.prepareHeroStrike());
  if (prepared.hp !== 14) throw new Error("Hero strike test did not start from the expected enemy HP.");
  const started = await page.evaluate(() => window.__ASTRA_TEST__.strike());
  if (!started) throw new Error("Hero could not start a valid adjacent strike.");
  try { await page.waitForFunction(() => window.__ASTRA_TEST__.state().activeAnimations === 0, null, { timeout: 12000, polling: 100 }); } catch (error) { const state = await page.evaluate(() => window.__ASTRA_TEST__.state()); throw new Error(`Strike animation did not complete: ${JSON.stringify(state)}; browser errors: ${errors.join(" | ")}`); }
  const strike = await page.evaluate(() => window.__ASTRA_TEST__.state());
  if (strike.targetHp !== 7) throw new Error("Hero strike did not apply exactly one expected damage event.");
  if (!strike.swordPresent) throw new Error("Hero sword model was not created for the strike animation.");
  if (!strike.acted) throw new Error("Hero action was not consumed by the strike.");
  if (Math.abs(strike.heroPosition.x - prepared.x) > 0.001 || Math.abs(strike.heroPosition.y - prepared.y) > 0.001 || Math.abs(strike.heroPosition.z - prepared.z) > 0.001) throw new Error("Hero did not return to the original position after the lunge.");

  if (errors.length) throw new Error(errors.join("\n"));

  console.log("3D demo smoke test passed: WebGL canvas rendered, morale command/reset worked, enemy turns completed, and terrain-aware enemy movement was logged.");
} finally {
  if (browser) await browser.close();
  server.kill();
}
