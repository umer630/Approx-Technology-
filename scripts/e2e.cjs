/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * End-to-end smoke test for the public site and the admin panel.
 *
 *   1. npm run build
 *   2. Start the server with a throwaway data dir and known credentials, e.g.
 *        DATA_DIR=/tmp/approx-e2e ADMIN_PASSWORD_HASH=... SESSION_SECRET=... npm start
 *   3. E2E_BASE_URL=http://localhost:3000 E2E_PASSWORD=... node scripts/e2e.cjs
 *
 * Requires Playwright (`npm i -D playwright` + `npx playwright install chromium` if not present).
 * Do NOT run against production: it creates test content and triggers the login rate limit.
 */
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const BASE = process.env.E2E_BASE_URL || "http://localhost:3000";
const PASSWORD = process.env.E2E_PASSWORD;
if (!PASSWORD) {
  console.error("Set E2E_PASSWORD to the admin password the server was started with.");
  process.exit(1);
}

let failures = 0;
const results = [];
async function step(name, fn) {
  try {
    await fn();
    results.push(`  ✓ ${name}`);
  } catch (err) {
    failures++;
    results.push(`  ✗ ${name}\n      ${String(err && err.message ? err.message : err).split("\n")[0]}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
const text = async (url, init) => {
  const res = await fetch(BASE + url, { redirect: "manual", ...init });
  return { res, body: await res.text() };
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  const productName = `Nova Assist ${Date.now().toString().slice(-5)}`;
  const productSlug = productName.toLowerCase().replace(/\s+/g, "-");

  await step("Homepage renders with products, builder and contact sections", async () => {
    const { res, body } = await text("/");
    assert(res.status === 200, `status ${res.status}`);
    for (const s of ["Approx AI", "Aevora", "Smart Food", 'id="builder"', 'id="contact"', 'id="products"']) assert(body.includes(s), `missing ${s}`);
  });

  await step("Security headers are set", async () => {
    const { res } = await text("/");
    for (const h of ["content-security-policy", "x-frame-options", "x-content-type-options", "referrer-policy", "strict-transport-security"])
      assert(res.headers.get(h), `missing ${h}`);
    assert(!res.headers.get("x-powered-by"), "x-powered-by exposed");
  });

  await step("robots.txt disallows /admin and /api", async () => {
    const { body } = await text("/robots.txt");
    assert(body.includes("Disallow: /admin") && body.includes("Disallow: /api/"), body);
  });

  await step("/admin is protected: redirect, noindex, 401 on API", async () => {
    const { res } = await text("/admin/dashboard");
    assert([302, 303, 307, 308].includes(res.status), `expected redirect, got ${res.status}`);
    assert((res.headers.get("location") || "").includes("/admin"), "redirect target");
    const login = await text("/admin");
    assert((login.res.headers.get("x-robots-tag") || "").includes("noindex"), "admin not noindex");
    const api = await text("/api/admin/c/custom_requests");
    assert(api.res.status === 401, `API status ${api.res.status}`);
  });

  await step("Wrong password is rejected", async () => {
    await page.goto(BASE + "/admin");
    await page.waitForSelector("button[type=submit]:not([disabled])");
    await page.fill("#admin-password", "definitely-wrong");
    await page.click("button[type=submit]");
    await page.waitForSelector("#login-error");
    assert((await page.textContent("#login-error")).includes("Incorrect"), "no error shown");
  });

  await step("Admin login works and opens the dashboard", async () => {
    await page.fill("#admin-password", PASSWORD);
    await page.click("button[type=submit]");
    await page.waitForURL("**/admin/dashboard", { timeout: 15000 });
    await page.waitForSelector("text=Total Products");
    const cookie = (await ctx.cookies()).find((c) => c.name === "approx_admin");
    assert(cookie && cookie.httpOnly && cookie.sameSite === "Strict", "session cookie flags");
  });

  await step("Product creation (saved as draft, not public)", async () => {
    await page.goto(BASE + "/admin/products");
    await page.click("text=Add Product");
    await page.fill("#f-name", productName);
    await page.fill("#f-tagline", "An AI assistant for field teams");
    await page.fill("#f-description", "Created by the end-to-end test.");
    await page.fill("#f-features", "Offline mode\nVoice notes");
    await page.locator("#f-features").blur();
    await page.click("button:has-text('Create product')");
    await page.waitForSelector(`text=${productName}`);
    const row = page.locator("tr", { hasText: productName });
    assert((await row.textContent()).includes("Draft"), "new product should be Draft");
    const home = await text("/");
    assert(!home.body.includes(productName), "draft product visible on homepage");
    const detail = await text(`/products/${productSlug}`);
    assert(detail.res.status === 404, `draft product page status ${detail.res.status}`);
  });

  await step("Product editing", async () => {
    const row = page.locator("tr", { hasText: productName });
    await row.locator("button[aria-label=Edit]").click();
    await page.fill("#f-tagline", "Edited tagline from e2e");
    await page.click("button:has-text('Save changes')");
    await page.waitForSelector("text=Changes saved");
  });

  await step("Product publishing makes it appear on the website", async () => {
    const row = page.locator("tr", { hasText: productName });
    await row.locator("button:has-text('Publish')").click();
    await page.waitForFunction((n) => [...document.querySelectorAll("tr")].some((tr) => tr.textContent.includes(n) && tr.textContent.includes("Published")), productName);
    const home = await text("/");
    assert(home.body.includes(productName), "published product missing from homepage");
    const detail = await text(`/products/${productSlug}`);
    assert(detail.res.status === 200 && detail.body.includes("Edited tagline from e2e"), `product page ${detail.res.status}`);
  });

  await step("Homepage control: hiding a section updates the homepage", async () => {
    await page.goto(BASE + "/admin/homepage");
    const toggle = page.locator("button[role=switch][aria-label='Show Video showcase']");
    await toggle.click();
    await page.waitForSelector("text=Homepage updated");
    let home = await text("/");
    assert(!home.body.includes('id="videos"'), "video section still shown");
    await toggle.click();
    await page.waitForTimeout(500);
    home = await text("/");
    assert(home.body.includes('id="videos"'), "video section not restored");
  });

  await step("Pricing change is used by the public builder", async () => {
    const res = await page.evaluate(async () => {
      const list = await fetch("/api/admin/c/pricing_rules?filterField=category&filterValue=base").then((r) => r.json());
      const base = list.items[0];
      const r = await fetch(`/api/admin/c/pricing_rules/${base.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ min: 70000, max: 110000 }),
      });
      return r.status;
    });
    assert(res === 200, `patch status ${res}`);
    const home = await text("/");
    assert(home.body.includes("70000") || home.body.includes("70,000"), "new base price not delivered to the builder");
  });

  await step("Custom package request submission (public builder)", async () => {
    const pub = await ctx.newPage();
    await pub.goto(BASE + "/#builder");
    await pub.waitForSelector("#contact button[type=submit]:not([disabled])"); // hydrated
    await pub.selectOption("#b-type", { index: 1 });
    await pub.click("#builder button:has-text('Continue')");
    await pub.click("#builder [role=checkbox]:has-text('Web application')");
    await pub.click("#builder [role=checkbox]:has-text('Android app')");
    // platforms → AI → automation → integrations → design & maintenance → details
    for (let i = 0; i < 5; i++) await pub.click("#builder button:has-text('Continue')");
    await pub.fill("#d-name", "E2E Customer");
    await pub.fill("#d-email", "e2e.customer@example.com");
    await pub.fill("#d-phone", "+92 300 0000000");
    await pub.fill("#d-company", "E2E Test Co");
    await pub.fill("#d-req", "Need a field sales app with an admin dashboard.");
    await pub.click("#builder button:has-text('Request Final Quote')");
    await pub.waitForSelector("text=Request received", { timeout: 15000 });
    await pub.close();
    await page.goto(BASE + "/admin/requests");
    await page.waitForSelector("text=E2E Customer");
    await page.locator("tr", { hasText: "E2E Customer" }).first().locator("button[aria-label=View]").click();
    await page.waitForSelector("text=Estimated package");
    assert((await page.textContent("[role=dialog]")).includes("Web application"), "selection labels missing");
    await page.keyboard.press("Escape");
  });

  await step("Contact form submission", async () => {
    const pub = await ctx.newPage();
    await pub.goto(BASE + "/#contact");
    await pub.waitForSelector("#contact button[type=submit]:not([disabled])"); // hydrated
    await pub.click("#contact button[type=submit]");
    await pub.waitForSelector("#c-name-error");
    await pub.fill("#c-name", "E2E Contact");
    await pub.fill("#c-email", "e2e.contact@example.com");
    await pub.fill("#c-message", "Hello, we would like to discuss a project.");
    await pub.click("#contact button[type=submit]");
    await pub.waitForSelector("text=Message sent", { timeout: 15000 });
    await pub.close();
    await page.goto(BASE + "/admin/messages");
    await page.waitForSelector("text=E2E Contact");
    await page.goto(BASE + "/admin/leads");
    await page.waitForSelector("text=E2E Contact");
    await page.waitForSelector("text=E2E Customer");
  });

  await step("Image upload works; SVG upload is rejected", async () => {
    const png = fs.readFileSync(path.join(__dirname, "..", "public", "brand", "logo-128.png")).toString("base64");
    const out = await page.evaluate(async (b64) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const fd = new FormData();
      fd.append("file", new File([bytes], "logo.png", { type: "image/png" }));
      fd.append("folder", "e2e");
      const ok = await fetch("/api/admin/upload", { method: "POST", body: fd }).then(async (r) => ({ s: r.status, j: await r.json() }));
      const svg = new FormData();
      svg.append("file", new File(['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'], "x.svg", { type: "image/svg+xml" }));
      const bad = await fetch("/api/admin/upload", { method: "POST", body: svg }).then((r) => r.status);
      return { ok, bad };
    }, png);
    assert(out.ok.s === 201 && out.ok.j.item.url, `upload status ${out.ok.s}`);
    assert(out.bad === 415, `svg status ${out.bad}`);
    const img = await fetch(out.ok.j.item.url.startsWith("/") ? BASE + out.ok.j.item.url : out.ok.j.item.url);
    assert(img.status === 200, `uploaded file status ${img.status}`);
  });

  await step("Cross-site admin requests are rejected (CSRF)", async () => {
    const cookie = (await ctx.cookies()).find((c) => c.name === "approx_admin");
    const res = await fetch(BASE + "/api/admin/c/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://evil.example", Cookie: `approx_admin=${cookie.value}` },
      body: JSON.stringify({ name: "Evil" }),
    });
    assert(res.status === 403, `status ${res.status}`);
  });

  let oldCookie;
  await step("Logout ends the session server-side", async () => {
    oldCookie = (await ctx.cookies()).find((c) => c.name === "approx_admin");
    await page.goto(BASE + "/admin/dashboard");
    await page.click("button:has-text('Logout')");
    await page.waitForURL("**/admin?loggedOut=1");
    await page.goto(BASE + "/admin/dashboard");
    await page.waitForURL("**/admin?expired=1");
    const reuse = await fetch(BASE + "/api/admin/c/products", { headers: { Cookie: `approx_admin=${oldCookie.value}` } });
    assert(reuse.status === 401, `old cookie still valid: ${reuse.status}`);
  });

  await step("Cleanup: remove e2e product", async () => {
    await page.goto(BASE + "/admin");
    await page.waitForSelector("button[type=submit]:not([disabled])");
    await page.fill("#admin-password", PASSWORD);
    await page.click("button[type=submit]");
    await page.waitForURL("**/admin/dashboard");
    await page.goto(BASE + "/admin/products");
    await page.locator("tr", { hasText: productName }).locator("button[aria-label=Delete]").click();
    await page.click("button:has-text('Delete permanently')");
    await page.waitForSelector("text=Product deleted");
  });

  await step("Login brute-force protection (rate limit)", async () => {
    let last = 0;
    for (let i = 0; i < 7; i++) {
      const r = await fetch(BASE + "/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: BASE, "X-Forwarded-For": "203.0.113.77" },
        body: JSON.stringify({ password: "nope" }),
      });
      last = r.status;
    }
    assert(last === 429, `expected 429, got ${last}`);
  });

  await step("No uncaught page errors", async () => {
    assert(pageErrors.length === 0, pageErrors.join(" | "));
  });

  await browser.close();
  console.log(`\nE2E results (${BASE})\n${results.join("\n")}\n`);
  console.log(failures ? `${failures} step(s) failed` : "All steps passed");
  process.exit(failures ? 1 : 0);
})();
