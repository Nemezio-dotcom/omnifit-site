#!/usr/bin/env node
/* Measurement test (CANON MEASUREMENT; DEPLOY.md "Measurement").

   Serves public/ on 127.0.0.1 the way Cloudflare Pages does (/slug ->
   public/slug.html, / -> public/index.html), drives the built site in Chromium and asserts:

     - the production branch runs on the production hostname (mapped to the
       local server with --host-resolver-rules), on localhost only with the
       test override ?omnifit-track=prod, and nowhere else;
     - every event in CANON MEASUREMENT fires with its params (incl. the rates
       chooser's rates_chooser_result, the rates page's closed sections
       opening from an anchor or a URL hash, and the founders landing page's
       inline-booking events, booking_completed included), as a hit to
       google-analytics.com in production mode and as a "[omnifit-track]"
       console line otherwise;
     - Clarity never loads on /fit-check, and on a non-production host no
       request reaches google-analytics.com, googletagmanager.com or clarity.ms;
     - the Meta Pixel (Nov 25 2026): in production mode Meta's script is
       requested once and PageView is sent once with the pixel ID and nothing
       else; neither happens on /fit-check; a completed inline Calendly
       booking sends booking_completed to GA4 and Schedule to Meta exactly
       once per page load, with nothing from the message payload; and on a
       non-production host no request reaches connect.facebook.net or
       facebook.com at all;
     - the founders landing page's Meta click events (Nov 28 2026), on that
       page only: InitiateCheckout (content_name "Founders First Visit") on
       each booking button, the custom CalendlyTimeSelected on a day and time
       picked in the embed, Contact (content_name "Founders text link") on the
       sms: text link; Schedule unchanged beside them; and with the pixel
       absent the same taps send nothing to Meta and raise no error;
     - the OpenAI Measurement Pixel, the ChatGPT ads pixel (Dec 3 2026): in
       production mode OpenAI's script is requested once and page_viewed is
       sent once with the pixel ID and the event's type and nothing else
       (init carries no user data and no debug flag); neither happens on
       /fit-check; a completed inline Calendly booking sends
       appointment_scheduled exactly once per page load, with its type and
       nothing from the message payload; no click, form, phone or email
       event and none of the founders click events reaches OpenAI; on a
       non-production host no request reaches bzrcdn.openai.com or
       bzr.openai.com at all; and with OpenAI's script blocked (an ad
       blocker) the booking is still reported to GA4 and Meta and nothing
       throws;
     - the Content-Security-Policy that public/_headers sets on every page
       stops none of it: the local server sends that policy (see CSP below)
       and every page reports its violations.

   NO HIT REACHES GOOGLE, MICROSOFT, META OR OPENAI. The request for gtag.js is answered
   with a stub that forwards each gtag('event', ...) to google-analytics.com/g/collect
   in GA4's own shape (en=<event>, ep.<param>=<value>); the request for Meta's
   fbevents.js is answered with a stub that forwards each fbq('track', ...) to
   www.facebook.com/tr in the pixel's own shape (id=<pixel>, ev=<event>,
   cd[<param>]=<value>, and ud[<field>]=<value> for anything given to init);
   the request for OpenAI's oaiq.min.js is answered with a stub that forwards
   each oaiq('measure', ...) to bzr.openai.com/v1/sdk/events (pid=<pixel>,
   ev=<event>, d[<field>]=<value> for the event data, o[<field>] for the
   options argument, i[<option>] for anything given to init besides pixelId);
   and every request to google-analytics.com, clarity.ms, facebook.com,
   bzr.openai.com and the
   HubSpot loaders is intercepted and answered locally. Fonts, images and
   anything else external are blocked.

       python3 build.py
       NODE_PATH="$(npm root -g)" node tools/tracktest.js      # prints the results table
       NODE_PATH="$(npm root -g)" node tools/tracktest.js --only=10   # one section (or 2,10)

   Needs Node 18+ and the playwright package with Chromium (npm i -g playwright
   && npx playwright install chromium). Exit code 1 if any row fails. */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");

let chromium;
try { ({ chromium } = require("playwright")); } catch (e) {
  console.error("playwright not found: npm i -g playwright && npx playwright install chromium, then run with NODE_PATH=\"$(npm root -g)\"");
  process.exit(2);
}

const ROOT = path.resolve(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const GA4 = "G-0K6VLEC2VJ";
const CLARITY = "yzawpvwvdf";
const META = "3596878003826620";
const OPENAI = "Y3q2it2mfwmfPiZcYq7s8x";
const OAI_SDK = "https://bzrcdn.openai.com/sdk/oaiq.min.js";
const PROD_HOST = "www.omnifittraining.com";
const PREVIEW_HOST = "preview.omnifit-site.example";
const FLAG = "omnifit-track=prod";

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".xml": "application/xml", ".txt": "text/plain" };

/* CSP: the policy Cloudflare Pages will send, read from the catch-all block
   of the built public/_headers, minus upgrade-insecure-requests. That one
   directive rewrites every http:// request to https://, and this server is
   plain http, so with it no page could load its own CSS; it restricts no
   host, so leaving it out changes nothing about what the policy blocks. */
function builtCsp() {
  const f = path.join(PUBLIC, "_headers");
  if (!fs.existsSync(f)) return null;
  let block = null;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    if (line && !/^\s/.test(line)) block = line.trim();
    else if (block === "/*" && /^\s*content-security-policy:/i.test(line)) {
      return line.slice(line.indexOf(":") + 1).split(";").map((d) => d.trim())
        .filter((d) => d && d !== "upgrade-insecure-requests").join("; ");
    }
  }
  return null;
}
const CSP = builtCsp();
const cspArg = (process.argv.find((a) => a.startsWith("--csp=")) || "").slice(6); // negative test only

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const policy = cspArg || CSP;
      if (policy) res.setHeader("Content-Security-Policy", policy);
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.length > 1) p = p.replace(/\/+$/, "");
      const candidates = p === "/" ? [path.join(PUBLIC, "index.html")]
        : [path.join(PUBLIC, p), path.join(PUBLIC, p + ".html")];
      for (const f of candidates) {
        if (f.startsWith(PUBLIC) && fs.existsSync(f) && fs.statSync(f).isFile()) {
          res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
          return res.end(fs.readFileSync(f));
        }
      }
      res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
      res.end(fs.readFileSync(path.join(PUBLIC, "404.html")));
    });
    srv.listen(0, "127.0.0.1", () => resolve(srv));
  });
}

/* fbevents.js stand-in: drains the queue the site-wide header built and then
   takes each fbq() call directly, as Meta's script does. init registers the
   pixel (and any user data given to it, which the real script would send as
   ud[...]); track / trackCustom become one hit per registered pixel. */
function fbqStub() {
  return `(function(){
    var f = window.fbq; if (!f || !f.queue) return;
    var pixels = [], set = [];
    function send(args){
      var a = Array.prototype.slice.call(args);
      if (a[0] === 'init') { pixels.push({ id: a[1], ud: a[2] || {} }); return; }
      if (a[0] === 'set') { set.push(a.slice(1).join(':')); return; }
      if (a[0] !== 'track' && a[0] !== 'trackCustom') return;
      pixels.forEach(function(p){
        var q = ['id=' + encodeURIComponent(p.id), 'ev=' + encodeURIComponent(a[1])];
        Object.keys(a[2] || {}).forEach(function(k){ q.push('cd[' + encodeURIComponent(k) + ']=' + encodeURIComponent(a[2][k])); });
        Object.keys(p.ud).forEach(function(k){ q.push('ud[' + encodeURIComponent(k) + ']=' + encodeURIComponent(p.ud[k])); });
        fetch('https://www.facebook.com/tr/?' + q.join('&'), {method:'GET', mode:'no-cors', keepalive:true}).catch(function(){});
      });
    }
    f.callMethod = function(){ send(arguments); };
    window.__fbqSet = set;
    var queued = f.queue.splice(0);
    for (var i = 0; i < queued.length; i++) send(queued[i]);
  })();`;
}

/* oaiq.min.js stand-in (OpenAI Measurement Pixel, Dec 3 2026): drains the
   queue the site-wide header built (window.oaiq.q), replaces the global with
   a live function and then takes each oaiq() call directly, as OpenAI's
   script does. init registers the pixel and keeps every option it was given
   besides pixelId (user data, the debug flag: the site gives none); measure
   becomes one hit per registered pixel. */
function oaiqStub() {
  return `(function(){
    var f = window.oaiq; if (!f || !f.q) return;
    var pixels = [];
    function flat(v){ return (v && typeof v === 'object') ? JSON.stringify(v) : String(v); }
    function add(q, prefix, o){ Object.keys(o || {}).forEach(function(k){ q.push(prefix + '[' + encodeURIComponent(k) + ']=' + encodeURIComponent(flat(o[k]))); }); }
    function send(args){
      var a = Array.prototype.slice.call(args);
      if (a[0] === 'init') {
        var o = a[1] || {}, extra = {};
        Object.keys(o).forEach(function(k){ if (k !== 'pixelId') extra[k] = o[k]; });
        pixels.push({ id: o.pixelId, extra: extra });
        return;
      }
      if (a[0] !== 'measure') return;
      pixels.forEach(function(p){
        var q = ['pid=' + encodeURIComponent(p.id), 'ev=' + encodeURIComponent(a[1])];
        add(q, 'd', a[2]); add(q, 'o', a[3]); add(q, 'i', p.extra);
        fetch('https://bzr.openai.com/v1/sdk/events?' + q.join('&'), {method:'POST', mode:'no-cors', keepalive:true}).catch(function(){});
      });
    }
    var live = function(){ send(arguments); };
    live.q = [];
    window.oaiq = live;
    var queued = f.q.splice(0);
    for (var i = 0; i < queued.length; i++) send(queued[i]);
  })();`;
}

/* gtag.js stand-in: forwards gtag('event', name, params) as GA4 would. */
function gtagStub(tid) {
  return `(function(){
    var dl = window.dataLayer = window.dataLayer || [];
    function send(args){
      if (!args || args[0] !== 'event') return;
      var params = args[2] || {}, q = ['v=2','tid=${tid}','en=' + encodeURIComponent(args[1])];
      Object.keys(params).forEach(function(k){ q.push('ep.' + encodeURIComponent(k) + '=' + encodeURIComponent(params[k])); });
      fetch('https://www.google-analytics.com/g/collect?' + q.join('&'), {method:'POST', mode:'no-cors', keepalive:true}).catch(function(){});
    }
    for (var i = 0; i < dl.length; i++) send(dl[i]);
    var push = dl.push;
    dl.push = function(a){ var r = push.call(dl, a); send(a); return r; };
  })();`;
}

const rows = [];
let failures = 0;
function assert(area, check, expected, got) {
  // JSON.stringify(undefined) is undefined, not a string: print it as a word.
  const str = (v) => { const s = JSON.stringify(v); return s === undefined ? "undefined" : s; };
  const ok = str(expected) === str(got);
  if (!ok) failures++;
  rows.push({ area, check, expected: str(expected), got: str(got), ok });
  return ok;
}

/* One section of the run. A section that throws (a selector that no longer
   exists, a timeout) is one FAIL row; the sections after it still run and the
   table still prints. --only=10 (or --only=2,10) runs just those sections. */
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
async function section(title, fn) {
  if (ONLY.length && !ONLY.includes(title.split(".")[0])) return;
  try { await fn(); } catch (e) {
    failures++;
    rows.push({ area: title, check: "section ran to the end", expected: JSON.stringify("no error"), got: JSON.stringify(String(e && e.message || e).split("\n").slice(0, 2).join(" ").replace(/\u001b\[\d+m/g, "").slice(0, 200)), ok: false });
  }
}

async function newPage(browser, { viewport } = {}) {
  const context = await browser.newContext({ viewport: viewport || { width: 1366, height: 900 } });
  const page = await context.newPage();
  const hits = []; // {kind, url, params}
  const logs = []; // "[omnifit-track] ..." console lines
  const other = new Set();
  const csp = []; // "<directive> <blocked URI>" per Content-Security-Policy violation
  await page.exposeFunction("__cspViolation", (v) => { csp.push(v); });
  await page.addInitScript(() => {
    // No navigation or popups in the test; the site's own listener still runs.
    window.addEventListener("click", (e) => {
      const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (a) e.preventDefault();
    }, true);
    if (window === window.top) document.addEventListener("securitypolicyviolation", (e) => {
      window.__cspViolation(e.effectiveDirective + " " + e.blockedURI);
    });
  });
  page.on("console", (m) => { const t = m.text(); if (t.startsWith("[omnifit-track]")) logs.push(t); });
  await page.route("**/*", (route) => {
    const u = new URL(route.request().url());
    const h = u.hostname;
    if (h === "127.0.0.1" || h === "localhost" || h === PROD_HOST || h === PREVIEW_HOST) return route.continue();
    if (h === "www.googletagmanager.com" && u.pathname === "/gtag/js") {
      hits.push({ kind: "gtag.js", url: u.href, id: u.searchParams.get("id") });
      return route.fulfill({ status: 200, contentType: "text/javascript", body: gtagStub(u.searchParams.get("id")) });
    }
    if (/(^|\.)google-analytics\.com$/.test(h)) {
      const params = {};
      u.searchParams.forEach((v, k) => { if (k.startsWith("ep.")) params[k.slice(3)] = v; });
      hits.push({ kind: "ga", url: u.href, event: u.searchParams.get("en"), tid: u.searchParams.get("tid"), params });
      return route.fulfill({ status: 204, body: "" });
    }
    if (/(^|\.)facebook\.net$/.test(h)) {
      hits.push({ kind: "fbevents.js", url: u.href });
      return route.fulfill({ status: 200, contentType: "text/javascript", body: fbqStub() });
    }
    if (/(^|\.)facebook\.com$/.test(h)) {
      const keys = [];
      u.searchParams.forEach((v, k) => { keys.push(k); });
      hits.push({ kind: "meta", url: u.href, event: u.searchParams.get("ev"), id: u.searchParams.get("id"), keys });
      return route.fulfill({ status: 200, contentType: "image/gif", body: "" });
    }
    if (h === "bzrcdn.openai.com") {
      hits.push({ kind: "oaiq.js", url: u.href });
      return route.fulfill({ status: 200, contentType: "text/javascript", body: oaiqStub() });
    }
    if (h === "bzr.openai.com") {
      const keys = [], data = {};
      u.searchParams.forEach((v, k) => { keys.push(k); const m = k.match(/^d\[(.+)\]$/); if (m) data[m[1]] = v; });
      hits.push({ kind: "oai", url: u.href, event: u.searchParams.get("ev"), id: u.searchParams.get("pid"), keys, data });
      return route.fulfill({ status: 204, body: "" });
    }
    if (h === "www.clarity.ms") {
      hits.push({ kind: "clarity", url: u.href, id: u.pathname.split("/").pop() });
      return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    }
    if (h === "js-na2.hs-scripts.com" || h === "js-na2.hsforms.net") {
      hits.push({ kind: "hubspot", url: u.href });
      return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    }
    other.add(h);
    return route.abort();
  });
  const ga = () => hits.filter((x) => x.kind === "ga").map((x) => ({ event: x.event, params: x.params }));
  // Meta hits as {event, id, keys}: keys is every query parameter the hit carried.
  const meta = () => hits.filter((x) => x.kind === "meta").map((x) => ({ event: x.event, id: x.id, keys: x.keys }));
  // OpenAI pixel hits as {event, id, keys, data}: keys is every query parameter
  // the hit carried, data the event data read back from its d[...] keys.
  const oai = () => hits.filter((x) => x.kind === "oai").map((x) => ({ event: x.event, id: x.id, keys: x.keys, data: x.data }));
  const count = (kind) => hits.filter((x) => x.kind === kind).length;
  const waitFor = async (pred, ms = 4000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (pred()) return true; await page.waitForTimeout(50); }
    return pred();
  };
  const parsedLogs = () => logs.map((l) => {
    const m = l.match(/^\[omnifit-track\] (\S+) (.*)$/);
    return { event: m[1], params: JSON.parse(m[2]) };
  });
  return { context, page, hits, logs, other, csp, ga, meta, oai, count, waitFor, parsedLogs };
}

/* The completed-booking message as Calendly's embed posts it (the event and
   invitee URIs), with extra fields no real message carries, so the test can
   prove that none of it is forwarded. */
const SCHEDULED_PAYLOAD = {
  event: { uri: "https://api.calendly.com/scheduled_events/TRACKTEST-EVENT-URI" },
  invitee: { uri: "https://api.calendly.com/scheduled_events/TRACKTEST-EVENT-URI/invitees/TRACKTEST-INVITEE-URI",
    name: "Tracktest Person", email: "tracktest.person@example.com" },
  price: "99.00",
};
const SCHEDULED_SECRETS = ["TRACKTEST-EVENT-URI", "TRACKTEST-INVITEE-URI", "Tracktest Person", "tracktest.person@example.com", "99.00", "api.calendly.com"];
const SCHEDULED_FRAME = "<script>var m={event:'calendly.event_scheduled',payload:" + JSON.stringify(SCHEDULED_PAYLOAD) + "};parent.postMessage(m,'*');parent.postMessage(m,'*');</script>";

async function scrollThrough(page, step = 500, pause = 120) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= total; y += step) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(pause); }
}

/* Fit Check v3 (Oct 26 2026): ten questions, every one a list of option
   buttons, in this order: start (3 options), background (3), body (3),
   goal (5), days (4), where (4), who (2), budget (6), dial (4: Full
   Accountability, Coached, Train Only, not sure = Full Accountability),
   standards (4; the last, "I don't want to be held to that", is the only
   answer that holds the result). */
async function runFitCheck(page, answers) {
  // answers: array per question; number = option index, {scale: n} = scale value
  await page.click("#of-fit #start");
  for (let i = 0; i < answers.length; i++) {
    const a = answers[i];
    if (typeof a === "number") await page.locator("#of-fit #qbody .opts .opt").nth(a).click();
    else await page.locator(`#of-fit #qbody .scale .opt[data-v="${a.scale}"]`).click();
    await page.click("#of-fit #next");
  }
}

(async () => {
  const srv = await serve();
  const port = srv.address().port;
  const base = (host) => `http://${host}:${port}`;
  const L = base("localhost");
  const browser = await chromium.launch({ args: [`--host-resolver-rules=MAP ${PROD_HOST} 127.0.0.1, MAP ${PREVIEW_HOST} 127.0.0.1`] });

  // ---- 1. Production hostname, no flag: both load; Clarity not on /fit-check
  await section("1. Production hostname, no flag: both load; Clarity not on /fit-check", async () => {
    const t = await newPage(browser);
    const served = await t.page.goto(`${base(PROD_HOST)}/`);
    await t.waitFor(() => t.count("hubspot") > 0, 9000); // the deferred callback has run
    assert("prod host /", "gtag.js requested with the GA4 ID", [GA4], t.hits.filter((x) => x.kind === "gtag.js").map((x) => x.id));
    assert("prod host /", "Clarity tag requested with the project ID", [CLARITY], t.hits.filter((x) => x.kind === "clarity").map((x) => x.id));
    assert("prod host /", "window.gtag is a function", "function", await t.page.evaluate(() => typeof window.gtag));
    await t.waitFor(() => t.count("meta") > 0 && t.count("oai") > 0);
    await t.page.waitForTimeout(300);
    assert("prod host /", "OpenAI pixel: oaiq.min.js requested once, from bzrcdn.openai.com", [OAI_SDK], t.hits.filter((x) => x.kind === "oaiq.js").map((x) => x.url));
    assert("prod host /", "OpenAI pixel: one hit on load, page_viewed, carrying the pixel ID and the event's type and nothing else (no user data or debug flag on init, no page name, no options)", [{ event: "page_viewed", id: OPENAI, keys: ["pid", "ev", "d[type]"], data: { type: "contents" } }], t.oai());
    assert("prod host /", "Meta Pixel: fbevents.js requested once, from connect.facebook.net", ["https://connect.facebook.net/en_US/fbevents.js"], t.hits.filter((x) => x.kind === "fbevents.js").map((x) => x.url));
    assert("prod host /", "Meta Pixel: one hit on load, PageView, carrying the pixel ID and nothing else (no advanced matching, no parameters)", [{ event: "PageView", id: META, keys: ["id", "ev"] }], t.meta());
    assert("prod host /", "Meta Pixel: autoConfig switched off for this pixel before init", ["autoConfig:false:" + META], await t.page.evaluate(() => window.__fbqSet));
    assert("prod host /", "the _headers Content-Security-Policy is being sent, and nothing violated it", { policy: CSP, violations: [] }, { policy: served.headers()["content-security-policy"] || null, violations: t.csp });
    assert("prod host /", "no other external host requested", [], [...t.other].filter((h) => !/fonts\.(googleapis|gstatic)\.com|squarespace-cdn\.com/.test(h)));
    await t.context.close();
    const f = await newPage(browser);
    await f.page.goto(`${base(PROD_HOST)}/fit-check`);
    await f.waitFor(() => f.count("hubspot") > 0, 9000);
    await f.page.waitForTimeout(500);
    assert("prod host /fit-check", "gtag.js requested", 1, f.count("gtag.js"));
    assert("prod host /fit-check", "Clarity NOT requested", 0, f.count("clarity"));
    assert("prod host /fit-check", "Meta Pixel absent: no script, no hit, window.fbq undefined", { script: 0, hit: 0, fbq: "undefined" }, { script: f.count("fbevents.js"), hit: f.count("meta"), fbq: await f.page.evaluate(() => typeof window.fbq) });
    assert("prod host /fit-check", "OpenAI pixel absent: no script, no hit, window.oaiq undefined", { script: 0, hit: 0, oaiq: "undefined" }, { script: f.count("oaiq.js"), hit: f.count("oai"), oaiq: await f.page.evaluate(() => typeof window.oaiq) });
    await f.context.close();
  });

  // ---- 2. localhost + override: homepage clicks (nav, hero, footer, tel, mailto)
  await section("2. localhost + override: homepage clicks (nav, hero, footer, tel, mailto)", async () => {
    const t = await newPage(browser);
    await t.page.goto(`${L}/?${FLAG}`);
    await t.waitFor(() => t.count("hubspot") > 0, 9000);
    assert("localhost+flag /", "override loads gtag.js and Clarity", { gtag: 1, clarity: 1 }, { gtag: t.count("gtag.js"), clarity: t.count("clarity") });
    await t.waitFor(() => t.count("meta") > 0);
    assert("localhost+flag /", "override loads the Meta Pixel too: one script, one PageView", { script: 1, hits: ["PageView"] }, { script: t.count("fbevents.js"), hits: t.meta().map((x) => x.event) });
    await t.waitFor(() => t.count("oai") > 0);
    assert("localhost+flag /", "override loads the OpenAI pixel too: one script, one page_viewed", { script: 1, hits: ["page_viewed"] }, { script: t.count("oaiq.js"), hits: t.oai().map((x) => x.event) });
    await t.page.click("#site-header .site-nav__cta");
    await t.waitFor(() => t.ga().length >= 1);
    assert("localhost+flag /", "nav Calendly click", [{ event: "book_consultation_click", params: { cta_location: "home", cta_label: "Book Your Consultation", cta_position: "nav" } }], t.ga().slice(0, 1));
    await t.page.click("#omni-hero a[href*='calendly.com']");
    await t.waitFor(() => t.ga().length >= 2);
    assert("localhost+flag /", "homepage hero Calendly click", { event: "book_consultation_click", params: { cta_location: "home", cta_label: "Book Your Consultation", cta_position: "hero" } }, t.ga()[1]);
    await t.page.click("#site-announce .site-announce__link");
    await t.waitFor(() => t.ga().length >= 3);
    assert("localhost+flag /", "announcement bar Calendly click is nav", "nav", t.ga()[2] && t.ga()[2].params.cta_position);
    await t.page.click("footer a[href*='calendly.com']");
    await t.waitFor(() => t.ga().length >= 4);
    assert("localhost+flag /", "footer Calendly click", { event: "book_consultation_click", params: { cta_location: "home", cta_label: "Book Your 45-Min Consultation", cta_position: "footer" } }, t.ga()[3]);
    await t.page.click("footer a[href^='tel:']");
    await t.waitFor(() => t.ga().length >= 5);
    assert("localhost+flag /", "tel: click", { event: "phone_click", params: { cta_location: "home" } }, t.ga()[4]);
    await t.page.click("footer a[href^='mailto:']");
    await t.waitFor(() => t.ga().length >= 6);
    assert("localhost+flag /", "mailto: click", { event: "email_click", params: { cta_location: "home" } }, t.ga()[5]);
    await t.page.click("#site-nav a[href='/training-rates-san-diego']");
    await t.page.waitForTimeout(300);
    assert("localhost+flag /", "an internal link sends nothing", 6, t.ga().length);
    assert("localhost+flag /", "every hit carries the GA4 ID", [GA4], [...new Set(t.hits.filter((x) => x.kind === "ga").map((x) => x.tid))]);
    assert("localhost+flag /", "no console fallback lines in production mode", 0, t.logs.length);
    assert("localhost+flag /", "Meta Pixel: six site events later, still only the PageView (no click, phone or email event reaches Meta)", ["PageView"], t.meta().map((x) => x.event));
    assert("localhost+flag /", "OpenAI pixel: six site events later, still only page_viewed (no click, phone or email event reaches OpenAI)", ["page_viewed"], t.oai().map((x) => x.event));
    await t.context.close();
  });

  // ---- 3. localhost + override: rates hero click, section views once each
  await section("3. localhost + override: rates hero click, section views once each", async () => {
    const t = await newPage(browser);
    await t.page.goto(`${L}/training-rates-san-diego?${FLAG}`);
    await t.page.click(".rt-hero a[href*='calendly.com']");
    await t.waitFor(() => t.ga().length >= 1);
    assert("localhost+flag /training-rates-san-diego", "rates hero Calendly click", { event: "book_consultation_click", params: { cta_location: "training-rates-san-diego", cta_label: "Book Your Consultation", cta_position: "hero" } }, t.ga()[0]);
    const views = () => t.ga().filter((e) => e.event === "rates_section_view").map((e) => e.params.section);
    assert("localhost+flag /training-rates-san-diego", "no section view before scrolling", [], views());
    // Chooser: one rates_chooser_result per new result, nothing before both steps are chosen
    const chooser = () => t.ga().filter((e) => e.event === "rates_chooser_result").map((e) => e.params);
    const pick = (name, value) => t.page.click(`#rt-chooser label:has(input[name="${name}"][value="${value}"])`);
    await pick("rt-ch-format", "studio");
    await t.page.waitForTimeout(200);
    assert("localhost+flag /training-rates-san-diego", "chooser: no event after step 1 alone", [], chooser());
    await pick("rt-ch-freq", "1");
    await t.waitFor(() => chooser().length >= 1);
    await t.page.click("#rt-chooser .rt-ch-couples");
    await t.waitFor(() => chooser().length >= 2);
    await pick("rt-ch-format", "inhome");
    await pick("rt-ch-freq", "3");
    await t.waitFor(() => chooser().length >= 4);
    await pick("rt-ch-format", "virtual");
    await t.page.waitForTimeout(200);
    const beforeTier = chooser().length;
    await pick("rt-ch-tier", "async");
    await t.waitFor(() => chooser().length >= beforeTier + 1);
    await pick("rt-ch-tier", "async"); // same result again: nothing new
    await t.page.waitForTimeout(200);
    assert("localhost+flag /training-rates-san-diego", "chooser: rates_chooser_result per new result, params format/frequency/couples/offer", [
      { format: "studio", frequency: "1x", couples: "false", offer: "foundation" },
      { format: "studio", frequency: "1x", couples: "true", offer: "foundation" },
      { format: "inhome", frequency: "1x", couples: "true", offer: "foundation" },
      { format: "inhome", frequency: "3x", couples: "true", offer: "program" },
      { format: "virtual", frequency: "async", couples: "false", offer: "reset" },
    ], chooser());
    assert("localhost+flag /training-rates-san-diego", "chooser: switching to virtual before a tier sends nothing", 4, beforeTier);
    assert("localhost+flag /training-rates-san-diego", "chooser clicks send no section view", [], views());
    const xsecOpen = () => t.page.evaluate(() => [...document.querySelectorAll("details.rt-xsec")].map((d) => d.id + ":" + d.open));
    assert("localhost+flag /training-rates-san-diego", "seven expandable sections, closed by default", ["rt-foundation:false", "rt-program:false", "rt-sessions:false", "rt-tuneup:false", "rt-reset:false", "rt-change:false", "rt-dial:false"], await xsecOpen());
    await scrollThrough(t.page);
    await t.page.waitForTimeout(300);
    assert("localhost+flag /training-rates-san-diego", "rates scroll: four sections, in page order", ["rt-foundation", "rt-program", "rt-sessions", "rt-reset"], views());
    await t.page.evaluate(() => window.scrollTo(0, 0));
    await scrollThrough(t.page, 800, 60);
    await t.page.waitForTimeout(300);
    assert("localhost+flag /training-rates-san-diego", "second scroll adds nothing (once per section)", 4, views().length);
    assert("localhost+flag /training-rates-san-diego", "scrolling past opens nothing", 0, (await xsecOpen()).filter((x) => x.endsWith(":true")).length);
    await t.page.click(".rt-jump a[href='#rt-foundation']");
    await t.page.waitForTimeout(300);
    assert("localhost+flag /training-rates-san-diego", "jump-bar anchor opens the closed Foundation section", true, await t.page.evaluate(() => document.getElementById("rt-foundation").open));
    assert("localhost+flag /training-rates-san-diego", "an in-page anchor with no Calendly embed in its target is not a booking click", 0, t.ga().filter((e) => /^booking_/.test(e.event)).length);
    await t.page.click("#rt-foundation .rt-ladder-cta a[href*='calendly.com']");
    await t.waitFor(() => t.ga().filter((e) => e.event === "book_consultation_click").length >= 2);
    assert("localhost+flag /training-rates-san-diego", "Foundation ladder CTA (below the section head) is body", { event: "book_consultation_click", params: { cta_location: "training-rates-san-diego", cta_label: "Book Your Consultation", cta_position: "body" } }, t.ga().filter((e) => e.event === "book_consultation_click")[1]);
    await t.context.close();
    const h = await newPage(browser);
    await h.page.goto(`${L}/training-rates-san-diego#rt-program`);
    await h.page.waitForTimeout(300);
    assert("localhost /training-rates-san-diego#rt-program", "a URL hash opens its closed section, and only that one", ["rt-program"], await h.page.evaluate(() => [...document.querySelectorAll("details.rt-xsec")].filter((d) => d.open).map((d) => d.id)));
    await h.page.click("#rt-chooser label:has(input[value='virtual'])");
    await h.page.click("#rt-chooser label:has(input[name='rt-ch-tier'][value='1'])");
    await h.page.click("#rt-ch-result a.rt-ch-more");
    await h.page.waitForTimeout(300);
    assert("localhost /training-rates-san-diego#rt-program", "the result's section link opens the Executive Reset section", true, await h.page.evaluate(() => document.getElementById("rt-reset").open));
    await h.context.close();
  });

  // ---- 4. localhost + override: Fit Check to PASS (no Clarity)
  await section("4. localhost + override: Fit Check to PASS (no Clarity)", async () => {
    const t = await newPage(browser);
    await t.page.goto(`${L}/fit-check?${FLAG}`);
    await t.waitFor(() => t.count("hubspot") > 0, 9000);
    assert("localhost+flag /fit-check", "Clarity NOT requested on /fit-check", 0, t.count("clarity"));
    assert("localhost+flag /fit-check", "GA4 still loads on /fit-check", 1, t.count("gtag.js"));
    await t.page.waitForTimeout(500);
    assert("localhost+flag /fit-check", "Meta Pixel NOT requested on /fit-check", { script: 0, hit: 0 }, { script: t.count("fbevents.js"), hit: t.count("meta") });
    assert("localhost+flag /fit-check", "OpenAI pixel NOT requested on /fit-check, window.oaiq undefined", { script: 0, hit: 0, oaiq: "undefined" }, { script: t.count("oaiq.js"), hit: t.count("oai"), oaiq: await t.page.evaluate(() => typeof window.oaiq) });
    await t.page.click("#of-fit #start");
    assert("localhost+flag /fit-check", "nothing sent on Start", [], t.ga());
    await t.page.locator("#of-fit #qbody .opts .opt").nth(2).click();
    await t.waitFor(() => t.ga().length >= 1);
    assert("localhost+flag /fit-check", "fit_check_start on the first answer, no params", [{ event: "fit_check_start", params: {} }], t.ga());
    await t.page.locator("#of-fit #qbody .opts .opt").nth(1).click(); // change the answer
    await t.page.waitForTimeout(200);
    assert("localhost+flag /fit-check", "changing the first answer does not start again", 1, t.ga().length);
    await t.page.click("#of-fit #next");
    for (const a of [0, 0, 0, 1, 0, 0, 5, 1, 0]) { // dial: Coached; standards accepted
      await t.page.locator("#of-fit #qbody .opts .opt").nth(a).click();
      await t.page.click("#of-fit #next");
    }
    await t.waitFor(() => t.ga().length >= 2);
    assert("localhost+flag /fit-check", "pass: fit_check_complete with result and setting only", [{ event: "fit_check_start", params: {} }, { event: "fit_check_complete", params: { fit_result: "pass", fit_setting: "Coached" } }], t.ga());
    assert("localhost+flag /fit-check", "result section visible, verdict pass", true, await t.page.evaluate(() => !document.querySelector("#of-fit #result").hidden && !!document.querySelector("#of-fit .verdict.pass")));
    await t.page.click("#of-fit #result a[href*='calendly.com']");
    await t.waitFor(() => t.ga().length >= 3);
    assert("localhost+flag /fit-check", "result Book button click", { event: "book_consultation_click", params: { cta_location: "fit-check", cta_label: "Book Your Consultation", cta_position: "body" } }, t.ga()[2]);
    // Retake -> a new start and a new completion (hold this time)
    await t.page.click("#of-fit #redo");
    await runFitCheck(t.page, [0, 0, 0, 0, 0, 0, 0, 0, 0, 3]); // standards refused
    await t.waitFor(() => t.ga().length >= 5);
    assert("localhost+flag /fit-check", "retake: start again, then hold with no setting", [{ event: "fit_check_start", params: {} }, { event: "fit_check_complete", params: { fit_result: "hold" } }], t.ga().slice(3));
    assert("localhost+flag /fit-check", "a whole Fit Check, a retake and a booking click later: still nothing to OpenAI", { script: 0, hit: 0 }, { script: t.count("oaiq.js"), hit: t.count("oai") });
    await t.context.close();
  });

  // ---- 5. localhost + override: Fit Check to HOLD in a fresh session
  await section("5. localhost + override: Fit Check to HOLD in a fresh session", async () => {
    const t = await newPage(browser);
    await t.page.goto(`${L}/fit-check?${FLAG}`);
    await runFitCheck(t.page, [2, 1, 1, 3, 3, 2, 1, 0, 2, 3]); // the booking standards refused: the only hold
    await t.waitFor(() => t.ga().length >= 2);
    assert("localhost+flag /fit-check (hold)", "hold: start once, complete with fit_result hold only", [{ event: "fit_check_start", params: {} }, { event: "fit_check_complete", params: { fit_result: "hold" } }], t.ga());
    assert("localhost+flag /fit-check (hold)", "no param on any hit names an answer", [], t.hits.filter((x) => x.kind === "ga").flatMap((x) => Object.keys(x.params)).filter((k) => !["fit_result", "fit_setting"].includes(k)));
    assert("localhost+flag /fit-check (hold)", "hold result shown", true, await t.page.evaluate(() => !!document.querySelector("#of-fit .verdict.hold")));
    await t.context.close();
  });

  // ---- 6. localhost + override: HubSpot form submitted on /contactform
  await section("6. localhost + override: HubSpot form submitted on /contactform", async () => {
    const t = await newPage(browser);
    await t.page.goto(`${L}/contactform?${FLAG}`);
    await t.page.evaluate(() => window.postMessage({ type: "hsFormCallback", eventName: "onFormReady", id: "x" }, "*"));
    await t.page.evaluate(() => window.postMessage("hsFormCallback onFormSubmitted", "*"));
    await t.page.waitForTimeout(300);
    assert("localhost+flag /contactform", "onFormReady and a string message send nothing", [], t.ga());
    await t.page.evaluate(() => window.postMessage({ type: "hsFormCallback", eventName: "onFormSubmitted", id: "x" }, "*"));
    await t.waitFor(() => t.ga().length >= 1);
    assert("localhost+flag /contactform", "HubSpot onFormSubmitted -> generate_lead", [{ event: "generate_lead", params: { form_location: "contactform" } }], t.ga());
    await t.waitFor(() => t.count("oai") > 0);
    await t.page.waitForTimeout(300);
    assert("localhost+flag /contactform", "the form submission sends nothing to OpenAI: page_viewed only, pixel ID and type only", [{ event: "page_viewed", id: OPENAI, keys: ["pid", "ev", "d[type]"], data: { type: "contents" } }], t.oai());
    await t.context.close();
  });

  // ---- 7. localhost + override, phone viewport: 4S Ranch sticky bar
  await section("7. localhost + override, phone viewport: 4S Ranch sticky bar", async () => {
    const t = await newPage(browser, { viewport: { width: 390, height: 844 } });
    await t.page.goto(`${L}/personal-trainer-4s-ranch?${FLAG}`);
    await t.page.click(".sticky-bar-4sr a[href*='calendly.com']");
    await t.page.click(".sticky-bar-4sr a[href^='tel:']");
    await t.waitFor(() => t.ga().length >= 2);
    assert("localhost+flag /personal-trainer-4s-ranch (390px)", "sticky bar Calendly click", { event: "book_consultation_click", params: { cta_location: "personal-trainer-4s-ranch", cta_label: "Book 45-Min Consult", cta_position: "sticky" } }, t.ga()[0]);
    assert("localhost+flag /personal-trainer-4s-ranch (390px)", "sticky bar tel: click", { event: "phone_click", params: { cta_location: "personal-trainer-4s-ranch" } }, t.ga()[1]);
    assert("localhost+flag /personal-trainer-4s-ranch (390px)", "no page-level tracking script remains in <main>", 0, await t.page.evaluate(() => [...document.querySelectorAll("main script")].filter((s) => /gtag\(|dataLayer|lead_form_submit|cta_click/.test(s.textContent)).length));
    await t.context.close();
  });

  // ---- 8. Non-production host (localhost, no flag): nothing loads, console only
  await section("8. Non-production host (localhost, no flag): nothing loads, console only", async () => {
    const t = await newPage(browser);
    await t.page.goto(`${L}/`);
    await t.waitFor(() => t.count("hubspot") > 0, 9000);
    assert("localhost no flag /", "no request to googletagmanager.com, google-analytics.com or clarity.ms", { gtag: 0, ga: 0, clarity: 0 }, { gtag: t.count("gtag.js"), ga: t.count("ga"), clarity: t.count("clarity") });
    assert("localhost no flag /", "HubSpot still loads", 1, t.count("hubspot"));
    assert("localhost no flag /", "window.gtag undefined", "undefined", await t.page.evaluate(() => typeof window.gtag));
    await t.page.waitForTimeout(500);
    assert("localhost no flag /", "Meta Pixel: no request to connect.facebook.net or facebook.com, window.fbq undefined", { script: 0, hit: 0, fbq: "undefined" }, { script: t.count("fbevents.js"), hit: t.count("meta"), fbq: await t.page.evaluate(() => typeof window.fbq) });
    assert("localhost no flag /", "OpenAI pixel: no request to bzrcdn.openai.com or bzr.openai.com, window.oaiq undefined", { script: 0, hit: 0, oaiq: "undefined" }, { script: t.count("oaiq.js"), hit: t.count("oai"), oaiq: await t.page.evaluate(() => typeof window.oaiq) });
    await t.page.click("#site-header .site-nav__cta");
    await t.page.click("footer a[href^='tel:']");
    await t.waitFor(() => t.logs.length >= 2);
    assert("localhost no flag /", "console line per event", ["[omnifit-track] book_consultation_click {\"cta_location\":\"home\",\"cta_label\":\"Book Your Consultation\",\"cta_position\":\"nav\"}", "[omnifit-track] phone_click {\"cta_location\":\"home\"}"], t.logs);
    assert("localhost no flag /", "still no request to either service, or to Meta, after events", 0, t.count("ga") + t.count("clarity") + t.count("fbevents.js") + t.count("meta"));
    assert("localhost no flag /", "nor to OpenAI, and no openai.com host among the blocked requests", { requests: 0, hosts: [] }, { requests: t.count("oaiq.js") + t.count("oai"), hosts: [...t.other].filter((h) => /openai/.test(h)) });
    await t.context.close();
    const r = await newPage(browser);
    await r.page.goto(`${L}/training-rates-san-diego`);
    await scrollThrough(r.page, 800, 60);
    await r.page.waitForTimeout(300);
    await r.page.click("#rt-chooser label:has(input[value='studio'])");
    await r.page.click("#rt-chooser label:has(input[name='rt-ch-freq'][value='2'])");
    await r.waitFor(() => r.parsedLogs().some((e) => e.event === "rates_chooser_result"));
    assert("localhost no flag /training-rates-san-diego", "chooser result logged to the console with boolean couples, no requests", { logged: [{ format: "studio", frequency: "2x", couples: false, offer: "foundation" }], ga: 0 }, { logged: r.parsedLogs().filter((e) => e.event === "rates_chooser_result").map((e) => e.params), ga: r.count("ga") });
    assert("localhost no flag /training-rates-san-diego", "section views logged to the console, no requests", { logged: ["rt-foundation", "rt-program", "rt-sessions", "rt-reset"], ga: 0, clarity: 0 }, { logged: r.parsedLogs().filter((e) => e.event === "rates_section_view").map((e) => e.params.section), ga: r.count("ga"), clarity: r.count("clarity") });
    await r.context.close();
    const f = await newPage(browser);
    await f.page.goto(`${L}/fit-check`);
    await runFitCheck(f.page, [2, 0, 0, 0, 1, 0, 0, 5, 0, 0]); // dial: Full Accountability; standards accepted
    await f.waitFor(() => f.logs.length >= 2);
    assert("localhost no flag /fit-check", "Fit Check events logged to the console, no requests", { logged: [{ event: "fit_check_start", params: {} }, { event: "fit_check_complete", params: { fit_result: "pass", fit_setting: "Full Accountability" } }], ga: 0, clarity: 0, gtag: 0 }, { logged: f.parsedLogs(), ga: f.count("ga"), clarity: f.count("clarity"), gtag: f.count("gtag.js") });
    await f.context.close();
  });

  // ---- 9. The override is honoured on localhost only
  await section("9. The override is honoured on localhost only", async () => {
    const t = await newPage(browser);
    await t.page.goto(`${base(PREVIEW_HOST)}/?${FLAG}`);
    await t.waitFor(() => t.count("hubspot") > 0, 9000);
    assert("preview host + flag /", "flag ignored off localhost: nothing loads", { gtag: 0, clarity: 0, gtagType: "undefined" }, { gtag: t.count("gtag.js"), clarity: t.count("clarity"), gtagType: await t.page.evaluate(() => typeof window.gtag) });
    await t.page.waitForTimeout(500);
    assert("preview host + flag /", "flag ignored off localhost: no Meta Pixel either", { script: 0, hit: 0, fbq: "undefined" }, { script: t.count("fbevents.js"), hit: t.count("meta"), fbq: await t.page.evaluate(() => typeof window.fbq) });
    assert("preview host + flag /", "flag ignored off localhost: no OpenAI pixel either", { script: 0, hit: 0, oaiq: "undefined" }, { script: t.count("oaiq.js"), hit: t.count("oai"), oaiq: await t.page.evaluate(() => typeof window.oaiq) });
    await t.context.close();
    const u = await newPage(browser);
    await u.page.goto(`${base("127.0.0.1")}/?${FLAG}`);
    await u.waitFor(() => u.count("hubspot") > 0, 9000);
    assert("127.0.0.1 + flag /", "flag honoured on 127.0.0.1 too", { gtag: 1, clarity: 1 }, { gtag: u.count("gtag.js"), clarity: u.count("clarity") });
    await u.context.close();
  });

  // ---- 10. Founders landing page: the inline Calendly booking events
  await section("10. Founders landing page: the inline Calendly booking events", async () => {
    const SLUG = "in-home-stretching-founders";
    if (!require("fs").existsSync(require("path").join(__dirname, "..", "public", `${SLUG}.html`))) { console.log("  skipped: the founders page is retired (Jan 1 2027); no built page carries an inline Calendly embed"); return; }
    const AREA = `localhost+flag /${SLUG}`;
    const t = await newPage(browser);
    // Stand-in for the embed's own frame: a page on calendly.com that posts
    // Calendly's messages to the top window (the real widget.js stays blocked).
    // /tracktest-scheduled posts the completed booking TWICE, with a payload
    // shaped like Calendly's plus a name, an email and a price, to prove that
    // one booking is counted once and that nothing in the payload is sent on.
    const standIn = (route) => route.fulfill({ status: 200, contentType: "text/html",
      body: new URL(route.request().url()).pathname === "/tracktest-scheduled" ? SCHEDULED_FRAME
        : "<script>parent.postMessage({event:'calendly.event_type_viewed'},'*');parent.postMessage({event:'calendly.date_and_time_selected'},'*');</script>" });
    await t.page.route("https://calendly.com/**", standIn);
    const named = (n) => t.ga().filter((e) => e.event === n);
    // Meta hits by event name, each with its cd[...] parameters read back.
    const metaOf = (x, n) => x.hits.filter((h) => h.kind === "meta" && h.event === n).map((h) => {
      const params = {};
      new URL(h.url).searchParams.forEach((v, k) => { const m = k.match(/^cd\[(.+)\]$/); if (m) params[m[1]] = v; });
      return { event: h.event, id: h.id, keys: h.keys, params };
    });
    const metaNamed = (n) => metaOf(t, n);
    const CHECKOUT = { event: "InitiateCheckout", id: META, keys: ["id", "ev", "cd[content_name]"], params: { content_name: "Founders First Visit" } };
    const CONTACT = { event: "Contact", id: META, keys: ["id", "ev", "cd[content_name]"], params: { content_name: "Founders text link" } };
    const SMS = "sms:+16192590630?&body=Hi%20Nemezio%2C%20question%20about%20the%20in-home%20stretching%20First%20Visit%3A";
    await t.page.goto(`${L}/${SLUG}?${FLAG}`);
    await t.page.waitForTimeout(400);
    assert(AREA, "nothing sent on load (the embed is below the first screen)", [], t.ga());
    await t.waitFor(() => t.count("meta") > 0);
    await t.page.waitForTimeout(300);
    assert(AREA, "Meta Pixel on the landing page before any tap: one PageView, pixel ID only", [{ event: "PageView", id: META, keys: ["id", "ev"] }], t.meta());
    const PAGE_VIEWED = { event: "page_viewed", id: OPENAI, keys: ["pid", "ev", "d[type]"], data: { type: "contents" } };
    const APPOINTMENT = { event: "appointment_scheduled", id: OPENAI, keys: ["pid", "ev", "d[type]"], data: { type: "customer_action" } };
    await t.waitFor(() => t.count("oai") > 0);
    assert(AREA, "OpenAI pixel on the landing page before any tap: one page_viewed, pixel ID and type only", [PAGE_VIEWED], t.oai());
    await t.page.click("#fh-hero a.fh-btn");
    await t.waitFor(() => named("booking_cta_click").length >= 1 && metaNamed("InitiateCheckout").length >= 1);
    assert(AREA, "hero button -> Meta InitiateCheckout once, content_name \"Founders First Visit\" and nothing else", [CHECKOUT], metaNamed("InitiateCheckout"));
    assert(AREA, "hero button (scrolls to the embed) -> booking_cta_click, hero", [{ event: "booking_cta_click", params: { cta_location: SLUG, cta_label: "Book Your First Visit", cta_position: "hero" } }], named("booking_cta_click"));
    assert(AREA, "an in-page button is not a book_consultation_click", 0, named("book_consultation_click").length);
    await t.page.click(".fh-box-cta a.fh-btn");
    await t.waitFor(() => named("booking_cta_click").length >= 2 && metaNamed("InitiateCheckout").length >= 2);
    assert(AREA, "offer box button -> a second Meta InitiateCheckout, same content_name", [CHECKOUT, CHECKOUT], metaNamed("InitiateCheckout"));
    assert(AREA, "offer box button -> booking_cta_click, body", { event: "booking_cta_click", params: { cta_location: SLUG, cta_label: "Book Your First Visit", cta_position: "body" } }, named("booking_cta_click")[1]);
    await scrollThrough(t.page);
    await t.waitFor(() => named("booking_section_view").length >= 1);
    await t.page.evaluate(() => window.scrollTo(0, 0));
    await scrollThrough(t.page, 800, 60);
    await t.page.waitForTimeout(300);
    assert(AREA, "embed scrolled into view -> booking_section_view, once per page load", [{ event: "booking_section_view", params: { cta_location: SLUG } }], named("booking_section_view"));
    await t.page.evaluate(() => window.postMessage({ event: "calendly.date_and_time_selected" }, "*"));
    await t.page.waitForTimeout(300);
    assert(AREA, "the Calendly message from any other origin sends nothing", 0, named("booking_time_selected").length);
    assert(AREA, "nor does it send Meta CalendlyTimeSelected", 0, metaNamed("CalendlyTimeSelected").length);
    await t.page.evaluate(() => { const f = document.createElement("iframe"); f.src = "https://calendly.com/tracktest-stand-in"; document.body.appendChild(f); });
    await t.waitFor(() => named("booking_time_selected").length >= 1 && metaNamed("CalendlyTimeSelected").length >= 1);
    await t.page.waitForTimeout(300);
    assert(AREA, "calendly.date_and_time_selected from calendly.com -> Meta custom event CalendlyTimeSelected once, pixel ID only, no parameters", [{ event: "CalendlyTimeSelected", id: META, keys: ["id", "ev"], params: {} }], metaNamed("CalendlyTimeSelected"));
    assert(AREA, "calendly.date_and_time_selected from calendly.com -> booking_time_selected; another Calendly message sends nothing", [{ event: "booking_time_selected", params: { cta_location: SLUG } }], named("booking_time_selected"));
    await t.page.click(".fh-book-fallback a[href*='calendly.com']");
    await t.waitFor(() => named("book_consultation_click").length >= 1);
    assert(AREA, "the fallback link is a link to calendly.com: book_consultation_click, not a booking_cta_click", { consult: [SLUG], cta: 2 }, { consult: named("book_consultation_click").map((e) => e.params.cta_location), cta: named("booking_cta_click").length });
    assert(AREA, "the fallback link is not a booking button: no further InitiateCheckout", 2, metaNamed("InitiateCheckout").length);
    // The text link under each booking button (Nov 28 2026): Contact to Meta,
    // nothing to GA4 (sms: is not a tracked GA4 link).
    assert(AREA, "one text link under each booking button (hero, offer box), the owner's sms: link, the number visible", { hrefs: [SMS, SMS], texts: ["Question first? Text me at 619-259-0630", "Question first? Text me at 619-259-0630"], after: [true, true] }, await t.page.evaluate(() => { const a = [...document.querySelectorAll("#omni-fh a[href^='sms:']")]; return { hrefs: a.map((x) => x.getAttribute("href")), texts: a.map((x) => x.textContent.trim()), after: a.map((x) => { const prev = x.parentElement.previousElementSibling; return !!prev && prev.matches("a.fh-btn[href='#fh-book']"); }) }; }));
    const gaBefore = t.count("ga");
    await t.page.click("#fh-hero .fh-text a");
    await t.waitFor(() => metaNamed("Contact").length >= 1);
    assert(AREA, "hero text link -> Meta Contact once, content_name \"Founders text link\" and nothing else", [CONTACT], metaNamed("Contact"));
    await t.page.click(".fh-box-cta .fh-text a");
    await t.waitFor(() => metaNamed("Contact").length >= 2);
    await t.page.waitForTimeout(300);
    assert(AREA, "offer box text link -> a second Meta Contact; the text link sends nothing to GA4", { contact: [CONTACT, CONTACT], ga: 0 }, { contact: metaNamed("Contact"), ga: t.count("ga") - gaBefore });
    // Completed booking: booking_completed to GA4, Schedule to Meta and
    // appointment_scheduled to OpenAI, once each.
    assert(AREA, "no Schedule before a booking is completed", 0, metaNamed("Schedule").length);
    assert(AREA, "OpenAI pixel: two booking buttons, a day and time, the fallback link and two text links later, still only page_viewed (no founders click event reaches OpenAI)", [PAGE_VIEWED], t.oai());
    await t.page.evaluate((p) => window.postMessage({ event: "calendly.event_scheduled", payload: p }, "*"), SCHEDULED_PAYLOAD);
    await t.page.waitForTimeout(300);
    assert(AREA, "calendly.event_scheduled from any other origin sends nothing, to GA4 or to Meta", { ga: 0, schedule: 0 }, { ga: named("booking_completed").length, schedule: metaNamed("Schedule").length });
    assert(AREA, "nor to OpenAI", 0, t.oai().filter((x) => x.event === "appointment_scheduled").length);
    await t.page.evaluate(() => { const f = document.createElement("iframe"); f.src = "https://calendly.com/tracktest-scheduled"; document.body.appendChild(f); });
    await t.waitFor(() => named("booking_completed").length >= 1 && metaNamed("Schedule").length >= 1 && t.oai().length >= 2);
    await t.page.waitForTimeout(400);
    assert(AREA, "calendly.event_scheduled from calendly.com, posted twice -> booking_completed exactly once, cta_location only", [{ event: "booking_completed", params: { cta_location: SLUG } }], named("booking_completed"));
    assert(AREA, "the same booking -> Meta Schedule exactly once, pixel ID only, no parameters", [{ event: "Schedule", id: META, keys: ["id", "ev"] }], t.meta().filter((x) => x.event === "Schedule"));
    assert(AREA, "the same booking -> OpenAI appointment_scheduled exactly once, pixel ID and type customer_action only (no amount, no options)", [APPOINTMENT], t.oai().filter((x) => x.event === "appointment_scheduled"));
    await t.page.evaluate(() => { const f = document.createElement("iframe"); f.src = "https://calendly.com/tracktest-scheduled?again"; document.body.appendChild(f); });
    await t.page.waitForTimeout(500);
    assert(AREA, "a second embed reporting a booking in the same page load adds nothing (once per page load)", { ga: 1, schedule: 1, appointment: 1 }, { ga: named("booking_completed").length, schedule: metaNamed("Schedule").length, appointment: t.oai().filter((x) => x.event === "appointment_scheduled").length });
    assert(AREA, "everything this page load sent to Meta, by event", { CalendlyTimeSelected: 1, Contact: 2, InitiateCheckout: 2, PageView: 1, Schedule: 1 }, t.meta().map((x) => x.event).sort().reduce((o, e) => { o[e] = (o[e] || 0) + 1; return o; }, {}));
    assert(AREA, "everything this page load sent to OpenAI, in order", [PAGE_VIEWED, APPOINTMENT], t.oai());
    const sent = t.hits.filter((x) => x.kind === "ga" || x.kind === "meta" || x.kind === "oai").map((x) => decodeURIComponent(x.url)).join("\n");
    assert(AREA, "nothing from the message payload (name, email, price, Calendly URIs) is in any GA4, Meta or OpenAI request", [], SCHEDULED_SECRETS.filter((v) => sent.includes(v)));
    assert(AREA, "booking_time_selected is unchanged by the booking messages", 1, named("booking_time_selected").length);
    assert(AREA, "the _headers Content-Security-Policy stopped nothing on the landing page", [], t.csp);
    assert(AREA, "no page-level tracking script on the landing page", 0, await t.page.evaluate(() => [...document.querySelectorAll("main script")].filter((s) => /gtag\(|dataLayer|booking_|fbq|oaiq/.test(s.textContent)).length));
    assert(AREA, "the sticky booking bar is phones only: not displayed at this width", "none", await t.page.evaluate(() => getComputedStyle(document.querySelector(".fh-sticky")).display));
    await t.context.close();
    const c = await newPage(browser, { viewport: { width: 390, height: 844 } });
    const cErrors = [];
    c.page.on("pageerror", (e) => cErrors.push(String(e)));
    await c.page.goto(`${L}/${SLUG}`);
    await c.page.click("#fh-hero a.fh-btn");
    await c.waitFor(() => c.logs.length >= 1);
    assert(`localhost no flag /${SLUG} (390px)`, "console line for the hero button, no requests", { logged: ["[omnifit-track] booking_cta_click {\"cta_location\":\"" + SLUG + "\",\"cta_label\":\"Book Your First Visit\",\"cta_position\":\"hero\"}"], ga: 0, gtag: 0, clarity: 0 }, { logged: c.logs.filter((l) => l.includes("booking_cta_click")), ga: c.count("ga"), gtag: c.count("gtag.js"), clarity: c.count("clarity") });
    await c.page.route("https://calendly.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: SCHEDULED_FRAME }));
    await c.page.evaluate(() => { const f = document.createElement("iframe"); f.src = "https://calendly.com/tracktest-scheduled"; document.body.appendChild(f); });
    await c.waitFor(() => c.logs.some((l) => l.includes("booking_completed")));
    await c.page.waitForTimeout(400);
    assert(`localhost no flag /${SLUG} (390px)`, "completed booking on a non-production host: one \"[omnifit-track]\" console line, no request to GA4 or to connect.facebook.net / facebook.com, window.fbq undefined", { logged: ["[omnifit-track] booking_completed {\"cta_location\":\"" + SLUG + "\"}"], ga: 0, gtag: 0, script: 0, hit: 0, fbq: "undefined" }, { logged: c.logs.filter((l) => l.includes("booking_completed")), ga: c.count("ga"), gtag: c.count("gtag.js"), script: c.count("fbevents.js"), hit: c.count("meta"), fbq: await c.page.evaluate(() => typeof window.fbq) });
    await c.page.click(".fh-sticky a.fh-btn");
    await c.waitFor(() => c.logs.filter((l) => l.includes("booking_cta_click")).length >= 2);
    assert(`localhost no flag /${SLUG} (390px)`, "the same booking on a non-production host: no request to bzrcdn.openai.com or bzr.openai.com, window.oaiq undefined", { script: 0, hit: 0, oaiq: "undefined" }, { script: c.count("oaiq.js"), hit: c.count("oai"), oaiq: await c.page.evaluate(() => typeof window.oaiq) });
    assert(`localhost no flag /${SLUG} (390px)`, "sticky bar button (768px and under) -> booking_cta_click, sticky", "[omnifit-track] booking_cta_click {\"cta_location\":\"" + SLUG + "\",\"cta_label\":\"Book Your First Visit\",\"cta_position\":\"sticky\"}", c.logs.filter((l) => l.includes("booking_cta_click"))[1]);
    // Pixel absent (as when a blocker removes it): the same taps still work.
    await c.page.click("#fh-hero .fh-text a");
    await c.page.waitForTimeout(300);
    assert(`localhost no flag /${SLUG} (390px)`, "pixel absent: booking buttons and the text link raise no error and send nothing to Meta", { errors: [], hit: 0, fbq: "undefined" }, { errors: cErrors, hit: c.count("meta"), fbq: await c.page.evaluate(() => typeof window.fbq) });
    const box = await c.page.evaluate(() => { const r = document.querySelector("#fh-hero .fh-text a").getBoundingClientRect(); return { tall: r.height >= 44, wide: document.documentElement.scrollWidth <= window.innerWidth }; });
    assert(`localhost no flag /${SLUG} (390px)`, "the text link is a 44px tap target and adds no sideways scroll", { tall: true, wide: true }, box);
    await c.context.close();
    // Phone width, production mode: the sticky bar's button is a booking button too.
    const m = await newPage(browser, { viewport: { width: 390, height: 844 } });
    await m.page.goto(`${L}/${SLUG}?${FLAG}`);
    await m.waitFor(() => m.count("meta") > 0);
    await m.page.click(".fh-sticky a.fh-btn");
    await m.waitFor(() => metaOf(m, "InitiateCheckout").length >= 1);
    await m.page.waitForTimeout(300);
    assert(`${AREA} (390px)`, "sticky bar button -> Meta InitiateCheckout once", [CHECKOUT], metaOf(m, "InitiateCheckout"));
    // Navigation is never held: the tap's default action is still pending
    // (not prevented by the site) when the site's listeners have run.
    const held = await m.page.evaluate(() => new Promise((resolve) => {
      const a = document.querySelector("#fh-hero .fh-text a");
      // Registered on document after the site's listeners: runs last in the bubble.
      document.addEventListener("click", function h(e) { document.removeEventListener("click", h); resolve(e.__siteLeftDefault); });
      // Capture on document, before any site listener: record what the site does to it.
      document.addEventListener("click", function g(e) { document.removeEventListener("click", g, true); const pd = e.preventDefault.bind(e); let called = false; e.preventDefault = function () { called = true; pd(); }; Object.defineProperty(e, "__siteLeftDefault", { get: () => !called }); }, true);
      a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    }));
    assert(`${AREA} (390px)`, "the site's listeners never cancel the text link's own action (tracking cannot block the tap)", true, held);
    await m.context.close();
  });

  // ---- 11. OpenAI's script blocked (an ad blocker): the booking is still reported elsewhere
  await section("11. OpenAI's script blocked (an ad blocker): the booking is still reported elsewhere", async () => {
    const SLUG = "in-home-stretching-founders";
    if (!require("fs").existsSync(require("path").join(__dirname, "..", "public", `${SLUG}.html`))) { console.log("  skipped: the founders page is retired (Jan 1 2027); no built page carries an inline Calendly embed"); return; }
    const AREA = `localhost+flag /${SLUG}, oaiq.min.js blocked`;
    const t = await newPage(browser);
    const errors = [];
    t.page.on("pageerror", (e) => errors.push(String(e)));
    let blocked = 0;
    // Registered after newPage's catch-all, so it takes this host first.
    await t.page.route("https://bzrcdn.openai.com/**", (route) => { blocked++; return route.abort(); });
    await t.page.route("https://calendly.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: SCHEDULED_FRAME }));
    await t.page.goto(`${L}/${SLUG}?${FLAG}`);
    await t.waitFor(() => blocked > 0 && t.count("meta") > 0);
    await t.page.click("#fh-hero a.fh-btn");
    await t.page.evaluate(() => { const f = document.createElement("iframe"); f.src = "https://calendly.com/tracktest-scheduled"; document.body.appendChild(f); });
    await t.waitFor(() => t.ga().some((e) => e.event === "booking_completed") && t.meta().some((x) => x.event === "Schedule"));
    await t.page.waitForTimeout(400);
    assert(AREA, "the script was requested and blocked; the queue function is still there", { blocked: 1, oaiq: "function" }, { blocked, oaiq: await t.page.evaluate(() => typeof window.oaiq) });
    assert(AREA, "the booking still reaches GA4 and Meta, once each", { ga: 1, schedule: 1 }, { ga: t.ga().filter((e) => e.event === "booking_completed").length, schedule: t.meta().filter((x) => x.event === "Schedule").length });
    assert(AREA, "nothing reaches OpenAI and nothing throws", { hit: 0, errors: [] }, { hit: t.count("oai"), errors });
    await t.context.close();
  });

  // ---- 12. FST page video: started and finished, GA4 only, once each (owner, Dec 9 2026)
  await section("12. FST page video: video_start and video_complete, GA4 only, once each", async () => {
    const SLUG = "fascia-stretch-therapy-san-diego";
    const AREA = `localhost+flag /${SLUG}`;
    const TITLE = "In-home assisted stretching";
    const t = await newPage(browser);
    const errors = [];
    t.page.on("pageerror", (e) => errors.push(String(e)));
    await t.page.goto(`${L}/${SLUG}?${FLAG}`);
    await t.waitFor(() => t.count("meta") > 0 && t.count("oai") > 0);
    await t.page.waitForTimeout(300);
    const video = () => t.ga().filter((e) => /^video_/.test(e.event));
    const before = { meta: t.count("meta"), oai: t.count("oai") };
    assert(AREA, "the page has one video and it carries the fixed title", [TITLE], await t.page.evaluate(() => Array.from(document.querySelectorAll("video")).map((v) => v.getAttribute("data-video-title"))));
    assert(AREA, "nothing about the video is sent before it plays", [], video());
    // The gold button is the page's own script (it sends nothing): over the
    // cover until the video plays, then out of the way of the browser's controls.
    const ui = () => t.page.evaluate(() => { const v = document.querySelector("video.fs-video"), b = document.querySelector(".fs-video-play"); return { button: !b.hidden, controls: v.hasAttribute("controls") }; });
    const uiBefore = await ui();
    // The media events themselves, as the browser fires them on the element
    // (they do not bubble): no codec or 40-second wait is needed to prove the
    // listeners, and the test reads the same in any Chromium build.
    const fire = (...names) => t.page.evaluate((list) => { const v = document.querySelector("video.fs-video"); list.forEach((n) => v.dispatchEvent(new Event(n))); }, names);
    await fire("play", "pause", "play");
    await t.waitFor(() => video().length > 0);
    await t.page.waitForTimeout(300);
    assert(AREA, "play, pause, play -> video_start once, with the page and the title and nothing else", [{ event: "video_start", params: { cta_location: SLUG, video_title: TITLE } }], video());
    assert(AREA, "the play button shows over the cover, then gives way to the browser's controls once it plays", { before: { button: true, controls: false }, after: { button: false, controls: true } }, { before: uiBefore, after: await ui() });
    await fire("ended", "play", "ended");
    await t.waitFor(() => video().length > 1);
    await t.page.waitForTimeout(300);
    assert(AREA, "ended, replayed, ended -> video_complete once, same params", [{ event: "video_start", params: { cta_location: SLUG, video_title: TITLE } }, { event: "video_complete", params: { cta_location: SLUG, video_title: TITLE } }], video());
    // A video with no data-video-title is not the site's to report.
    await t.page.evaluate(() => { const v = document.createElement("video"); document.body.appendChild(v); v.dispatchEvent(new Event("play")); v.dispatchEvent(new Event("ended")); });
    await t.page.waitForTimeout(300);
    assert(AREA, "a video without the title attribute sends nothing", 2, video().length);
    assert(AREA, "neither event reaches Meta or OpenAI, and nothing throws", { meta: before.meta, oai: before.oai, errors: [] }, { meta: t.count("meta"), oai: t.count("oai"), errors });
    await t.context.close();
  });

  // ---- 13. Client-story video on the post-rehab page: the same two events (owner, Dec 10 2026)
  await section("13. Post-rehab page client-story video: video_start and video_complete, GA4 only, once each", async () => {
    const SLUG = "corrective-exercise-post-rehab";
    const AREA = `localhost+flag /${SLUG}`;
    const TITLE = "Return to hockey final session";
    const t = await newPage(browser);
    const errors = [];
    t.page.on("pageerror", (e) => errors.push(String(e)));
    await t.page.goto(`${L}/${SLUG}?${FLAG}`);
    await t.waitFor(() => t.count("meta") > 0 && t.count("oai") > 0);
    await t.page.waitForTimeout(300);
    const video = () => t.ga().filter((e) => /^video_/.test(e.event));
    const before = { meta: t.count("meta"), oai: t.count("oai") };
    assert(AREA, "the page has one video and it carries the fixed title", [TITLE], await t.page.evaluate(() => Array.from(document.querySelectorAll("video")).map((v) => v.getAttribute("data-video-title"))));
    assert(AREA, "nothing about the video is sent before it plays", [], video());
    const ui = () => t.page.evaluate(() => { const v = document.querySelector("video.cx-video"), b = document.querySelector(".cx-video-play"); return { button: !b.hidden, controls: v.hasAttribute("controls") }; });
    const uiBefore = await ui();
    const fire = (...names) => t.page.evaluate((list) => { const v = document.querySelector("video.cx-video"); list.forEach((n) => v.dispatchEvent(new Event(n))); }, names);
    await fire("play", "pause", "play");
    await t.waitFor(() => video().length > 0);
    await t.page.waitForTimeout(300);
    assert(AREA, "play, pause, play -> video_start once, with the page and the title and nothing else", [{ event: "video_start", params: { cta_location: SLUG, video_title: TITLE } }], video());
    assert(AREA, "the play button shows over the cover, then gives way to the browser's controls once it plays", { before: { button: true, controls: false }, after: { button: false, controls: true } }, { before: uiBefore, after: await ui() });
    await fire("ended", "play", "ended");
    await t.waitFor(() => video().length > 1);
    await t.page.waitForTimeout(300);
    assert(AREA, "ended, replayed, ended -> video_complete once, same params", [{ event: "video_start", params: { cta_location: SLUG, video_title: TITLE } }, { event: "video_complete", params: { cta_location: SLUG, video_title: TITLE } }], video());
    assert(AREA, "neither event reaches Meta or OpenAI, and nothing throws", { meta: before.meta, oai: before.oai, errors: [] }, { meta: t.count("meta"), oai: t.count("oai"), errors });
    await t.context.close();
  });

  await browser.close();
  srv.close();

  console.log("| # | Where | Check | Expected | Got | Result |");
  console.log("|---|---|---|---|---|---|");
  rows.forEach((r, i) => {
    const esc = (s) => s.replace(/\|/g, "\\|");
    console.log(`| ${i + 1} | ${r.area} | ${r.check} | \`${esc(r.expected)}\` | \`${esc(r.got)}\` | ${r.ok ? "PASS" : "**FAIL**"} |`);
  });
  console.log(`\nRESULT: ${failures === 0 ? "PASSED" : failures + " FAILED"} (${rows.length} assertions)`);
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error("tracktest aborted:", e); process.exit(1); });
