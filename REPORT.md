# Run reports

This file holds the most recent runs, newest last. Everything up to and including the Fascia + Seniors run (43 run sections, 9,160 lines, Territory-Page Propagation of Aug 2026 through Nov 27, 2026) is in `archive/REPORT-through-2026-11-26.md`, byte-identical to how it stood here. A citation of an earlier run by name or item number ("Homepage rebuild run", "item 22", "FST Launch run") points there. The full brief the earlier runs cite is `archive/CANON-full-2026-11-27.md`. The Homepage San Diego run (Nov 27, 2026, the first of that day's three runs; 59 lines) is in `archive/REPORT-through-2026-11-27.md`, byte-identical, moved there at the start of the Rancho Santa Fe no-fee run to keep this file at five runs. The CANON slim-down run (Nov 27, 2026, the second of that day's three; 124 lines) follows it in the same file, byte-identical, moved there at the start of the Stretching video run (Dec 9, 2026) for the same reason. The Wrap-up run (Nov 27, 2026, the third of that day's three; 96 lines) follows them in the same file, byte-identical, moved there at the start of the Client story run (Dec 10, 2026) for the same reason. Nothing in `archive/` is certified, corrected or read on a run.

# Body composition test video run — Egor B.'s test under "The Appointment" on body-composition-testing (owner request Dec 14, 2026)

## What changed

- pages/body-composition-testing.html: a block under the four appointment cards: heading "See the Test, Start to Finish", two short paragraphs, and a 9:16 self-hosted video with a gold play button (same pattern as the Spencer clip on corrective-exercise-post-rehab). Copy beside the clip from 860px, clip under the copy below that. preload="none", never autoplay, data-video-title "Body composition test" so site.js sends video_start / video_complete to GA4 only.
- site/video/body-composition-test.mp4 (28.4 s, 720 x 1280, H.264 + AAC, 8.9 MB, under Cloudflare's 25 MiB file limit) and site/img/body-composition-test-poster.jpg.
- CANON.md: THE BODY COMPOSITION TEST VIDEO block after THE SPENCER STORY, and the MEASUREMENT line amended for its video_title.

## Checks

- build.py, build.py --check, certify.py: PASSED. tracktest.js: PASSED (136). mobileaudit.js /body-composition-testing: PASSED.
- Rendered at 1366 and 390 px: block lays out as intended, no console errors, cover and file both load.

## Judgment calls (each with the condition under which it is wrong)

1. The Business Profile cut (no weight chart) is used, not the 34-second YouTube cut. The chart's line "measured by OmniFit" may not hold for every point (the app chart includes weigh-ins not taken in session; the Dec 8 studio reading was 216.5 lb, the app shows 212). WRONG IF the owner confirms every chart point was measured in session and wants the chart on the site under TIER 2a.
2. The cover is a frame of the opening shot without the caption, so the play button does not sit on the caption box. WRONG IF the owner wants the captioned frame.
3. Consent: recorded from the owner's Oct 2026 written approval for Egor B. to be named, plus Egor modelling this video for OmniFit. WRONG IF that approval did not cover video on the website; then the clip comes down until he agrees in writing.
4. No VideoObject schema added (same reason as the FST run: headers held to exact text, search work downshifted). WRONG IF the owner wants the clip eligible for video results.

# Founders text link run — "Text me" link under each booking button, three Meta click events (owner brief Nov 28, 2026)

Two changes, `/in-home-stretching-founders` only. The owner saw the diff, a phone screenshot and the event map first and approved the merge the same day (Nov 28, 2026); merged to main from branch `ccr-98da5fd3-xhnxug`.

## What changed

| File | Change |
|---|---|
| `pages/in-home-stretching-founders.html` | One text link directly under the hero button and one under the founders rate box button: "Question first? Text me at 619-259-0630", to the owner's `sms:` link. CSS for it (`.fh-text`), scoped to `#omni-fh`, existing tokens only. On phones the link takes the button's place in the reading order and the First Visit paragraph's top margin goes from 16px to 6px, because the 44px link now sits between them. No other copy, price, term or button changed. |
| `site/icons.py` | New gold line icon `message` (a speech bubble with two lines), used by the link. |
| `site/site.js` | Three Meta events, sent only when the page slug is `in-home-stretching-founders`, each through one guarded helper `meta()`. The existing `Schedule` line is untouched. |
| `tools/tracktest.js` | Section 10 extended: 89 to 103 assertions. |
| `CANON.md` | The owner's two decisions recorded: TEXT LINK under FOUNDERS LANDING PAGE; the MEASUREMENT line now names the three founders-page events and their one fixed parameter. |
| `DEPLOY.md`, `tools/README.md` | The Meta table and the test description brought into step. |
| `public/` | Rebuilt. Two files differ: `in-home-stretching-founders.html` and `assets/site.js`. Every other built page is byte-identical. |

## How the pixel was loaded and the booking reported (inspected before any edit)

- **Loader:** `pages/headers/site-header.html`, production hostnames only, never on `/fit-check`. `fbq('set','autoConfig',false)`, `fbq('init', 3596878003826620)` with no third argument, `fbq('track','PageView')`; Meta's script downloads after the page's load event. Not changed.
- **Completed booking:** `site/site.js`, on Calendly's `calendly.event_scheduled` message from a calendly.com origin, once per page load: `booking_completed` to GA4 and `fbq('track','Schedule')` to Meta, no parameters. Not changed and not duplicated.
- **Calendly is embedded inline** on this page (`.calendly-inline-widget` in `#fh-book`), so the `CalendlyTimeSelected` part of the brief applies.

## Which event fires on which element

| Element | Meta event | GA4 (already there, unchanged) |
|---|---|---|
| Hero "Book Your First Visit" button | `InitiateCheckout` `{content_name: 'Founders First Visit'}` | `booking_cta_click` |
| Founders rate box "Book Your First Visit" button | `InitiateCheckout` `{content_name: 'Founders First Visit'}` | `booking_cta_click` |
| Phone sticky bar "Book Your First Visit" button | `InitiateCheckout` `{content_name: 'Founders First Visit'}` | `booking_cta_click` |
| A day and time picked in the Calendly embed (`calendly.date_and_time_selected`) | `CalendlyTimeSelected` (custom, no parameters) | `booking_time_selected` |
| Text link under the hero button | `Contact` `{content_name: 'Founders text link'}` | none |
| Text link under the founders rate box button | `Contact` `{content_name: 'Founders text link'}` | none |
| Booking confirmed in the embed (`calendly.event_scheduled`) | `Schedule` (unchanged) | `booking_completed` |
| "open the booking page" fallback link under the embed | none | `book_consultation_click` |

Each of the three new events fires on every tap (or every time picked), not once per page load. `Schedule` stays once per page load.

## Checks

| Check | Result |
|---|---|
| `python3 build.py` | PASSED |
| `python3 build.py --check` | PASSED |
| `python3 tools/certify.py` | PASSED (compliance 0 · stale canon 0 · structure 0 · not-run 0 · amendment 2a/2g 0) |
| `tools/tracktest.js` | PASSED, 103 assertions. New ones: each button and link sends its event with exactly its parameter; the fallback link sends no `InitiateCheckout`; a Calendly message from another origin sends no `CalendlyTimeSelected`; `Schedule` still exactly once; the page load's whole Meta tally is PageView 1, InitiateCheckout 2, CalendlyTimeSelected 1, Contact 2, Schedule 1; with the pixel absent the same taps raise no error and send nothing; the site's listeners never cancel the text link's own action; the link is 44px tall with no sideways scroll at 390px. The homepage row "six site events later, still only the PageView" still passes, which is the scope check: no other page sends a click to Meta. |
| Measured in a browser (390px and 1366px) | Link 44px tall; 13.5px, weight 500, 70% white on navy (muted ink on the white box) beside the button's 700-weight gold block; icon stroke brand gold on navy, gold ink on the light box. |

Screenshots: `report-assets/2026-11-28-founders-text-link-hero-390.png`, `...-box-390.png`, `...-hero-1366.png`.

## Needs the owner

1. **Merge: approved by the owner, Nov 28, 2026.** Done.
2. **Privacy policy, not touched, as instructed.** It says the Meta Pixel is used "to measure the results of our advertising", which still describes this. It does not list events, so nothing in it became false.
3. **In Ads Manager keep `Schedule` as the conversion event.** `InitiateCheckout`, `CalendlyTimeSelected` and `Contact` are funnel steps. After the deploy, Events Manager > Test events should show each one from the element in the table above.

## Judgment calls (each with the condition under which it is wrong)

1. **CANON was amended, because it disagreed with the brief.** MEASUREMENT read "Meta receives PageView and Schedule and nothing else: no parameters". The brief is the owner's later decision, so the line now names the three events and the one fixed parameter. WRONG IF the owner meant the old line to stand; then the three events come out.
2. **The sticky bar gets no text link.** It is a fixed 64px bar that CANON defines as the rate and the button; a third item does not fit and "under" a bar pinned to the bottom of the screen is off screen. Its button does send `InitiateCheckout`. WRONG IF the owner wants the link in the bar.
3. **The fallback link sends no `InitiateCheckout`.** The brief says booking button; that link is plain text shown for a calendar that did not load. WRONG IF the owner wants every route into the booking counted.
4. **The events live in `site/site.js`, gated by the page's slug, not in a script on the page.** CANON: every event is sent from site.js and the landing page carries no tracking code. The file is shared, so every page downloads the new lines, but they run on this page only.
5. **One comment was left stale on purpose.** The loader comment in `pages/headers/site-header.html` still says that PageView and Schedule are all that reaches Meta. That file is part of every built page; correcting the comment would change every page on the site in a run scoped to one. WRONG IF the owner prefers the comment corrected now; it is a one-sentence edit.
6. **The text link sends nothing to GA4.** The brief asks for a Meta event only, and CANON's KEY EVENTS list is unchanged. WRONG IF the owner wants a GA4 `text_click` beside `phone_click`.
7. **Link colour is the page's muted text (70% white), not gold.** Every other link on the page is gold; under a gold button a gold link competes with it, and the brief asks for lighter. The icon is gold and the text is underlined, so it still reads as a link. WRONG IF the owner wants it gold.

# ChatGPT ads pixel run — OpenAI Measurement Pixel on every page but the Fit Check, completed bookings reported (owner request Dec 3, 2026)

The owner is setting up ChatGPT ads and pasted the pixel's snippet from OpenAI Ads Manager (pixel `Y3q2it2mfwmfPiZcYq7s8x`) with the request to put it on the site. Built on branch `claude/chatgpt-ads-pixel`. The owner was asked about Automatic Advanced Matching before anything went live and chose to turn it off in Ads Manager and publish (Dec 3, 2026); merged to main on that approval.

## What changed

| File | Change |
|---|---|
| `pages/headers/site-header.html` | The OpenAI pixel beside the Meta Pixel, under the same rule: production hostnames only, never `/fit-check`. OpenAI's queue function unchanged; `oaiq('init', { pixelId })` and `oaiq('measure', 'page_viewed', { type: 'contents' })` queued at once; `oaiq.min.js` loaded after the page's load event, like gtag.js and Meta's script. One stale sentence in the Meta comment corrected (judgment call 7). |
| `site/site.js` | One guarded helper, `oai()`, and one call: `appointment_scheduled` (`type: 'customer_action'`) at the moment a booking is completed in an inline Calendly embed, beside `booking_completed` and Meta's `Schedule`, inside the same once-per-page-load guard. |
| `build.py` | The pixel ID in `TRACKING_ONCE`; new problem kind `oaiinit` (anything but `pixelId` on `oaiq('init')`); the CSP check knows OpenAI's two hosts; fixtures for all of it. |
| `tools/tracktest.js` | `oaiq.min.js` stubbed, both OpenAI hosts intercepted, 20 new assertions and a new section 11 (the script blocked). 103 to 123. |
| `pages/privacy-policy.html` | The pixel named in the two places the Meta Pixel is named: the partner list and the advertising sentence. Nothing else, and not the "Last updated" date (judgment call 5). |
| `CANON.md` | MEASUREMENT names the fourth ID and what OpenAI receives; KEY EVENTS and the privacy-policy line brought into step. |
| `DEPLOY.md`, `tools/README.md` | The measurement table, an OpenAI section, manual step 6g (Automatic Advanced Matching), the CSP sentence and the test description. |
| `public/` | Rebuilt. 49 pages differ by the header block only, `privacy-policy.html` by the header block and its two phrases, `assets/site.js` by the helper and the call. `404.html`, `sitemap.xml`, `_headers`, `_redirects`, `robots.txt` and `llms.txt` are byte-identical. |

## What reaches OpenAI

| Event | When | Data |
|---|---|---|
| `page_viewed` | every page load on the production hostnames, except `/fit-check` | `type: "contents"`, nothing else |
| `appointment_scheduled` | a booking completed in an inline Calendly embed (today `/in-home-stretching-founders` only), once per page load | `type: "customer_action"`, nothing else |

Nothing else: no click, phone, email, form, Fit Check, rates or assistant event, none of the founders page's Meta click events, nothing from Calendly's message. A booking made on calendly.com after a click-through is invisible to the site, as it is for Meta. OpenAI's script itself adds the page's origin, a timestamp, the ad click reference from the landing URL (cookie `__oppref`, 30 days) and a random browser reference (cookie `__obref`, 365 days); that is its documented behaviour, not site code.

## Automatic Advanced Matching: ON for this pixel, and outside the repo

OpenAI turns Automatic Advanced Matching on by default for a new pixel. Read on Dec 3, 2026 from the pixel's public settings file (`https://bzrcdn.openai.com/pixel-config/v1/<pixel ID>.json`, the file OpenAI's script fetches on every page): `{"automatic_advanced_matching_enabled":true}`. While it is on, OpenAI's script detects what visitors type into forms on the site (email, phone, name) and sends it hashed with the pixel's events. The site has HubSpot forms on `/contactform` and `/personal-trainer-4s-ranch`. That is the opposite of the rule CANON holds the Meta Pixel to ("no personal data, no advanced matching"), and of the privacy policy's "we do not share it for cross-context behavioral advertising". No file in the repo can turn the switch off or detect it: the only control is Ads Manager > Tools > Conversions > Data Source > Edit pixel. This run wrote CANON and DEPLOY 6g for the switch OFF.

## Checks

| Check | Result |
|---|---|
| `python3 build.py` | PASSED |
| `python3 build.py --check` | PASSED. `tracking:` note now lists four IDs once on each of 50 pages; `csp:` note covers both pixels; fixtures OK |
| `python3 tools/certify.py` | PASSED (compliance 0 · stale canon 0 · structure 0 · not-run 0 · amendment 2a/2g 0) |
| `tools/tracktest.js` | PASSED, 123 assertions (103 before the run, all still passing) |
| Baseline before any edit | all four of the above PASSED on `main` at `8ef0869` |
| Negative: `debug: true` added to the init in built `about.html` | `build.py --check` FAILED, `oaiinit` (4 problems: the finding, and three fixtures that noticed the real output was no longer clean) |
| Negative: the `appointment_scheduled` line removed from built `assets/site.js` | `tracktest.js --only=10` FAILED on three rows: the event missing, the tally, the once-per-page-load count |
| Negative: the `/fit-check` exclusion removed from built `fit-check.html` | `tracktest.js --only=1,4` FAILED on three rows: script 1, hit 1, `window.oaiq` a function |
| After each negative | `public/` restored from a copy; `build.py --check` PASSED |
| SEARCH SAFETY | no warnings: no title, H1, heading or visible copy changed except the two privacy-policy phrases |

What was not tested: OpenAI's real script. The sandbox cannot reach `bzrcdn.openai.com` from a browser, so the test proves what the site queues and when, against a stand-in. That the real script replays a queue built this way (`window.oaiq.q`, an array of argument lists) was read from its source on Dec 3, 2026, not run. The first real proof is Ads Manager's own test view after the deploy (Needs the owner, 3).

## Needs the owner

1. **Automatic Advanced Matching: the owner chose OFF (Dec 3, 2026).** The switch is his to flip, in OpenAI Ads Manager > Tools > Conversions > Data Source > Edit pixel; it read ON when this run checked. Until it reads OFF, what CANON and the privacy policy say about this pixel is not yet true on pages with a form.
2. **Merge: approved by the owner, Dec 3, 2026.** Done.
3. **After the deploy:** Ads Manager > Tools > Conversions > the data source > Test should show `page_viewed` from `https://www.omnifittraining.com/`. Then set `appointment_scheduled` as the campaign's conversion event.
4. **Which page the ad lands on.** Only a booking made in an inline Calendly embed is reported, and the founders page is the only page with one. An ad that sends people to a page whose button opens calendly.com will show page views and no bookings.

## Judgment calls (each with the condition under which it is wrong)

1. **`debug: true` left out.** The pasted snippet had it. It prints the pixel's activity to the console of every visitor's browser; OpenAI's docs describe it as a testing aid, and Ads Manager's Test view works without it. WRONG IF the owner wants it live while he tests; it is one key, and the `oaiinit` rule would be relaxed for it in the same commit.
2. **Two events were added to a request that pasted only the base code.** The base code initialises the pixel and sends nothing; OpenAI's pixel has no automatic page view. Without `page_viewed` Ads Manager would show an installed pixel receiving no events, and without `appointment_scheduled` a ChatGPT campaign has no booking to count. Both mirror what Meta receives site-wide (`PageView`, `Schedule`). WRONG IF the owner wanted the snippet alone or a different conversion (for example the click on a calendly.com link as `lead_created`).
3. **Never on `/fit-check`.** CANON says so for Clarity and the Meta Pixel; an advertising pixel that can read form fields has no place on the page that promises "no answers are saved or sent". WRONG IF the owner wants ChatGPT ads to land on the Fit Check and count its views.
4. **The script loads after the page's load event**, as Meta's does (the Oct 25 mobile speed rule), not at the top of `<head>` as OpenAI's snippet does. `init` and `page_viewed` are queued at once, so nothing is lost on a page that finishes loading. A visitor who leaves before that sends no page view and the ad click reference is not stored. WRONG IF ad traffic bounces that early in numbers that matter; then the one `loadScript` line moves out of `afterLoad`.
5. **The privacy policy was edited, minimally.** CANON lists the tools the policy names, and the policy named the Meta Pixel as its one advertising tool. Two phrases now name both. The "Last updated" date and the cross-context sentence are as the owner left them on Nov 25. WRONG IF the owner wants the policy untouched, as on Nov 28; the two phrases revert and CANON's line with them.
6. **CANON was amended** to record the fourth ID under the same no-personal-data rule the owner set for Meta. The owner confirmed it for this pixel (Needs the owner, 1), so this is his decision now, not a judgment call.
7. **The stale Meta comment in the loader was corrected.** The Nov 28 run left "PageView and Schedule, nothing else" in place because fixing it would have changed every page in a one-page run. This run changes every page anyway. WRONG IF nothing about Meta should move in this run; it is a comment.
8. **No GA4 event and no Meta event changed.**

Sources: OpenAI, Measurement Pixel (developers.openai.com/ads/measurement-pixel), Supported Events (developers.openai.com/ads/supported-events), Conversion Tracking (developers.openai.com/ads/conversion-tracking).

# Rancho Santa Fe no-fee run — Rancho Santa Fe joins the in-home no-fee area on every surface (owner, Dec 8, 2026)

The owner sent a screenshot of Ask OmniFit telling a Rancho Santa Fe visitor "it is not one of the neighborhoods with no travel fee. A travel fee applies there", with the instruction: "Fix this. There is no travel fees to rancho Santa fe". The assistant was not inventing anything: `assistant/knowledge.md` named Rancho Santa Fe among the towns where a travel fee applies, because CANON did, and so did the Rancho Santa Fe page. The fact changed, so it changed everywhere it is published. Built on branch `ccr-c42f4bea-wsgtqz`. The owner was asked before anything went live and approved the merge (Dec 8, 2026); merged to main on that approval.

## What changed

| File | Change |
|---|---|
| `assistant/knowledge.md` (and the generated `functions/_lib/knowledge.js`) | In-home section: Rancho Santa Fe added to the no-fee line and removed from the "a travel fee applies" line. FST™ section: Rancho Santa Fe added to the no-fee sentence. |
| `pages/personal-trainer-rancho-santa-fe.html` and its header | First FAQ answer ends "No travel fee in Rancho Santa Fe; it's inside our in-home service area." (was "A travel fee applies in Rancho Santa Fe, confirmed before you book."). FAQPage mirrors it. |
| `pages/in-home-personal-trainer-san-diego.html` | The Rancho Santa Fe card in the service-area grid carries the "No travel fee" tag. |
| Training sentence, six pages and three headers | `home-4`, `FAQs` (two answers) and its header, `private-personal-trainer-san-diego` (list item and FAQ) and its header, `couples-personal-training-san-diego`, `fit-check` (the script's `TRAVEL_FEE`), `body-composition-testing` and its header: "No travel fee in Carmel Valley, Santaluz, Fairbanks Ranch, **Rancho Santa Fe,** Rancho Bernardo, 4S Ranch or Poway; elsewhere in our in-home service area a travel fee applies, confirmed before you book." |
| `pages/personal-trainer-4s-ranch.html` and its header | The service-area FAQ's no-fee list gains Rancho Santa Fe. |
| FST™ sentence, three pages and one header | `fascia-stretch-therapy-san-diego` (rates note and the "Where do sessions take place" answer) and its header, `training-rates-san-diego` (FST section), `in-home-stretching-founders`: "No travel fee in Carmel Valley, Santaluz, Fairbanks Ranch, **Rancho Santa Fe,** Rancho Bernardo, 4S Ranch, Poway or Harmony Grove. Elsewhere …" |
| `pages/headers/fascia-stretch-therapy-san-diego-header.html` | Service `areaServed`: Rancho Santa Fe moves up beside Fairbanks Ranch (eight no-fee towns, then five travel-fee towns). Same thirteen places. |
| `CANON.md` | IN-HOME NO-FEE AREA, the FST service area and FST TRAVEL FEE sentence, and the TERMS travel-fee line: Rancho Santa Fe in the no-fee list, out of the travel-fee towns, dated Dec 8 2026 with the owner's words. |
| `tools/certify.py`, `tools/README.md` | `ASSISTANT_REQUIRED` and `FST_TRAVEL` hold the new lists; two retired phrases; new rule `rsf_travel_fee` with fixtures, run on every swept page and every assistant surface. |
| `public/` | Rebuilt. Twelve pages differ, each only by the sentences above; the sitemap's lastmod for those pages moves to the commit date. |
| `REPORT.md`, `archive/REPORT-through-2026-11-27.md` | The Homepage San Diego run moved to the archive, byte-identical, to keep five runs here. |

No title, meta description, H1, heading, FAQ question, price or link changed on any page. The system prompt (`functions/_lib/system-prompt.js`) is untouched.

## Checks

| Check | Result |
|---|---|
| Baseline before any edit (`main` at `ee67ee3`) | `build.py`, `build.py --check` and `certify.py` all PASSED |
| `python3 build.py`, `python3 build.py --check` | PASSED. `--check` output identical to the baseline, line for line. Keyword ownership and search safety: no warnings. |
| `python3 tools/certify.py` | RESULT: PASSED (compliance 0 · stale canon 0 · structure 0 · not-run 0 · amendment 2a/2g 0). 50 retired phrases (48 before). |
| `python3 tools/mkheaders.py --check` | PASSED (9 headers reproduce byte-for-byte) |
| `node --test tests/assistant.test.mjs` | 53 of 53 pass |
| `tools/widgettest.js`, `tools/tracktest.js`, `tools/choosertest.js` | PASSED (4 hand-offs; 123 assertions; 30 checks, 16 combinations) |
| `tools/mobileaudit.js --open-details`, `tools/bandcontrast.js public` | PASSED, no overflow or clipping; 0 low-contrast text nodes |
| Negative: "Rancho Santa Fe" put back into the knowledge file's travel-fee line | `certify.py` FAILED, stale canon 1: `[travel fee stated for Rancho Santa Fe (CANON: no travel fee there)]` |
| Negative: the old sentence put back on the Rancho Santa Fe page | FAILED, stale canon 2 (the retired phrase and `rsf_travel_fee`) and structure 1 (the header no longer mirrors the page) |
| Negative: Rancho Santa Fe taken out of the list on `home-4` | FAILED, stale canon 1: `[retired launch copy: Fairbanks Ranch, Rancho Bernardo, 4S Ranch]` |
| After each negative | file restored from a copy; `certify.py` PASSED |
| In a browser, built site | In-home page at 1280 and 412px: the Rancho Santa Fe card shows the tag at the same height as the other tagged cards. Rancho Santa Fe page: the FAQ answer and its FAQPage entry both read the no-fee sentence. |

What was not tested: the live assistant's reply. The model call needs the production key, which the sandbox does not have. What was checked is what the model is given: the built knowledge file names Rancho Santa Fe in the no-fee line twice and nowhere in a travel-fee line. The first real proof is asking the assistant "Rancho Santa Fe" after the deploy.

## Needs the owner

1. **Merge: approved by the owner, Dec 8, 2026.** Done. After the deploy, ask the assistant "Rancho Santa Fe" once to see the new answer.
2. **Fascia Stretch Therapy™ in Rancho Santa Fe: no travel fee either?** The message said there are no travel fees to Rancho Santa Fe, without naming a service, so the FST™ surfaces say it too (judgment call 1). If stretching visits there do carry a fee, say so and the FST™ sentence reverts.
3. **The Calendly page for the First Visit**, if its description lists the no-fee towns: that text lives in Calendly, outside the repo, and was not changed.
4. **Still open from Nov 22:** Harmony Grove is no-fee on the FST™ surfaces only. This run did not add it to the training surfaces.

## Judgment calls (each with the condition under which it is wrong)

1. **The fix covers training and FST™.** "There is no travel fees to rancho Santa fe" is unqualified, and CANON defines the FST™ no-fee area as exactly the in-home no-fee area. Leaving FST™ alone would have the assistant say "no fee" for training and "a fee applies" for stretching at the same address. WRONG IF the owner meant in-home training only.
2. **The whole site, not the knowledge file alone.** The assistant's header says its answers come from OmniFit's published pricing and policies, and CANON requires the knowledge file to agree with it. Changing only the knowledge file would leave the Rancho Santa Fe page telling visitors a fee applies and `certify.py` blind to the disagreement. WRONG IF the owner wanted the chat answer changed first and the pages reviewed separately.
3. **Rancho Santa Fe sits after Fairbanks Ranch in the list.** The two share a zip code and the in-home page already shows them side by side. WRONG IF the owner wants a different order; it is one phrase, but it is a retired-phrase rule too, so both move together.
4. **CANON's VERBATIM block was edited.** The no-fee lists are inside the block marked verbatim from the full brief. The owner's decision changes the fact, so the lines changed and carry the date, as the Harmony Grove amendment did.
5. **The retired phrase is three towns, "Fairbanks Ranch, Rancho Bernardo, 4S Ranch".** It is the run of words shared by every form of the old list, and it appears nowhere else on the site. WRONG IF a future page lists those three towns in that order for another reason; the rule would then need the longer sentence.
6. **One archive file holds one run.** The cap is five; the oldest of six went to `archive/REPORT-through-2026-11-27.md`. Two other runs share that date and stay here. WRONG IF the file name should mean every run through that date.

# Stretching video run — the owner's 40-second clip in the FST page's hero, self-hosted (owner, Dec 9, 2026)

The owner asked in chat to put the new assisted-stretching ad video on the site and sent the file ("OmniFit assisted stretching - calm cut - no music.mp4"). Offered a YouTube embed or the file itself, he sent the file. His one instruction about it: "Do not remove the texts on the video". He confirmed two things in the same chat: the client on camera agreed in writing to appear on the website, and "I dont say anything about the stretch". Built on main from a chat session that has write access to the repo; there was no Claude Code run and no branch.

## What changed

| File | Change |
|---|---|
| `site/video/in-home-assisted-stretching.mp4` (new; built to `public/assets/video/`) | The owner's clip, scaled and compressed. See "The file". |
| `site/img/in-home-assisted-stretching-poster.jpg` (new) | The cover image: the frame at 2.5 seconds of the same video, 720 x 1280, 59 KB. |
| `pages/fascia-stretch-therapy-san-diego.html` | Hero: the existing copy is wrapped in `.fs-hero-copy` (not one word changed) and followed by `.fs-hero-video`: one `<video>` (`controls playsinline preload="none"`, the cover as `poster`), a gold play button, and one caption line, "40 seconds: what an in-home visit looks like." From 960px the hero is two columns, copy left and video right; below that it is as it was, with the video under the booking buttons. A 14-line inline script shows the play button and hides it on play; with no script the browser's own controls show. It sends no event (the two play events added later the same day are sent by `site.js`: see the addendum). |
| `build.py` | `site/video/` is copied to `public/assets/video/`; `_headers` caches `/assets/video/*` like images; `--check` fails any built file over 25 MiB (Cloudflare Pages' per-file limit) and a video that differs from its source. |
| `tools/certify.py` | `<video>` leaves the blanket FST embed ban and gets its own rule, `fst_video`: allowed once, on the FST page, playing this one file, never autoplay. `fst_video_file` reads the MP4's length and fails it over 60 seconds. `<iframe>`, YouTube, Vimeo and stretchtowin.com still fail on every FST surface. `_selftest_fst_video` tests both ways. |
| `CANON.md` | THE VIDEO (the file, where it is shown, the owner's "do not remove the texts" rule, his two warranties). Rule 4, ENFORCED (a) and NOT MACHINE-CHECKED each carry a dated amendment line; their original text is untouched. |
| `tools/README.md`, `DEPLOY.md` | The two new checks; `site/video/` in the build tree. |
| `REPORT.md`, `archive/REPORT-through-2026-11-27.md` | The CANON slim-down run moved to the archive, byte-identical, to keep five runs here. |

No other page, no header, no JSON-LD, nothing in `assistant/` and no nav changed. `public/` differs from the previous build by the FST page, `_headers`, the sitemap's date for that page, and the two new files.

## The file

| | Size | Picture | Video | Audio | Length |
|---|---|---|---|---|---|
| As sent | 52,550,288 bytes (50.1 MiB) | 1080 x 1920 | H.264, 10.3 Mbps | AAC stereo | 40.5 s |
| As shipped | 6,420,059 bytes (6.1 MiB) | 720 x 1280 | H.264 High, CRF 26, `+faststart` | the original stream, copied, not re-encoded | 40.5 s |

The file as sent is twice Cloudflare Pages' 25 MiB limit, so it could not ship as it was. Nothing was cropped, trimmed, overlaid or re-edited: the frame was scaled as a whole, 9:16 to 9:16, and the page fits it with `object-fit: contain` inside a 9:16 frame. A frame with on-screen text ("I bring the table to you.") was compared side by side with the original at the shipped size and reads the same.

## Checks

| Check | Result |
|---|---|
| `python3 build.py`, `python3 build.py --check` | PASSED |
| `python3 tools/certify.py` | PASSED (compliance 0, stale canon 0, structure 0, not-run 0). Prints "FST video: the owner's one self-hosted clip on the FST page, 40.5 seconds of the 60 rule 4 allows, read from the file". |
| New rule, negative-tested on the real files | A YouTube `<iframe>` added to the page: FAILED. The `src` changed to another file: FAILED. `autoplay` added: FAILED. The file swapped for a 61-second one: FAILED. All four restored: PASSED. |
| `tools/tracktest.js` | PASSED, 123 assertions. The new script sends nothing. |
| `tools/mobileaudit.js /fascia-stretch-therapy-san-diego` | 390 and 412: no overflow, nothing clipped. The "narrow" items listed are the fascia chart's bars, as before. |
| Rendered in Chromium at 1366, 1024, 820 and 390 wide | One `h1`. No request for the MP4 before play at any width. Pressing the gold button starts playback (the clock advanced), hides the button and shows the controls. |

**What was not tested:** playback from the live site, and Safari on an iPhone at all. Safari will not play an MP4 unless the server answers its byte-range requests, and Cloudflare documents a case where proxied MP4s fail in Safari when its cache serves them with weak ETags. That page does not say whether Pages assets are affected. The first real proof is the owner pressing play on his iPhone after the deploy.

## Needs the owner

1. **Press play on an iPhone after the deploy.** If it stays black or will not start, the fix is on Cloudflare's side, not in the repo: two cache rules for `*.mp4` in the dashboard, as described on Cloudflare's "Issues with MP4 videos on iOS and Safari" page.
2. **The client's written OK is the owner's to keep.** It is not in the repo and nothing here can check it.
3. **The video is on the FST page only.** The homepage FST block, the rates page and the retired founders page do not carry it, and certify.py fails it anywhere else. Say so and both change.
4. **Plays are not measured.** `site.js` sends every event and none was added. A GA4 play event is a small follow-up if wanted. (DONE the same day: the owner said yes. See the addendum.)

## Judgment calls (each with the condition under which it is wrong)

1. **certify.py's video ban was narrowed.** CANON says no run relaxes a Stretch to Win rule. The five rules stand as written: rule 4 always allowed a video of Nemezio stretching a client up to a minute, and the ban was a guard so that none was added "without the rule being revisited". The owner asked for the video, which is the revisit; the guard now allows exactly this file and measures its length. WRONG IF the owner wants no video on an FST surface after all; then the tag, the file and the allowance come out together.
2. **From 960px the hero copy is left-aligned.** It was centred. Two columns with centred copy beside a tall video left the copy floating. Below 960px nothing moved. WRONG IF the owner wants the centred hero back on desktop; then the video sits under the booking buttons at every width.
3. **720 x 1280, not 1080 x 1920.** The player is 300px wide, so 720 is already more than twice what the page shows, and 6 MiB starts quickly on a phone signal. WRONG IF it looks soft full-screen on a large phone; a 1080 version at CRF 25 is 16 MiB and still under the limit.
4. **The cover is the frame at 2.5 seconds:** his face, the table and the video's own title. WRONG IF the owner would rather open on the client on the table (the frame at 1.5 seconds).
5. **The caption line is new copy:** "40 seconds: what an in-home visit looks like." It says how short the video is and names no outcome. WRONG IF the owner wants no line under the video; it is one `<p>`.
6. **No VideoObject schema.** The FST header's Service and FAQPage nodes are held to exact text and search work is downshifted. WRONG IF the owner wants the video eligible for video results; it is a header addition and a certify change.
7. **The archived run was appended to an existing archive file.** `archive/REPORT-through-2026-11-27.md` held one run of Nov 27; the CANON slim-down run is of the same day, so it follows it there. Nothing already in the file changed. WRONG IF one archive file should hold one run; then it moves to a file of its own.

## Addendum, same day: play tracking (owner: "Yes")

Asked whether he wanted a play event in GA4 so he can see how many visitors watch the video, the owner said yes. Pushed to main as a second change, two hours after the first.

| File | Change |
|---|---|
| `site/site.js` | Two events, GA4 only: `video_start` the first time a `<video data-video-title>` plays, `video_complete` the first time it plays to the end, once each per page load, with `cta_location` and `video_title`. The listeners are on the document in the capture phase (media events do not bubble), so no page carries a tracking script. Nothing is sent to Meta or OpenAI. |
| `pages/fascia-stretch-therapy-san-diego.html` | The video carries `data-video-title="In-home assisted stretching"`. Nothing else on the page changed. |
| `tools/tracktest.js` | Section 12, seven assertions: no video event before play; play, pause, play sends `video_start` once with those two params and no other; ended, replay, ended sends `video_complete` once; a video without the attribute sends nothing; Meta's and OpenAI's hit counts do not move; the gold button gives way to the browser's controls once the video plays. |
| `CANON.md`, `DEPLOY.md` | The two events, named as sent to GA4 and as not key events; where they show in GA4. |

Checks: `build.py`, `build.py --check` and `certify.py` PASSED; `tracktest.js` PASSED, 130 assertions (123 + 7). The real file was also played in Chromium from the built site: `video_start` once across a pause and resume, `video_complete` once at 40.5 seconds.

Judgment calls:

1. **GA4's own event names**, `video_start` and `video_complete`, so its "Video title" dimension works with no setup. WRONG IF the owner wants names in the site's own style (`fst_video_play`); then the title needs a custom dimension registered by hand.
2. **Start and finish only, no halfway mark.** The question was how many visitors watch it. WRONG IF he wants to see where viewers drop off; `video_progress` at 25, 50 and 75 percent is the addition.
3. **Not key events and not sent to Meta.** A play is interest, not a booking, and CANON limits what Meta receives. WRONG IF the Meta ad should optimise for video views on the site; that is an owner change to CANON MEASUREMENT.

# Client story run — Spencer A.'s return to hockey in the post-rehab page's collaboration section, with a 22-second clip (owner, Dec 10, 2026)

The owner asked in chat to place Spencer's graduation story and video on the site, after it had gone out on Instagram, LinkedIn and YouTube the same evening. Asked where, with the note that picking a spot amends CANON's "No new client figures or stories", he chose the post-rehab page over the case studies page and the partners page. He confirmed three more things in the same chat:

1. The client is named "Spencer A.".
2. Dr. Andrew Pierce and Tidewater Chiropractic are named.
3. Spencer's written OK for the website: "Yes, in writing".

**Not merged.** This run ends on the branch `spencer-story`, not on main. The owner was told that nothing goes live until he says publish (judgment call 1).

## What changed

| File | Change |
|---|---|
| `pages/corrective-exercise-post-rehab.html` | One `.cx-story` block inside "Working With Your Healthcare Team" (`#cx-collab`), between the coordination copy and the medical disclaimer: a label ("What This Looks Like"), an H3 ("Spencer A., Back on the Ice"), three paragraphs, a three-item list of the phases, a one-line consent note, and one `<video>` (`controls playsinline preload="none"`, the cover as `poster`) with a gold play button and a caption. 182 words of copy. Its CSS closes the page's style block; a short script for the play button closes the file. No existing word, heading, title, meta description or FAQ answer changed. |
| `site/video/return-to-hockey-final-session.mp4` (new; built to `public/assets/video/`) | The owner's clip, scaled, compressed and silent. See "The file". |
| `site/img/return-to-hockey-final-session-poster.jpg` (new) | The cover image: the frame at 1.0 second of the same video, 540 x 960, 119 KB. |
| `CANON.md` | LANGUAGE RULES: a dated amendment line under "No new client figures or stories", then THE SPENCER STORY (where it is, what it says, the owner's two naming decisions, his consent warranty, the rules for the block, the clip). Consent list: Spencer A., with a dated note. The original lines are untouched. |
| `tools/certify.py` | `CONSENT_LIST` gains "Spencer A.". No rule added, none relaxed. |
| `DEPLOY.md` | `site/video/` holds two files. |
| `REPORT.md`, `archive/REPORT-through-2026-11-27.md` | The Wrap-up run moved to the archive, byte-identical, to keep five runs here. |

No header, no JSON-LD, nothing in `assistant/`, no nav and no other page changed. `public/` differs from the previous build by this page and the two new files.

## What the story says, and what it does not

It says who Spencer is (a men's-league ice hockey player), that a low back injury took him off the ice, that Dr. Pierce handled his care and brought in OmniFit for the stabilizing and strengthening stage, how the two worked (Dr. Pierce set the limits, saw the full program before the first session, and was asked before each progression), the three phases, and three dates: training from August 2026, cleared to play by Dr. Pierce in October, program finished December 10.

It carries no figure of any kind, so TIER 2 items 2a and 2g have nothing to check. It is third person and past tense throughout. Care and clearance are always Dr. Pierce's: the copy never says OmniFit treated, diagnosed or managed the injury (TIER 1 item 3), and it uses no pain-reduction language. The facts come from the owner's own records of the engagement: Dr. Pierce's first note about Spencer and his October update, and the three training plans.

## The file

| | Size | Picture | Video | Audio | Length |
|---|---|---|---|---|---|
| As sent | 146,418,660 bytes (139.6 MiB) | 2160 x 3840 | HEVC 10-bit, 52.6 Mbps | AAC stereo | 22.2 s |
| As shipped | 4,586,161 bytes (4.4 MiB) | 720 x 1280 | H.264 High, CRF 25 capped at 1.6 Mbps, `+faststart` | none | 22.2 s |

The file as sent is more than five times Cloudflare Pages' 25 MiB limit. Nothing was cropped, trimmed, overlaid or re-edited: the frame was scaled as a whole, 9:16 to 9:16, and the page fits it with `object-fit: contain` inside a 9:16 frame. This is the clean cut. The Instagram version made the same evening carries hook text with an emoji and is meant to run under licensed music; neither belongs on the site.

## Checks

| Check | Result |
|---|---|
| `python3 build.py`, `python3 build.py --check` | PASSED. Keyword ownership: no warnings. SEARCH SAFETY: no warnings. The two warnings printed are the Squarespace images on /about, as before. |
| `python3 tools/certify.py` | PASSED (compliance 0, stale canon 0, structure 0, not-run 0, amendment 2a/2g 0). It passed before the consent-list change as well: the story has no figure for 2a to hold. |
| `node --test tests/assistant.test.mjs` | 53 of 53 pass. |
| `tools/tracktest.js` | PASSED, 130 assertions. The new video has no `data-video-title`, so `site.js` sends nothing for it. |
| `tools/mobileaudit.js /corrective-exercise-post-rehab` | 390 and 412: no overflow, nothing narrow, nothing clipped. |
| Rendered in Chromium at 1366, 1024, 820 and 390 wide | One `h1`. No horizontal overflow. No request for the MP4 before play at any width. Pressing the gold button starts playback (the clock advanced), hides the button and shows the controls. Copy beside the clip from 860px, the clip under the copy below that. |

**What was not tested:** playback from the live site or the preview, and Safari on an iPhone at all. The Stretching video run's note on Safari and MP4 byte ranges applies to this file in the same way.

## Needs the owner

1. **Say "publish".** Until then the story is on the branch preview only, and main is untouched. (DONE the same day: the owner said "push to main". See the addendum.)
2. **The page asks for clearance "from a physician or DPT"; Spencer's came from his chiropractor.** The medical disclaimer directly under the story says "cleared by a licensed physician or Doctor of Physical Therapy (DPT)", and two FAQ answers say "a physician or DPT". One earlier line says "a licensed medical professional", and the page's own table calls a DC "a licensed healthcare provider with a clinical doctorate". Nothing was changed: these are indexed lines, and the FAQ is mirrored in the header. If the standard now includes a chiropractor, say so and the three lines and the header change together. (DONE the same day: the owner said yes. See the second addendum.)
3. **Spencer's written OK, and Dr. Pierce being named, are the owner's to keep.** Neither is in the repo and nothing here can check them.
4. **Plays are not measured.** The clip carries no `data-video-title`. Adding one reports `video_start` and `video_complete` to GA4 as for the stretching clip; CANON's MEASUREMENT line names that clip only, so it is an owner change. (DONE the same day: the owner said yes. See the addendum.)
5. **Press play on an iPhone after the deploy**, as for the stretching clip.
6. **Dr. Pierce is not on /partners.** Listing him there is a separate decision and nothing on that page changed.

## Judgment calls (each with the condition under which it is wrong)

1. **A branch, not main.** CANON WORKFLOW says a run ends with a merge to main. The owner was told in chat that this one waits for "publish", as Journal posts do. WRONG IF he meant it to go live at once; then it is one merge.
2. **Inside the collaboration section, above the disclaimer.** The section promises coordination with a client's clinician, and the story is the example; the disclaimer stays the section's last word. WRONG IF the owner wants it higher on the page, for instance after "What the Journey Looks Like From Your Side".
3. **The sound was removed.** The clip's own sound is quiet yard audio, nobody has checked what can be heard in it, and it needs none to make its point. WRONG IF the owner wants the sound; it is a re-encode from the same source.
4. **720 x 1280 at 4.4 MiB.** The player is 280px wide. WRONG IF it looks soft full-screen on a large phone; a 1080 version is still under the limit.
5. **The cover is the frame at 1.0 second:** Spencer alone on the agility ladder. WRONG IF the owner prefers the frame with both of them in it (0.4 seconds).
6. **Spencer A. went on the consent list although the story has no figure.** The list is the one place the repo records a client's consent, and certify.py uses it to keep client names out of the assistant's knowledge file. WRONG IF the list should hold only clients with published figures; then the name comes off and THE SPENCER STORY carries the warranty alone.
7. **182 words, not the "about 100" the owner was told.** The three phases are one line each and say what the work was. WRONG IF he wants it shorter; the list is the first thing to go.
8. **The phase descriptions are new copy** ("Daily corrective work and trunk holds in a neutral spine", "Hip-driven strength, carries and controlled rotation", "Lateral power, deceleration and rotational speed"). They describe the three training plans and name no outcome. WRONG IF a line misstates a phase.
9. **A new H3 on an indexed page.** "Spencer A., Back on the Ice" carries no owned keyword and `tools/ownership.py` prints no warning. WRONG IF the owner wants no client name in a heading.
10. **No guard in certify.py for the new video.** The FST video rule exists because of the Stretch to Win rules; this page has none. WRONG IF the owner wants the same lock (this file, this block, never autoplay); it is a small rule.
11. **No link to Tidewater Chiropractic's website.** The name is credit enough and the page links to no other practice. WRONG IF the owner wants the link.
12. **The archived run was appended to an existing archive file**, as in the Stretching video run: the Wrap-up run is of Nov 27, so it follows that day's other two.

## Addendum, same day: play tracking, and published (owner: "Yes, add tracking and push to main")

Shown the preview pictures and the "Needs the owner" list, the owner answered: "Yes, add tracking and push to main". Both were done as a second change, about an hour after the first, and the branch was merged to main.

| File | Change |
|---|---|
| `pages/corrective-exercise-post-rehab.html` | The video carries `data-video-title="Return to hockey final session"`, and the play-button script's comment says that `site.js` reports the start and the finish. Nothing else on the page changed. |
| `tools/tracktest.js` | Section 13, six assertions, on the post-rehab page: one video with the fixed title; no video event before play; play, pause, play sends `video_start` once with `cta_location` and `video_title` and no other parameter; ended, replay, ended sends `video_complete` once; the gold button gives way to the browser's controls; Meta's and OpenAI's hit counts do not move and nothing throws. |
| `CANON.md` | THE SPENCER STORY's sentence on tracking now names the title; the MEASUREMENT line carries a dated amendment (its original text is untouched). |
| `DEPLOY.md`, `tools/README.md` | Two videos carry the attribute; section 13. |

`site/site.js` did not change: its two listeners already report any `<video data-video-title>`.

Checks: `build.py`, `build.py --check` and `certify.py` PASSED; the assistant tests pass, 53 of 53; `tracktest.js` PASSED, 136 assertions (130 + 6); `mobileaudit.js` on the page at 390 and 412: no overflow, nothing clipped.

Judgment calls:

1. **The title is "Return to hockey final session".** It names the clip, not the client, so no client name goes to GA4. WRONG IF the owner wants to tell future stories apart by name; then it is one attribute.
2. **Section 13 repeats section 12's steps for the second video** instead of sharing a helper, so each reads on its own. WRONG IF a third video arrives; then the three become one loop.
3. **"Push to main" was read as the answer to item 1 only.** Item 2, the "physician or DPT" lines beside a chiropractor's clearance, is untouched and still the owner's to decide, as are items 3, 5 and 6.

## Second addendum, same day: clearance lines include a Doctor of Chiropractic (owner: "Yes")

After the publish, asked whether to add a chiropractor (DC) to the clearance lines on the post-rehab page, the owner said yes. Merged to main as a third change.

| File | Before | After |
|---|---|---|
| `pages/corrective-exercise-post-rehab.html`, medical disclaimer | "Clients must be cleared by a licensed physician or Doctor of Physical Therapy (DPT) before beginning post-rehab training." | "Clients must be cleared by a licensed physician, Doctor of Physical Therapy (DPT) or Doctor of Chiropractic (DC) before beginning post-rehab training." |
| The page's FAQ and the header's FAQPage, the physical-therapy question | "Clients must have clearance from a physician or DPT before starting." | "Clients must have clearance from a physician, DPT or chiropractor (DC) before starting." |
| The page's FAQ and the header's FAQPage, the post-rehab question | "You'll need clearance from a physician or DPT before starting: OmniFit trains, it does not treat." | "You'll need clearance from a physician, DPT or chiropractor (DC) before starting: OmniFit trains, it does not treat." |
| `CANON.md` | | CLEARANCE LINES, under the SCOPE STATEMENT. |

Three sentences on the page, two of them mirrored in the header. No title, H1, heading or meta description changed, and nothing was removed.

Checks: `build.py`, `build.py --check` (SEARCH SAFETY: no warnings) and `certify.py` PASSED; with the page changed and the header not yet, certify.py failed "FAQPage answers do not mirror page" at indexes 4 and 12, and passed once the header matched. `mkheaders.py --check` PASSED; the assistant tests pass, 53 of 53; `tracktest.js` PASSED, 136 assertions; `mobileaudit.js` on the page PASSED.

Judgment calls:

1. **Only the three clearance lines changed.** Four other lines on the page send a reader with undiagnosed pain, or a new or worsening symptom, to "a physician or Doctor of Physical Therapy". Those are about where to be evaluated, not who may clear a client, and the owner was asked about clearance only. WRONG IF a chiropractor belongs in those lines too.
2. **"Doctor of Chiropractic (DC)" in the disclaimer, "chiropractor (DC)" in the FAQ answers.** The disclaimer already spells its credentials out; the FAQ answers are read on their own in search results, where "DC" alone could be unclear. WRONG IF the owner wants one form in all three.
3. **Other pages were not touched.** /about, the in-home page and the over-50 page mention a physician or a physical therapist in their own "who this is not for" lines. The owner's yes was for the post-rehab page. WRONG IF the standard should read the same on every page; that is a wider run.
4. **The assistant's fact sheet needed no change.** It already says OmniFit works alongside physical therapists and chiropractors and may ask for clearance "from your clinician".
