import { chromium } from "playwright";

const base = process.env.BASE_URL || "http://127.0.0.1:8000";
const recipe = base + "/recipes/garlic-sauce.html?lang=ar";

async function waitForLanguage(page, lang) {
  await page.waitForFunction(
    expected => document.documentElement.lang === expected &&
      document.documentElement.dir === (expected === "en" ? "ltr" : "rtl"),
    lang,
    { timeout: 15000 }
  );
}

async function preparePage(page) {
  page.on("pageerror", error => console.error("PAGE ERROR:", error.message));
  await page.route("https://tiklocker.com/**", route =>
    route.fulfill({ status: 200, contentType: "application/javascript", body: "" })
  );
  await page.route("https://wasfawtakka.disqus.com/**", route =>
    route.fulfill({ status: 200, contentType: "application/javascript", body: "" })
  );

}

async function toggle(page) {
  await page.locator("#wasfa-translate .wt-globe").click({ timeout: 10000 });
}

const browser = await chromium.launch({ headless: true });
try {
  // Normal repeated switching: Arabic -> English -> Arabic -> English.
  const context = await browser.newContext();
  const page = await context.newPage();
  await preparePage(page);
  let normalDictionaryRequests = 0;
  await page.route("**/assets/takka-dict.js*", async route => {
    normalDictionaryRequests++;
    await route.continue();
  });
  await page.goto(recipe, { waitUntil: "domcontentloaded", timeout: 15000 });
  await page.locator("#wasfa-translate .wt-globe").waitFor({ timeout: 10000 });
  await toggle(page);
  await waitForLanguage(page, "en");
  await toggle(page);
  await waitForLanguage(page, "ar");
  await toggle(page);
  await waitForLanguage(page, "en");
  if (normalDictionaryRequests !== 1) {
    throw new Error("Expected one shared dictionary request, got " + normalDictionaryRequests);
  }
  console.log("PASS: recipe Arabic -> English -> Arabic -> English; one dictionary request.");

  // Homepage stress test: repeated switching must stay responsive.
  const homeContext = await browser.newContext();
  const homePage = await homeContext.newPage();
  await preparePage(homePage);
  await homePage.goto(base + "/index.html?lang=ar", { waitUntil: "domcontentloaded", timeout: 15000 });
  await homePage.locator("#wasfa-translate .wt-globe").waitFor({ timeout: 10000 });
  await homePage.evaluate(() => {
    window.__wtBodyTreeWalks = 0;
    const original = document.createTreeWalker.bind(document);
    document.createTreeWalker = function(root, ...args) {
      if (root === document.body) window.__wtBodyTreeWalks++;
      return original(root, ...args);
    };
  });
  await toggle(homePage);
  await waitForLanguage(homePage, "en");
  await homePage.waitForTimeout(100);
  const firstSwitchWalks = await homePage.evaluate(() => window.__wtBodyTreeWalks);
  if (firstSwitchWalks !== 1) {
    throw new Error("One homepage language switch should perform exactly one full body scan; got " + firstSwitchWalks + ".");
  }
  await toggle(homePage);
  await waitForLanguage(homePage, "ar");
  await toggle(homePage);
  await waitForLanguage(homePage, "en");
  await homePage.waitForTimeout(100);
  const bodyWalks = await homePage.evaluate(() => window.__wtBodyTreeWalks);
  if (bodyWalks !== 3) {
    throw new Error("Three homepage language switches should perform exactly three full body scans; got " + bodyWalks + ".");
  }
  console.log("PASS: homepage repeated language switches perform one full body scan per switch.");

  // A first dictionary request failure must recover through a retry.
  const retryContext = await browser.newContext();
  const retryPage = await retryContext.newPage();
  await preparePage(retryPage);
  let retryRequests = 0;
  await retryPage.route("**/assets/takka-dict.js*", async route => {
    retryRequests++;
    if (retryRequests === 1) await route.abort("failed");
    else await route.continue();
  });
  await retryPage.goto(recipe, { waitUntil: "domcontentloaded", timeout: 15000 });
  await retryPage.locator("#wasfa-translate .wt-globe").waitFor({ timeout: 10000 });
  await toggle(retryPage);
  await waitForLanguage(retryPage, "en");
  if (retryRequests < 2) {
    throw new Error("Dictionary retry did not occur; requests=" + retryRequests);
  }
  console.log("PASS: first dictionary request fails and retry succeeds (" + retryRequests + " requests).");

  // If Arabic is chosen while English is still loading, the later completion
  // must not override the user's most recent choice.
  const cancelContext = await browser.newContext();
  const cancelPage = await cancelContext.newPage();
  await preparePage(cancelPage);
  await cancelPage.route("**/assets/takka-dict.js*", async route => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    await route.continue();
  });
  await cancelPage.goto(recipe, { waitUntil: "domcontentloaded", timeout: 15000 });
  await cancelPage.locator("#wasfa-translate .wt-globe").waitFor({ timeout: 10000 });
  await toggle(cancelPage);
  await cancelPage.waitForTimeout(150);
  await toggle(cancelPage);
  await waitForLanguage(cancelPage, "ar");
  await cancelPage.waitForTimeout(1600);
  if (await cancelPage.evaluate(() => document.documentElement.lang) !== "ar") {
    throw new Error("Late English dictionary load overrode the Arabic choice.");
  }
  console.log("PASS: choosing Arabic during English loading keeps Arabic active.");

  await Promise.all([context.close(), homeContext.close(), retryContext.close(), cancelContext.close()]);
} finally {
  await browser.close();
}
