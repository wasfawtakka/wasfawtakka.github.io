import { chromium } from "playwright";
const base = process.env.BASE_URL || "http://127.0.0.1:8000";
const recipe = base + "/recipes/garlic-sauce.html?lang=ar";
async function waitForLanguage(page, lang) {
  await page.waitForFunction(expected => document.documentElement.lang === expected &&
    document.documentElement.dir === (expected === "en" ? "ltr" : "rtl"), lang, { timeout: 15000 });
}
async function preparePage(page) {
  page.on("pageerror", error => console.error("PAGE ERROR:", error.message));
  await page.route("https://tiklocker.com/**", r => r.fulfill({status:200,contentType:"application/javascript",body:""}));
  await page.route("https://wasfawtakka.disqus.com/**", r => r.fulfill({status:200,contentType:"application/javascript",body:""}));
}
async function toggle(page, lang) {
  await Promise.all([
    page.waitForURL(new RegExp("[?&]lang=" + lang + "(&|$)"), { timeout: 15000 }),
    page.locator("#wasfa-translate .wt-globe").click({ timeout: 10000 })
  ]);
  await waitForLanguage(page, lang);
}
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await preparePage(page);
  await page.goto(recipe, { waitUntil: "domcontentloaded", timeout: 15000 });
  await page.locator("#wasfa-translate .wt-globe").waitFor({ timeout: 10000 });
  await toggle(page, "en"); await toggle(page, "ar"); await toggle(page, "en");
  console.log("PASS: recipe Arabic -> English -> Arabic -> English via reload.");
  const homeContext = await browser.newContext();
  const homePage = await homeContext.newPage();
  await preparePage(homePage);
  await homePage.goto(base + "/index.html?lang=ar", { waitUntil: "domcontentloaded", timeout: 15000 });
  await homePage.locator("#wasfa-translate .wt-globe").waitFor({ timeout: 10000 });
  await toggle(homePage, "en"); await toggle(homePage, "ar");
  console.log("PASS: homepage language reload switching.");
  const retryContext = await browser.newContext();
  const retryPage = await retryContext.newPage();
  await preparePage(retryPage);
  let retryRequests = 0;
  await retryPage.route("**/assets/takka-dict.js*", async route => {
    retryRequests++;
    if (retryRequests === 1) await route.abort("failed"); else await route.continue();
  });
  await retryPage.goto(recipe, { waitUntil: "domcontentloaded", timeout: 15000 });
  await retryPage.locator("#wasfa-translate .wt-globe").waitFor({ timeout: 10000 });
  await toggle(retryPage, "en");
  if (retryRequests < 2) throw new Error("Dictionary retry did not occur; requests=" + retryRequests);
  console.log("PASS: first dictionary request fails and retry succeeds (" + retryRequests + " requests).");
  await Promise.all([context.close(), homeContext.close(), retryContext.close()]);
} finally { await browser.close(); }
