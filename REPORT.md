# Run reports

This file holds the most recent runs, newest last. Everything up to and including the Fascia + Seniors run (43 run sections, 9,160 lines, Territory-Page Propagation of Aug 2026 through Nov 27, 2026) is in `archive/REPORT-through-2026-11-26.md`, byte-identical to how it stood here. A citation of an earlier run by name or item number ("Homepage rebuild run", "item 22", "FST Launch run") points there. The full brief the earlier runs cite is `archive/CANON-full-2026-11-27.md`. The Homepage San Diego run (Nov 27, 2026, the first of that day's three runs; 59 lines) is in `archive/REPORT-through-2026-11-27.md`, byte-identical, moved there at the start of the Rancho Santa Fe no-fee run to keep this file at five runs. Nothing in `archive/` is certified, corrected or read on a run.

# CANON slim-down — CANON.md cut to facts, owner rules and workflow; the rest archived (owner brief Nov 27, 2026)

Part B of the owner's brief of Nov 27, 2026. No page copy changed: `public/` is byte-identical to the build that shipped with the Homepage San Diego run.

## Size

| | Lines | Bytes |
|---|---|---|
| CANON.md before (as it stood after Part A; 3,051 before Part A's nine added lines) | 3,060 | 206,135 |
| CANON.md now | 826 | 80,132 |
| `archive/CANON-full-2026-11-27.md` (byte-identical copy of the "before" file, `cmp` clean) | 3,060 | 206,135 |

634 of the 826 lines are byte-identical blocks of the archive (the six blocks listed under gate 6). **Read this before taking 826 at face value:** in the 192 lines that were rewritten, each fact or rule is one line, not hard-wrapped, and 99 of them are longer than 100 characters (the longest, the pricing FAQ answer, is 1,209). Wrapped at 100 columns the same file is 1,146 lines; at the old file's 78 columns, 1,276. The byte count is the honest measure of what a run now reads: 61% less.

## What moved to the archive, by section

| Section of the full brief | Lines | In the new CANON |
|---|---|---|
| CANONICAL FACTS, consultation to HSA / FSA | 64 | Kept, byte-identical (60 lines; the 4-line header rewritten) |
| CANONICAL FACTS > FASCIA STRETCH THERAPY | 282 | Kept, byte-identical, except the founders landing page's layout notes (70 lines: hero image dimensions, crops, phone layout, sticky bar styling, share image build, Meta tracking narrative), cut to 11 lines of copy rules |
| REPO STATE (certified list, not-yet-certified, ORPHAN HEADERS, DUPLICATE RULE) | 269 | Archived. Carried as single lines: the FST page facts, the badge rules, "the business is defined once in site-header.html", the homepage title and H1, "the partner section states no prices" |
| ARCHIVE | 26 | One WORKFLOW line: archive/ is never certified, corrected or brought back |
| REDIRECTS (principle, the check, the 74 rules) | 120 | One line under SITE FACTS: the list lives in `build.py` REDIRECTS |
| MEASUREMENT | 208 | IDs, the production-only rule, what Meta receives, the key event names. Parameters and manual steps are in DEPLOY.md "Measurement" |
| ASK OMNIFIT | 100 | The essentials: the knowledge file is the only source and must agree with CANON, the prompt is the owner's wording, the spend cap, the Pacific Beach not-served line verbatim |
| WORKFLOW RULES | 39 | Rewritten as WORKFLOW, with the owner's new SEARCH SAFETY rule verbatim. The CONTRACT VALUE CHECK is one line under the card's TERMS |
| CANONICAL TRUTH (brand, NAP, reviews, credentials) | 24 | BUSINESS AND ENTITY |
| PRICING — OCTOBER 2026 CARD | 160 | Kept: every table row byte-identical, every locked sentence verbatim; run history removed. Two sentences added so the checks can read them (see "Hash locks") |
| LEGACY PRICING | 33 | One paragraph: closed, existing clients only, never published, figures in the archive |
| Case-study figures, DEVICE, Retired forever | 38 | Carried, one line each |
| ACCOUNTABILITY DIAL | 45 | Names, order and locked sentences |
| THE OMNIFIT METHOD (incl. the Travel Protocol) | 64 | Names, order and locked sentences |
| ENTITY BLOCK | 104 | BUSINESS AND ENTITY: the description, founder bio, entity line and positioning line verbatim |
| LANGUAGE RULES | 41 | Kept |
| STRETCH TO WIN MARKETING RULES | 88 | Kept whole, byte-identical |
| TIER CHANGES | 46 | Kept: the rules, the published copy verbatim, the worked example's figures |
| LAUNCH DECISIONS (22 items, RETIRED LAUNCH COPY) | 206 | One line per decision that still governs copy (OTHER DECISIONS, the card, BUSINESS AND ENTITY); the retired phrases as one line under STANDING COPY RULES |
| COMPLIANCE SCREEN, TIER 1 and TIER 2 | 186 | Kept whole, byte-identical |
| CARRIED OVER, NOT RE-TIERED | 10 | One line |
| EM-DASH RULES | 7 | One line under STANDING COPY RULES |
| CERTIFICATION (a) (b) (c) rule descriptions | 238 | Archived (how the checker works; `tools/README.md` documents it). WORKFLOW keeps "exactly three categories" |
| PAGE HEADER SHAPE | 8 | Archived; rule removed |
| PAGES WITH NO FAQ | 22 | Archived; rule removed |
| KEYWORD OWNERSHIP (rules, table, changelog) | 229 | A guideline: one paragraph, the X rules in one, and the table byte-identical |
| INVARIANTS | 103 | Archived; hash locks removed |
| BEFORE CANCELLING SQUARESPACE | 40 | Archived (DEPLOY.md keeps its manual step; `build.py --check` still warns per image) |
| THE JOURNAL | 19 | One WORKFLOW line |
| KNOWN DEFERRED / RESOLVED ITEMS, PRICING-CHANGE CHECKLIST | 89 | Archived |
| NEXT RUNS | 72 | Archived. One fact carried: never add ratings through Product or ItemList markup |
| CHANGE LOG | 78 | Archived |

## Rules removed or downgraded (each with its reason)

| Rule | Was | Now | Reason |
|---|---|---|---|
| Keyword ownership: owned phrase on a non-owner title, H1, H2 or meta; X01; X02; table unreadable; owner page not built | PROBLEM, failed `build.py --check` | WARNING, never fails | Owner decision: a guideline |
| Keyword ownership "cover" (owner page must carry the in-home variant) | PROBLEM | WARNING | Same decision, named in the brief |
| Ownership fixture misbehaving | PROBLEM | WARNING (`ownership.py --selftest` alone still exits 1) | A guideline's tool cannot block a run |
| `[invariant mismatch]` and `[canon hash stale]` for the five hashes (page pricing, header pricing, credentials, archetypes, 9-point) | structure finding | removed | Owner decision: no hash locks on wording. Three plain checks replace the part that guarded prices and credentials (below) |
| Archetype card bodies byte-identical on 11 pages | hash-locked | free | Wording only: no price, policy or credential in it |
| 9-point screen items and closing line byte-identical on 11 pages | hash-locked | free | Wording only (its one price sentence is still checked) |
| Meet Nemezio bio outside the credentials sentence | hash-locked | free | Wording only |
| Assistant system prompt sha256 | stale-canon finding | removed | Named in the brief. The prompt carries no price; it is still screened for compliance, stale canon and the FST mark |
| `[LocalBusiness redefined]`, `[site-header LocalBusiness must carry @id #localbusiness-of]`, `[about not referencing homepage LocalBusiness]` | structure finding | removed | PAGE HEADER SHAPE left CANON |
| `[no ld+json block]` in a header | structure finding | removed as its own finding | Header shape. A page FAQ with no FAQPage still fails the mirror |
| "bare node, not an @graph document" and "no WebPage node" | check-could-not-run (INCOMPLETE) | removed | Header shape |
| `[declared no-FAQ page carries FAQ markup]` and the `NO_FAQ` list | structure finding | removed | PAGES WITH NO FAQ left CANON. A readable FAQ without a FAQPage still fails the mirror; FAQ-shaped markup that cannot be read still gives INCOMPLETE; a page with no FAQ on either side is no longer anything |

**Not removed.** All 19 self-tests that ran before still run (one added). The compliance rule list is unchanged. Every TIER 1 and TIER 2 rule, every Stretch to Win rule, the FAQPage mirror (count, order, text), invalid JSON, tag balance, placeholder copy, the pricing FAQ carrier list, `[no matching page]`, and in `build.py --check` links, one H1, no nested `index.html`, redirects and tracking are as they were. The FST badge keeps its sha256: it pins an image file, not wording, and lives beside its test in `certify.py`.

**Made stricter, once.** The negative test for gate 5 wrote "Clients rate us 5.0 stars." on a page and certify said nothing, before Part B as well as after: the retired phrases were "Rated 5.0", "5.0 rating" and "5.0 · 190+". `"5.0 star"` and `"5.0-star"` joined `RETIRED_LAUNCH_COPY` (48 phrases, each self-tested). No published page contains either.

## Hash locks replaced by plain checks

The hash was the only guard on three published price or credential sentences, so each is now written out in CANON.md and compared as text (tags dropped, entities decoded, whitespace collapsed):

| CANON label | Replaces | Carriers | Check |
|---|---|---|---|
| CANONICAL PRICING FAQ ANSWER | page pricing and header pricing hashes | 24 files: the page FAQ and header FAQPage of the twelve carriers | the answer must be CANON's sentence |
| CREDENTIALS SENTENCE ("He holds fourteen certifications ...") | credentials hash | 11 pages | the Meet Nemezio block must contain it |
| 9-POINT SCREEN ASSESSMENT SENTENCE ("... the $150 Performance Assessment, credited toward your first cycle.") | 9-point hash | 11 pages | the section's intro must contain it |

A label that is missing, doubled or unquoted in CANON gives RESULT: INCOMPLETE, never PASSED. Negative tests on a scratch copy, each restored afterwards: "fourteen" changed to "thirteen" on one page, the assessment price changed to $160 on one page, and a price changed in one header each failed on their own check; a renamed CANON label gave INCOMPLETE; a price changed in CANON itself failed all 24 carriers.

## Parsers changed

| Tool | What it reads from CANON | Change | Proof |
|---|---|---|---|
| `tools/certify.py` `_canon_card_numbers` (knowledge-file price check) | every figure in CANONICAL FACTS and the OCTOBER 2026 CARD | The first block now ends at STRETCH TO WIN MARKETING RULES (it ended at REPO STATE). The card block is found as before | `_selftest_assistant` passes ($640, $1,680 and $119 allowed; $475 and $1,050 refused). The set of allowed figures went from 93 to 72 and every one of the 72 was allowed before, so the check is no looser |
| `tools/certify.py` `canon_hashes` | the INVARIANTS block | Removed. `canon_sentences` reads the three labelled sentences instead | `_selftest_canon_sentences`, both ways, every run |
| `tools/ownership.py` | the OWNERSHIP TABLE | Table byte-identical, parser unchanged. Findings are warnings; exit code is 0. Fixture folder `fail/` renamed `warn/` | `--selftest`: 20 warn fixtures warn, 13 pass fixtures are quiet, a site built from the warn fixtures draws 66 WARNING lines with exit code 0, and an unreadable table is a warning with exit code 0 |
| `build.py` | CANON through `ownership.py` only | Ownership findings go to the WARNING list, never to problems | A keyword phrase put on a non-owner H2 in a scratch build: `build.py --check` printed the WARNING, RESULT: PASSED, exit 0 with `--strict` |
| `tools/choosertest.js` | the card tables and four figures by pattern | None needed: the rows and the lines it matches are byte-identical | RESULT: PASSED (30 checks, 16 combinations) |

References to sections that no longer exist were re-pointed in `tools/certify.py`, `build.py`, `tools/ownership.py`, `tools/README.md` (its Invariants, no-FAQ, keyword ownership and not-run sections were rewritten to say what the tools do now), `DEPLOY.md`, `editorial/PLAYBOOK.md` and `tools/mobileaudit.js`. `assistant/knowledge.md` refers only to CANON.md and to checks that still exist, so it is unchanged. **Left as they are, on purpose:** the comment line "(LAUNCH DECISIONS item 1)" that `build.py` writes into `public/_redirects`, and the comments inside `pages/` and `site/` that name old sections. They are part of the built site, and Part B may not change `public/`.

## Gates

| # | Gate | Result |
|---|---|---|
| 1 | `public/` byte-identical to `public/` after Part A | PASS. `diff -r` against the snapshot taken after Part A: no difference. `git diff main -- public` is empty. `functions/_lib/knowledge.js` is unchanged too |
| 2 | `build.py --check` exits clean; ownership prints warnings only | PASS. RESULT: PASSED, 0 problems; "keyword ownership (guideline): no warnings" on the real site |
| 3 | `certify.py` runs to the end with zero findings and its self-tests pass | PASS. RESULT: PASSED (compliance 0, stale canon 0, structure 0, not-run 0, amendment 0). 20 self-tests ran, each asserting both directions |
| 4 | Node tests | PASS. `tests/assistant.test.mjs`, `tools/widgettest.js` (4 hand-offs), `tools/choosertest.js` (30 checks, 16 combinations), `tools/tracktest.js` (89 assertions) |
| 5 | Negative test, run then reverted | PASS, with the fix above. On a scratch copy of the La Jolla page: "5.0 stars" gave `[retired launch copy: 5.0 star]`; "Guaranteed results: you will lose 20 lbs." gave `[outcome guarantee (T1-1)]`; the Program price changed from $640 to $660 gave `[pricing FAQ answer does not match CANON]` and the mirror finding. RESULT: FAILED (1, 1, 2). The same test on `main` before Part B caught the guarantee and the price but not "5.0 stars" |
| 6 | Every dollar figure and locked sentence of the old rate card and policies is in the new CANON | PASS. 17 of 17 dollar figures and 31 of 31 table figures. 80 of 88 quoted strings of 25 characters or more; the other 8 are retired wording or labels the old brief quoted in passing, listed below |
| 7 | New CANON.md under 900 lines | PASS at 826 lines, on the format disclosed under "Size". No fact or owner rule was dropped to get there |

The 8 quoted strings not carried, all deliberately: ", so you can compare the two yourself" (the cut tail of the founders sub); "Every client starts with a $150 Performance Assessment" (replaced Oct 18 2026); "Monthly Tune-Up: 199/250/295" (the August card); "No travel fee inside our in-home service area; a travel fee may apply outside it." (retired Oct 18 2026; its tail is on the retired phrases list); "a clinical-grade diagnostic session" (replaced); "fully refundable $30 deposit" (replaced; "fully refundable" is on the retired list); "Data-Driven Hybrid Coaching" and "The assessment is credited" (names of a card and a policy line, not rules).

## Needs the owner

Nothing. Both items that stood here (the "ACE CES" line of the brief, and the line count) were decided by the owner on Nov 27, 2026 and are recorded in the Wrap-up run below, with the seven judgment calls that follow.

## Judgment calls (each with the condition under which it is wrong)

1. **One fact per line in the rewritten sections.** The brief asks three times for "one line"; the verbatim blocks keep their original wrapping. WRONG IF the owner wants wrapped text throughout (see "Needs the owner", 2).
2. **Founders landing page layout notes cut from the FST facts** (image dimensions, crop positions, phone layout, sticky bar styling, how the share image is built). The brief says FST facts stay verbatim and also that per-page version notes leave. Every rule about the page's copy stayed: the hero copy, the alt text, "the image is AI-generated", the second "$99" beside "founders", no price or date on the share image. WRONG IF the owner counts the layout notes as FST facts; they are in the archive, lines 249 to 318.
3. **STRETCH TO WIN MARKETING RULES kept whole**, including its description of what certify enforces, although descriptions of checkers leave everywhere else. The brief says verbatim for this section. WRONG IF the owner wants the ENFORCED list out (41 lines).
4. **`[no ld+json block]` and `[no matching page]`.** The first was treated as header shape and removed; the second was kept, because a header that cannot find its page is a mirror that was never checked. WRONG IF the owner reads REPO STATE's orphan-header rule as retired too.
5. **The pricing FAQ answer is written into CANON in full** (the hash was the only guard on about twenty figures in one sentence). A lighter check, each figure against the card, would have let a studio price sit in the in-home clause. WRONG IF the owner wants that sentence free to be reworded page by page.
6. **The credentials sentence is checked, not the whole bio.** WRONG IF the owner wanted the Meet Nemezio block entirely free; then the credentials count on those eleven pages has no guard.
7. **Two phrases added to the retired list** ("5.0 star", "5.0-star"). It is the one place Part B makes certify stricter. WRONG IF the owner wants no rule added in a run that removes rules; then gate 5 fails on "5.0 stars", as it would have before this run.

# Wrap-up run — owner decisions recorded, run report archived, SEARCH SAFETY made visible (owner brief Nov 27, 2026)

Closes out the Homepage San Diego run and the CANON slim-down. **This run changed no page.** Nothing in `pages/` or `site/` was touched, no redirect changed, and `public/` is byte-identical to main, sitemap included (`git diff main -- public pages site functions` is empty). Search Console is rechecked on Dec 11; nothing a search engine reads moved.

## 1. Owner decisions on the slim-down's open items (Nov 27, 2026)

| Item | Decision |
|---|---|
| Line count | 826 stands (827 with this run's one line). One fact per line stays; no re-wrapping. |
| "ACE CES" | Stays published exactly as it is on the 20 pages. The brief's "ACE CES out of site copy" line was stale. CANON's existing rule, banning "ACE OES" and "Orthopedic Exercise", is the right one. No page change, no new rule. |
| Judgment calls 1 to 7 of the slim-down report | Accepted as made. |
| Part A, town pages | The sentence stays its own paragraph in the Meet Nemezio card. |
| Part A, the eleven links | They keep each page's gold link style. |

The "Needs the owner" list in the slim-down section above is cleared.

## 2. Run report archived

| | Lines |
|---|---|
| REPORT.md before | 9,343 |
| Moved to `archive/REPORT-through-2026-11-26.md` (everything above "# Homepage San Diego run": 43 run sections) | 9,160 |
| REPORT.md now (a short header, the Homepage San Diego run, the CANON slim-down, this run) | 282 |

Proof: `cmp` of the archive against lines 1 to 9,160 of REPORT.md on main reports no difference, and the archive followed by the kept sections is the old file byte for byte.

Citations re-pointed to the archive: eight in `tools/README.md` (the Oct 17 findings list, the measurement tables, the mobile audit method, the FST Launch and FST Reach negative tests, the founders hero figures, the Meta Pixel negative tests), one in `DEPLOY.md` (the measurement results table) and one in `tools/mobileaudit.js` ("item 22"). Nothing in `build.py` or `editorial/` cited an archived section.

CANON's WORKFLOW block gained one line: "REPORT.md holds the five most recent runs. At the start of a run, older sections move byte-identical to archive/REPORT-<through date>.md." REPORT.md holds three today; five is the cap.

Left as they are, and why:
- `pages/home-1.html` has a comment citing REPORT.md, "Homepage rebuild run". It is inside `pages/` and is carried into `public/`.
- CANON's Stretch to Win block cites "REPORT.md FST Launch run". CANON could gain one line and lose none. Its opening paragraph already says that such citations point into the archive.
- `tools/choosertest.js` and `tools/ownership.py` mention REPORT.md as the place a run writes to, not a section of it.

## 3. SEARCH SAFETY made visible

New: `tools/searchsafety.py`, run by `python3 build.py --check` (and by `python3 build.py`). It compares each built page with the same file on origin/main and prints a WARNING, never a failure, when the visible copy inside `<main>` shrinks by more than a quarter, the `<title>` or the H1 changes, or a KEYWORD OWNERSHIP phrase that was on one of the page's headings on main is on none of them now. Each warning names the page, the before and the after, and ends "name this change and its ranking risk in the brief (CANON SEARCH SAFETY)". Nothing it finds is added to the check's problems; with `--strict` the exit code is still 0.

On the real site today: 49 built pages compared with origin/main, 1 not compared (the founders landing page, noindex), no warnings.

**Self-test** (runs inside `build.py --check` first, and its result is printed): nine fixture pairs in `tools/fixtures/searchsafety/`.

| Fixture | Result |
|---|---|
| a page cut from 2,000 to 1,400 words | warns |
| cut from 2,000 to 1,600 | quiet |
| cut from 2,000 to 1,500 (exactly a quarter) | quiet |
| grown from 2,000 to 2,400 | quiet |
| changed H1 | warns |
| changed title | warns |
| keyword phrase taken off the headings | warns |
| keyword phrase moved from one heading to another | quiet |
| unchanged page | quiet |

The self-test counts the words in the copy fixtures against their names, checks every warning ends with the sentence above, and proves that a new page is a note, that a missing origin/main is one note, and that a warning leaves the exit code at 0.

**Replay** (the homepage built at the last commit of Oct 16, 2026, `9bbf8a4`, as "main"; the homepage built at `05fdafe`, Oct 18, 2026, as the build). It fires on the copy cut:

```
  WARNING  /: visible copy inside <main> went from 6,431 to 2,023 words (69% removed, more than a quarter); name this change and its ranking risk in the brief (CANON SEARCH SAFETY)
SEARCH SAFETY: 1 warning(s); nothing fails
```

It printed that one warning and no other. The title and the H1 were the same on both days. The keyword warning did not fire: the rebuild took "personal trainer San Diego" off the H2s, but the H1 still carried it, so the phrase never left the page's headings (see judgment call 3). The rebuild run's own table counted 6,849 and 2,008 words by source fragment; this check counts everything inside `<main>` of the built page.

**Through `build.py`, on a scratch copy of the repo, then discarded:** a page cut to 39% of its copy, a changed H1, a changed title, a keyword phrase removed from the homepage's headings and one new page gave four WARNING lines and one note, RESULT: PASSED, exit 0 with `--strict`.

## 4. Left alone

`tools/README.md`, `DEPLOY.md` and `tools/certify.py` apart from the re-pointing above (`certify.py` needed none). The two squarespace-cdn.com badge images on /about: `build.py --check` still prints its two warnings. Every redirect.

## Gates

| # | Gate | Result |
|---|---|---|
| 1 | `public/` byte-identical to main | PASS. `git diff main -- public` is empty after a full rebuild; `pages/`, `site/` and `functions/` are untouched too |
| 2 | `python3 build.py --check` | PASS. RESULT: PASSED. It prints "search safety: self-test passed (9 fixture cases: a 2,000 to 1,400 word cut, a changed title, a changed H1 and a keyword phrase off the headings each warn; 2,000 to 1,600 does not)" |
| 3 | `tools/certify.py` | PASS. RESULT: PASSED (0, 0, 0, not-run 0); its 20 self-tests ran |
| 4 | Node tests | PASS. `tests/assistant.test.mjs`; `tools/widgettest.js` (4 hand-offs); `tools/choosertest.js` (30 checks, 16 combinations); `tools/tracktest.js` (89 assertions) |
| 5 | The report archive is byte-identical to the lines it replaced | PASS (`cmp`, 9,160 lines) |
| 6 | CANON.md gained one line and lost none | PASS. `git diff --numstat`: 1 added, 0 removed. 827 lines |

## Needs the owner

1. **`tools/README.md` does not describe the new check.** The brief says to leave that file alone, and CANON says it documents every check. The check is documented in the module itself and in `build.py`'s header. A short README entry belongs in the next run that may touch the file.

## Judgment calls (each with the condition under which it is wrong)

1. **A page that was on main and is not built any more also warns.** The brief names three conditions; a deleted page is the largest copy cut there is. WRONG IF the owner wants exactly three.
2. **A page that is noindex on main is not compared** (today, the founders landing page). The rule speaks of an indexed page. WRONG IF ad landing pages should be watched too.
3. **"On the page's headings" means any heading, H1 to H6.** So a phrase that leaves the H2s but stays on the H1, which is what happened to the homepage in October, does not draw the keyword warning; the copy cut drew its own. WRONG IF the owner wants a warning whenever a phrase is on fewer heading levels than before.
4. **Exactly a quarter does not warn.** The rule says more than a quarter.
5. **The check does not fetch.** It compares with the origin/main the checkout already has and prints that commit and its date, so an old reference is visible. A run that starts by fetching main, as runs do, compares with the live site. WRONG IF the owner wants the check to go to the network itself.
6. **The replay needed history this checkout did not have** (it was a shallow copy that began on Oct 18). The local copy was deepened to Oct 1 to read the Oct 16 build. Nothing in the repository changed.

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
