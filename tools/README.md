# Certification tooling

Run from the repo root. These encode CANON.md. **Use them; do not rebuild the
rules from scratch.** If a rule is wrong, fix it here and update CANON.md so the
two stay in step.

```
python3 tools/certify.py     # the three-category certification
python3 tools/mkheaders.py   # regenerate the Batch 3 page headers
python3 tools/mkheaders.py --check   # writes nothing; FAILS if any of the 9 Batch 3 headers differs from what it would write
python3 tools/ownership.py   # keyword ownership on public/: WARNINGS only, a guideline (also run by build.py --check)
python3 tools/ownership.py --selftest   # its must-warn / must-pass fixtures
node --test tests/assistant.test.mjs   # Ask OmniFit functions: mocked fetch, in-memory D1 from schema.sql, no network
python3 build.py --check     # site checks incl. redirects vs tools/gsc-known-urls-*.txt and the tracking rule
NODE_PATH="$(npm root -g)" node tools/tracktest.js   # measurement test on the built site (Playwright)
NODE_PATH="$(npm root -g)" node tools/mobileaudit.js [--open-details] [--shots DIR]   # 390/412px layout audit (Playwright)
NODE_PATH="$(npm root -g)" node tools/choosertest.js [--shots DIR]   # rates chooser vs CANON card, keyboard/ARIA, 390/412 layout
NODE_PATH="$(npm root -g)" node tools/widgettest.js   # Ask OmniFit widget: every hand-off draws its button (Playwright)
```

`certify.py` reports exactly three categories — (a) compliance strikes,
(b) stale canon, (c) broken structure — then the checks that could not run,
then `PASSED` / `FAILED` / `INCOMPLETE`.
Anything else is a judgment call for a human, not a certification finding.
`INCOMPLETE` means no findings but at least one check was not applied; it is
never reported as a pass.

## The standing rule

**Every check must fail loudly rather than return empty, and any run that does
not print a `RESULT:` line is an incomplete run, not a pass.** Four incidents
in this repo share one shape — the null overwrite, the questions-only
regression, the literal-string free-framing miss, and the `KeyError` abort that
killed the run before its result line. In each, something reported success, or
reported nothing, while not actually looking. A check that cannot look must say
so: raise, or record itself under CHECKS THAT COULD NOT RUN. Silence and an
empty comparison are the two failure modes that have actually bitten, and
neither of them is green.

## Why this exists

Three separate checks have reported success while not actually looking at the
thing they claimed to check. Each is now closed by something in this directory.
The pattern is the point: **a green result means nothing until you have seen the
check fail on purpose.**

| Incident | What it reported | What was true |
|---|---|---|
| Header regression | "every header mirrors its page" | It compared **questions only**, never answers |
| Header re-mirror | 7 answers "re-mirrored" | It wrote `null` over all 7, destroying the canonical pricing block |
| Free-framing rule | how-we-measure certified clean | Page said `free 45-minute assessment`; rule only knew `consultation` |
| Session-pack rule | CANON authorised `10 @ $150` as a pack rung | $150 belonged to neither venue's ladder — a mangled merge of the studio and in-home figures |
| FAQ extractor coverage | `online-training` header mirrored its page | Page FAQ uses `<button class="faq-q">`; extractor read **0 questions**, schema had 0 FAQ entries, so the check compared `[]` to `[]` and passed |

The pack-rule incident is the odd one out: CANON itself was wrong, not the tool.
Widening `certify.py`'s $150/$175 check to match the corrected CANON immediately
surfaced 8 pre-existing hits on three *other*, already-certified, already-pasted
pages (FAQs, how-it-works-pricing, private-personal-trainer-san-diego) — a
customer-facing pricing error (a rendered `$150/session` price card) that had been
live and certifying clean the whole time. Fixing a rule can expose a violation the
old rule was never written to see; that is a finding to report, not a bug in the
new rule.

Before trusting a new rule, negative-test it in **both** directions: confirm it
flags a real violation, and confirm it passes the legitimate copy next to it.
Rules that *narrow* scope are the dangerous ones — every exemption below carries
a fixture proving a real violation in the same shape still flags.

## FAQ extraction (`faq.py`)

**Pages with no FAQ.** A page with no FAQ on either side (no question read
from the page, no FAQPage in the header) has nothing to mirror and is not a
finding. What is still caught: FAQ-shaped markup on the page (`<details>`,
`<summary>`, a `faq`/`accordion` class, an `fq` button, "Frequently Asked
Questions") that the extractor could not read while the header has no FAQPage
is reported under CHECKS THAT COULD NOT RUN, so an unknown FAQ pattern cannot
pass as "no FAQ"; and a page FAQ with no FAQPage, or the reverse, fails the
mirror. Until the CANON slim-down (Nov 27 2026, owner decision) six pages were
declared in a `NO_FAQ` list here and in CANON, and FAQ markup on a declared
page was its own finding (`[declared no-FAQ page carries FAQ markup]`); the
list, the CANON section and that finding are gone.

**Page node subtypes (`PAGE_TYPES`).** AboutPage and ContactPage count as the
page node for the `about` → #localbusiness-of check.

Decorative toggle icons (`<span class="…icon">+</span>`) inside a question
container are stripped before comparison (home-5 carries one per question).

Pages use six question-container patterns and six answer-container patterns.
A missing question pattern yields no question at all; a missing answer pattern
yields a question with no answer. Neither used to raise, which is how the `null`
overwrite happened and how `online-training` passed a mirror check against a
header with no FAQPage at all.

Question containers:

- `<summary …>…</summary>` — with or without a class attribute. The
  attribute-less form matched only the territory pages; `hsa-fsa` uses
  `<summary class="hsa-faq-q">` and read as zero questions.
- `<div class="…faq-q">…</div>` — cx / fl / st / hiit / desk-worker
- `<button class="fq" …>…<span` — how-it-works-pricing, the-omnifit-method
  (how-we-measure-your-progress also uses it for its six FAQs. Its Results-section
  "How these figures were calculated" toggle is marked `class="fq fq-method"`
  on purpose: it is a method disclosure, not an FAQ, and counting it shifted
  every FAQ index by one - the "7 vs 6 mirror drift" that mkheaders.py
  "fixed" by copying the method block into FAQPage. Fixed Oct 16, 2026.)
- `<button class="…faq-q" …>…</button>` — online-training
- `<div class="faq-question">…</div>` — omnifit-vs-competitors
- `<button class="op-faq-q" …>…<svg` — partners (now subsumed by the generic
  `…faq-q` button pattern; kept as documentation)

Answer containers:

1. `<div class="…faq-a" …>…</div>` — covers `faq-a`, `of-faq-a`, `cx-faq-a`,
   `bc-faq-a`, `fl-faq-a`, `st-faq-a`, `hiit-faq-a`, `op-faq-a`
2. `<div class="…faq-body" …>…</div></details>` — the territory pages, plus
   `hsa-faq-body`, `rt-faq-body`, `er-faq-body`, `sz-faq-body`
3. `<div class="fa"><p>…</p></div>`
4. `<div class="faq-answer">…</div></div>`
5. `<div class="op-faq-a-inner">…</div>` (subsumed by 1; kept)
6. `<div class="answer" …>…</div>` — home-5, the only container with no `faq`
   in its class name at all

Questions and answers are paired by document position, so a new question
pattern needs its answer pattern added at the same time.

`qa()` returns ordered `(question, answer)` pairs. `qa_strict()` is the same but
**asserts no answer is None** — use it anywhere the result gets written to a
file. `questions()` returns questions only.

### The zero-answer guard (Sept 2026)

`qa()` now **raises `faq.ExtractorFailure`** when a page yields questions and
*not one* extractable answer. That combination is always an unknown
answer-container class, never a page that legitimately has no answers, and
returning the pairs anyway is what let a mirror check compare `[]` to `[]` and
report success. `certify.py` catches it and records the pair under CHECKS THAT
COULD NOT RUN — an unverified mirror, never a pass. Negative-tested both ways:
an unknown container raises, `of-faq-a` next to it returns the pair.

### Patterns added Sept 2026

| Pattern | Kind | Page it was missing on | Was |
|---|---|---|---|
| `<summary class="…">` | question | hsa-fsa-personal-training | only attribute-less `<summary>` matched — 9 questions read as 0 |
| `<button class="[a-z-]*faq-q">` | question | online-training | 7 questions read as 0, mirror passed vacuously |
| `<div class="answer">` | answer | home-5 | 5 questions, 0 answers |

`of-faq-a` was **already covered** by `<div class="[a-z-]*faq-a">`, which also
covers `faq-a`, `cx-faq-a`, `bc-faq-a`, `fl-faq-a`, `st-faq-a` and `hiit-faq-a`.
It was verified rather than added: dropping that pattern breaks FAQs,
in-home-personal-trainer-san-diego, private-personal-trainer-san-diego and
online-training, so the coverage is load-bearing and proven, not assumed.

`_hits()` now deduplicates containers on their **start offset, shortest match
wins**. Two patterns can read the same element — `op-faq-q` matches both the
`<svg` pattern and the generic `</button>` one — and without dedup that one
container yields two questions and the pairing walks off by one for the rest of
the page (it did, on `partners`: 6 questions became 12 with 6 unanswered).

Every pattern is negative-tested for load-bearing: removing it must break a
named page. Two are now subsumed by the generic prefixed patterns
(`op-faq-q…<svg`, `op-faq-a-inner`) and are kept as documentation of the shape;
removing them changes nothing.

## Header mirroring

The FAQPage must mirror the page FAQ in **count, order and
text**. `certify.py` checks all three, answers included. Comparison normalises
whitespace before punctuation, because stripping `<a>` tags leaves a space
before the period — an extraction artifact, not a mirroring failure.

`certify.py` delegates extraction to `faq.py` rather than carrying its own copy,
so certification and header generation cannot disagree about what a page's FAQ
is. They previously did.

**Every `<script type="application/ld+json">` block is read, not just the
first.** A header may spread its nodes across several blocks:
`desk-worker-posture-pain-header` carries `Service` in block 1 and its
6-question `FAQPage` in block 2. `re.search` stopped at block 1, so the mirror
compared 6 page questions against 0 schema questions and reported the **header**
broken — the checker not looking, blamed on the file it failed to read. Nodes
from all blocks are now merged (flattening `@graph` where present) before any
structural check runs, and invalid JSON names which block it was in. It was the
only multi-block header in the repo; fixing it changed exactly one pair's status
and no others. Negative-tested both ways: a matching second-block FAQPage
mirrors, an altered one still flags.

## Compliance rules (a) — the two tiers

Rewritten Sept 2026 when outside counsel disengaged and the owner became the
sole compliance decision-maker. The old screen was aimed at projections and
caught measured facts in the same net; the owner judged that a mistake. See
CANON **COMPLIANCE SCREEN — TWO TIERS**.

**TIER 1 rules report a violation. TIER 2 rules report a MISSING CONDITION.**
A Tier 2 rule that flags conditioned copy is a defect in the rule, not a
finding — that inversion is the single most important thing to keep straight
when editing this file.

| # | Rule | Tier | Status |
|---|---|---|---|
| 1 | `guarantee_any` | T1-1 | **changed** — "guarantee" with a result noun in the same sentence (narrowed Sept 12; see below) |
| 2 | `lbs_near_timeframe` | T1-2 | **changed** — inches and body-fat % added; disclaimer relaxed to same-page |
| 3 | `result_near_timeframe` | T1-2 | **changed** — same-page disclaimer; conditioned surfaces exempt |
| 4 | `uncertified_claims` | T1-3 | **changed** — assess/manage a medical condition, and device-used-to |
| 5 | `prenatal_postpartum` | T1-3 | unchanged — carried over, see CANON's note |
| 6 | `free_consultation` | T1-4 | unchanged |
| 7 | `phase_angle_result` | T1-5 | **new** |
| 8 | `population_clinical_claim` | T1-6 | **new** — the surviving half of `clinical_stat` |
| 9 | `aggregate_metric_conditions` | T2-1 | **new** — replaces `clinical_stat`'s blanket ban |
| 10 | `class_iia_note` + cross-file wording | T2-4 | **new** |
| 11 | BANNED literal terms | (b) | unchanged — stale canon, not the compliance screen |
| 12 | travel-fee adjacency | (b) | unchanged — and still carries its known defect, below |
| 13 | `$150`/`$175` context | (b) | unchanged |
| 14 | tag balance · ld+json validity | (c) | unchanged |
| 15 | FAQ mirror · orphan page | (c) | unchanged. The LocalBusiness `@id` and `about` reference checks were **removed** Nov 27 2026 (CANON slim-down: header shape is no longer a certification finding) |
| 16 | price and credential sentences vs CANON | (c) | **replaces** `invariant mismatch` · `canon hash stale` since Nov 27 2026: plain text, no hashes (see "Price and credential sentences") |
| 17 | `attributed_outcome_conditions` | T2-2a | **new** (Oct 17 2026) — the Outcome Claims Amendment's conditions 3, 4, 5 and the consent list; counted since the Oct 17 follow-up (`AMENDMENT_COUNTS = True`); page-scoped /outcomes short disclosure |
| 18 | `data_backed_figures` | T2-2g | **new** (Oct 17 2026) — unattributed client figures must be on /outcomes; adherence % on sight; same reporting rule |
| 19 | `positioning_line_verbatim` | (b) | **new** (Oct 17 2026) — the POSITIONING LINE verbatim, never in title/meta/H1 |
| 20 | `travel_protocol_usage` | (b) | **new** (Oct 17 2026) — "the Travel Protocol" casing, no price |
| — | `clinical_stat` | **RETIRED** | split into 8 (hard ban, force unchanged) and 9 (conditional). Nothing is lost: the population-scope clinical case it existed for is 8. |
| — | dedicated-block disclaimer test | **RETIRED for T2-2** | written to counsel's standard; T2-2 asks only for a same-page disclaimer. Still governs nothing else — T2-1 states its own three conditions. |

### What the tiers changed, rule by rule

- **`guarantee_any` (T1-1).** Two draftings, each wrong once, and the pair is
  worth keeping as a lesson in what the rule is actually for:
  **v1** flagged "guarantee" within ~30 words of an outcome word, and missed
  the DEFERRED-01 wording, which was written not to sit near one.
  **v2** flagged the word itself, and caught that wording along with
  everything else — including a refund policy that promises no result at all.
  **v3 (Sept 12, owner decision)** asks whether a RESULT NOUN is the object of
  the guarantee or sits in the same sentence. What makes a guarantee a Tier 1
  violation is the result it promises, not that it is called a guarantee; a
  promise about money is CANON Tier 2 item 6 and is legal.
  The window is the **sentence**, not a word count: "guarantee" and its promise
  sit either side of a colon in `30-Day Guarantee: you will be stronger`, and a
  fixed window either clips the promise or reaches into the next sentence.
  Negation still reads the preceding words only, so `Reimbursement is not
  guaranteed` on hsa-fsa stays legal.
  Fixture both ways: the approved 30-Day Fit Guarantee callout and FAQ answer
  must pass; `guarantee you'll lose 20 lbs` must fire.
- **`lbs_near_timeframe` (T1-2).** Inches and body-fat percentage added.
  Condition 2 of the case-study exemption relaxed from a dedicated block to
  anywhere on the page. Attribution and the never-exempt aggregate test are
  untouched, which is why neither how-we-measure-your-progress nor
  desk-worker-posture-pain gains an exemption from the relaxation — both fail
  attribution on their own.
- **`uncertified_claims` (T1-3).** "Assesses" and "manages" are new and are
  **scoped to a medical condition**. Unscoped they would flag "every client
  starts with a movement assessment" across most of the site — a rule failing
  closed so hard it stops being read.
- **`aggregate_metric_conditions` (T2-1).** The rule that carries the point of
  the rewrite. A figure presented as an aggregate is a finding **only** when
  its surface is missing a method line, the not-independently-audited note, or
  the individual-results disclaimer, and the finding names which. Surface = the
  innermost enclosing `<section>`, falling back to the page. The fixture is the
  Results section of `how-we-measure-your-progress.html`: it passes with all
  three present and flags with any one removed.
  The machine-checkable half of "method" is sample size **and** period. "What
  was measured" is prose beside the figure and stays a human warranty, like
  substantiation in T2-2 — stated here so nobody later reads a green result as
  proof the method line is good.
- **`class_iia_note` (T2-4).** Two conditions, two findings. Per-file: the fact
  must sit beside the not-a-medical-provider note. Cross-file: one
  byte-identical wording everywhere, collected in `run()` the way an invariant
  is, because that is the shape of the check.
  The cross-file comparison is on **the sentence** the fact sits in. It was a
  12-word window first, and that window also compared the prose on either side:
  once the canonical block was appended correctly to a second page, three
  different words in the *preceding* sentence (`no additional cost.` against
  `a population average.`) read as two different wordings of an identical
  claim. A checker reporting correct copy as a violation — the Tier 2 inversion
  this file warns about, arriving in the one rule written to be exact.
  The window existed because an earlier sentence split, run while the fact sat
  mid-sentence inside a header's `ld+json`, swept up `" } }, { "@type":
  "Question"`. That is no longer the shape. Negative-tested: changing one word
  *inside* the block (`certification` → `approval` on one of three surfaces)
  still fires and names the odd file out.

### Three defects this rewrite introduced, and how they surfaced

Recorded because each is a shortcut the next editor will also reach for, and
none was caught by reading the code.

| Shortcut | What broke | Caught by |
|---|---|---|
| Strip `<script>` bodies as "not copy" | A header file **is** one `ld+json` block. Every header went blank and ten rules reported nothing on it — the null overwrite in a new costume | the widened guarantee rule going silent on `training-rates-san-diego-header` |
| Add `"` as an inch unit | Every ld+json price (`"325.00"`) read as `00 inches`: 20 invented findings across three headers | running the suite and reading the output |
| `\bmedical condition\b` | Does not match "medical condition**s**" — the device rule passed the exact sentence T1-3 names | the negative test, not the regex |

Thirty-eight negative tests were run across the changed and new rules, both
directions on each. Two failed on the first pass: the plural above (a real
bug) and one badly written fixture (it removed one of the two audit phrases and
expected a flag).

## Stale-canon rules (b)

**The signal inverted on 13 Sept 2026.** August prices were canonical; they are
now the stale-canon marker, and the October card's figures are canonical. Three
figures changed sides and had to be REMOVED from `BANNED`, not added to it:
`$90` (was the retired name-era assessment price, now the guest add-on), `$275`
(was an August month-to-month rate, now the in-home single) and `$500/mo` (was
Executive Hybrid, and Reset Gold is now $500).

Banning a bare figure is only safe when it appears in **no** October product.
The safe set was computed by differencing the two CANON blocks, not read off by
eye: sixteen figures collide, and each would have been a false positive on
correct copy.

Two matching rules exist because both were learned the hard way in one run:

- **Figures need a right boundary.** Plain substring matching fired `$50` inside
  `$500` and `$75` inside `$750`, both October Reset tiers.
- **A hyphenated range is third-party pricing.** `$50-80/session` and
  `$150-250/month` are competitor rates on the comparison page. The card's rule
  is round numbers only, so every OmniFit figure is a single number — which
  gives the same exemption the August `$150` rule carried as a `comp-value`
  class whitelist, without needing to know the class names.

`assessment_as_session_rate` replaces the August `$150`/`$175` context rule.
`$150` is now canonical — it is the Performance Assessment — so the rule checks
the **meaning** rather than the number: `$150` published as a per-session rate
is the October equivalent of the old mangled pack rung.

`BANNED_TIERS` holds `Essential`, unlisted on the card, matched
case-sensitively so "essential movement patterns" stays prose.
`fee_language` flags `exit fee`, `cancellation fee` and `non-refundable`
**scoped to the sentence**, with the Foundation policy sentence as the single
exemption and the negative test.

Retired with the August card, kept as a note rather than code: `_marker_nearby`,
`_inside_packs_table`, `CANON_MARKERS`, `CANON_CARDS`. All four carved `$175`
out as a legal pack rung; it appears in no October product and is a plain
banned literal now. A dormant exemption is how a retired figure gets
grandfathered back in through a context nobody re-reads.

### The old $150/$175 rules

- **$150 is retired everywhere.** Neither ladder uses it (studio 5/10/20 @
  $145/$140/$135; in-home @ $175/$170/$165). The only exemption is competitor
  pricing on the comparison page (`comp-value` divs) — there is no packs-table,
  marker, or card exemption for $150, by design, so it can never be
  grandfathered back in through a context meant for $175.
- **$175 is legal** inside: the canonical pricing FAQ answer, a marker phrase
  on the same line or within 2 lines above (`_marker_nearby`, covers a title
  and its price sitting on adjacent lines — e.g. a `<h3>Bronze</h3>` line
  followed by the price div), a `pc-name` card lookback matching a canonical
  card name, or inside a `<table class="...packs...">` block
  (`_inside_packs_table` — the in-home pack column).
- **DEFERRED-01 is resolved**, not exempted. There is no `DEFERRED_01`
  carve-out in `certify.py` any more — the approved replacement text does not
  pair "guarantee" with an outcome word, so it passes `guarantee_near_outcome`
  on its own merit. If the old banned wording ever reappears anywhere, it now
  flags like any other violation.

### Launch decisions 18-20 (Oct 17 2026)

- **`booking_cta_to_contactform`** extends `consultation_cta_to_contactform`
  (item 15) to every enrolment or booking label: an anchor to `/contactform`
  whose tag-stripped label starts "Start", "Get Started", "Book" or "Stay".
  "Contact" (and "Contact us to start") stays quiet.
- **`reserve_action_to_contactform`** parses every `ld+json` block and walks
  it: a `ReserveAction` whose `target` (a URL string or an `EntryPoint`)
  names `/contactform` fires. A `WebPage` `url` naming the contact page does
  not: the contact page's own address is not an entry action.
- **`ken_muscle_claim`** fires on `+6 lb(s)`, `6 pounds of muscle` and
  `6 lbs of muscle` on the flattened copy of EVERY file, frozen records
  included (the owner overrode their exemption for Ken's card, which is
  where the figure lived). A digit guard keeps `16 lbs of muscle` and
  `+6.2 lbs` quiet.
- **`RETIRED_LAUNCH_COPY`** gains `depending on location` and `varies by
  location` (item 19). The clean fixture now carries the canonical travel
  sentence, a territory sentence and the pricing answer's "depending on
  setting and membership", which must stay quiet.
- All four self-test both ways on every run. Negative test: the new
  `certify.py` against the pre-change tree reported 54 stale-canon hits (31
  travel phrases, 11 booking CTAs, 5 ReserveActions, 7 Ken figures) and
  FAILED; the changed tree reports none.

### Two exemption defects, fixed Oct 17 2026

The owner-dictated over-50 proof card "−11 lb bodyweight, 6 months" beside
"Ken · CTO · 50s" fired T1-2 although TIER 2 item 2 exempts it (attributed,
page disclaimed). Two defects, each enough on its own:

| Defect | Shape that broke it | Fix |
|---|---|---|
| `DISCLAIMER_ANYWHERE` read one sentence only | "Individual results. Outcomes depend on ... and vary between clients." stopped at the first period: page read as undisclaimed | the condition word may sit in the same sentence or the next one (one period, 160 chars each side) |
| `AGGREGATE` matched bare `everyone` | "years of putting everyone else first" in Vincent's card, 45 words away, read as population framing | `everyone(?!\s+else)`, `anyone(?!\s+else)` |

`_selftest_case_study_exempt()` runs before the compliance screen on every
run: the disclaimed attributed card must pass; the same card with no
disclaimer, "Everyone loses 11 lb in 6 months" and an unattributed "Clients
lose 11 lb in 6 months" must all fire, and "Individual results. Call us
today." must not count as a disclaimer.

## Outcome Claims Amendment (Oct 17, 2026)

CANON TIER 2 items 2a and 2g (owner-approved Oct 1 2026, applied Oct 17 2026)
and the TIER 1 item 2 carve-out. The amendment was recorded before any page
was brought to it, so the two new rules **report in full under `(a') OUTCOME
CLAIMS AMENDMENT` and did not count toward the result** while
`AMENDMENT_COUNTS = False`. The follow-up run the same day brought the copy to
zero findings and set `AMENDMENT_COUNTS = True` (owner): they count now. The
`RESULT:` line always carries their count.

**`attributed_outcome_conditions` (T2-2a).** Scans the raw file with
comments, `<style>`, non-ld+json `<script>` bodies and `style="…"` attributes
blanked to spaces (positions and line numbers survive), so CSS bar widths
(`width:94%`) never read as figures. A figure is pounds / inches / body-fat %
(`_T1_UNITS`) or a bare percentage. It is *attributed* when, within 80 words,
there is a consent-list first name or a case-sensitive name shape: `Name,
<role>` / `Name · <role>` / `Name — <role>`, `Name is a <role>`, or `Name,
<age>`. Case-sensitive on purpose: the first draft used `re.I` and read "That
is a…", "This… client" and "Illustrative example, not client data" as
people. The nearest *preceding* name within 12 words wins (the /outcomes
profile table puts three clients on one line; a figcaption puts the name
first), else the nearest name either side (a stat card puts the name under
the figure). Then, per figure:

- consent — the first name must be in `CONSENT_LIST` (anonymised profiles
  fail too: no list vouches for them);
- (3) — `in just` / `in only` / `in as little as` beside the figure;
- (4) — `DISCLOSURE_2A` verbatim on the figure's surface (`_surface`: the
  enclosing `<section>`, else the page), compared after flattening,
  entity-unescaping and `_norm`, so a link-wrapped URL still matches. On
  /outcomes only (`outcomes.html` and its header, by basename via the
  `page` argument) the disclosure is `DISCLOSURE_2A_OUTCOMES`, the first
  sentence alone, and must NOT be followed by "How clients typically
  progress" (`_has_disclosure`): the full line there, and the short line
  anywhere else, are both findings (owner, Oct 17 2026);
- (5) — in the figure's *block* sentence (innermost p/h/li/td/div…, then
  sentence-split): second person, first person singular (`I`, `my`, `me`,
  case-sensitive on `I`), a projection word (`will`, `can`, `expect…`,
  `typical…`, `up to`) or a present-tense outcome verb. The block scope
  exists because a stat card's label ("+18 lbs Lean Muscle") has no period
  and the first draft ran it into the next card's "You…".

Figures inside tag attributes (alt, aria-label, data-tip) are skipped
(`_in_tag`): `_flat()` drops attributes, so no other rule sees them either.
Deduplicated on (line, client, condition).

**`data_backed_figures` (T2-2g).** Unattributed figures only. A figure is a
*client result* when, within 20 words, a client word (`client(s)`, `client
base`, `of those`, `cohort` — not `members`, a gym word: "80% of members
quit by month 3" is a big-box statistic) sits beside a past-tense result verb
or statistic word (`lost`, `achieved`, `rose`, `median`, `average`…). Skipped:
goal framing before the figure (`want to lose 20–30 lbs`, TIER 2 item 3),
trial words (`trial`, `study`, `participants`, `DXA` — the GLP-1 page),
illustrative surfaces (TIER 2 item 5). A client result must appear on
`pages/outcomes.html` (`_published_on_outcomes`: the number with its unit
class, sign dropped, lb/lbs/pounds unified). A percentage within 20 words of
`adherence` / `attendance` / `sessions completed` is a finding on sight.

**TIER 1 item 2 carve-out.** `lbs_near_timeframe` now breaks before reporting
when `_published_with_method(figure)` is true: the figure appears on
/outcomes on a surface carrying a sample size (`_C_SAMPLE`) and the page
carries a date range (`_DATE_RANGE`; page-wide, because /outcomes states it
once in its meta line). `outcomes=` overrides the live page for self-tests;
the Oct 17 case-study self-test passes `outcomes=''` so it can never be
satisfied by a figure that happens to be on the live page.

**Negative tests, both directions, every run (`_selftest_amendment`).** A
compliant card passes; a link-wrapped disclosure passes; "in just" fires and
"over 6 months" does not; the near-verbatim "…; see aggregate outcomes
above." fires; the disclosure on another surface fires; "you", "I added", 
"will add" and "gains … every year" each fire; an unlisted name ("Marco,
business owner"; Dave R. joined the list Oct 17 2026 and now passes) and an
anonymised profile fail consent, "Ken · CTO" passes it; the /outcomes
exemption both ways (short line passes on outcomes.html and its header,
fails on another page and with no page; the full line and the
"; see aggregate outcomes above." near-miss fail on /outcomes, the full
line passes elsewhere; the short line on another surface fails); an unattributed
figure is not a 2a finding. 2g: an off-outcomes aggregate fires, the same
figure on a synthetic /outcomes passes, a persona goal passes, a trial
figure passes, an adherence % fires and an illustrative adherence % passes,
an attributed figure is not a 2g finding. Carve-out: the aggregate fires
with the figure absent, with no sample size, and with no date range, and
passes when all three are there.

**First live run (Oct 17 2026): 17 findings, all genuine, listed in
archive/REPORT-through-2026-11-26.md.** The three false-positive classes the drafts produced and what
closed them: sentence-start words read as names (case-sensitive shapes +
`_NONPERSON`); the 1200-character window reaching from /outcomes' retention
table into its profiles section (80-word window, nearest-preceding rule);
alt text read as copy while the rest of the screen ignores it (`_in_tag`).

**`positioning_line_verbatim` (b).** Keyed on two fragments no other copy
uses (`diagnostic-led coaching system`, `pain or plateau`); CANON's
DESCRIPTION says "diagnostic-led personal training practice" and is quiet.
Each fragment hit must have `POSITIONING_LINE` verbatim within 220
characters (not sentence equality: inside ld+json the "sentence" before a
slogan is an email address). Separately reports the fragment inside
`<title>`, `<h1>`, a `<meta name="description">`, or a header's WebPage
`name` / `description` (build.py reads those as the title and meta).
Self-tested: verbatim, in a summary, and as an ld+json slogan pass; two
paraphrases, the DESCRIPTION, and each banned placement behave as expected.

**`travel_protocol_usage` (b).** `travel protocol` in any casing but
`Travel Protocol`, and a `$` figure in the same sentence as the name. Live on
the travel-support pages since the Oct 17 follow-up run. The price test reads
the sentence inside its block element (`_block_sentence`): splitting on
punctuation alone ran an unpunctuated `<li>` on omnifit-vs-competitors back
into the `$640–$2,900 per 4 weeks` paragraph above the list. Self-tested: a
price in the block above passes, a price in the same `<li>` fires.

**T2-1 vs the 2a disclosure (Oct 17 follow-up).** `aggregate_metric_conditions`
read "How clients typically progress" in the disclosure as aggregate framing
and struck Vincent's −8% card on the over-50 page once the disclosure went
on. That verbatim pointer (link-wrapped or not) is blanked, same length, for
the framing test only. Self-tested: the card beside the disclosure passes,
the card beside "Clients typically see this." still fires.

**T1-2 vs the 2a disclosure (owner decision, homepage rebuild, Oct 17 2026).**
The same misreading in `lbs_near_timeframe`'s named-individual exemption
(`_case_study_exempt`): a named case card carrying the verbatim disclosure
lost its exemption because "typically" sat inside the 45-word window, which
struck all seven figures on the new homepage case cards. Only the exact
sentence "How clients typically progress: omnifittraining.com/outcomes."
(`DISCLOSURE_2A_POINTER`; link-wrapped reads "outcomes ." once flattened) is
blanked, same length, on the whole text **before** the window is cut — a first
version blanked it inside the window and missed the cases where the window
edge split the sentence, leaving a bare "typically". Self-tested both ways in
`_selftest_case_study_exempt`: (1) a named card with the verbatim disclosure
passes, at every window offset from 25 to 54 words of padding; (2) a named
card beside "Our clients typically lose 10 lbs in 3 months" still fires on the
named figure; (3) the disclosure with one word changed ("typically improve")
is not exempt.

**Teqneeq on-site PT (`teqneeq_onsite_pt`, stale canon, Oct 17 2026).** Teqneeq
has no on-site physical therapy clinic (CANON BUSINESS AND ENTITY). A sentence naming
Teqneeq, or the sentence after it, that places a PT / physical therapy /
rehab clinic on site or in-house is a finding; negations pass. Every file in
the glob, frozen records included. Self-tested both ways
(`_selftest_teqneeq_pt`: the old /about line, a clinic in the next sentence,
"PT clinic on site" and "in-house rehab" fire; the canonical negation, an
external partner and a claim in the sentence before Teqneeq pass), and
negative-tested on the real tree by restoring the removed /about sentence in
memory (1 finding).

## Known checker defects, unfixed

- **travel-fee rule, `$75` adjacency.** `travel[^.<]{0,30}\$(?:50|75)` fires on
  `…Extra guest add-on: $75/session · A travel fee may apply…`
  (`couples-personal-training-san-diego.html:274`). The `$75` is the canonical
  guest add-on and the travel sentence carries no figure, which CANON
  explicitly permits. Two unrelated facts sitting either side of a `·` are read
  as one claim. Reported, not fixed — the fix is to require the dollar figure
  and the word *travel* inside the same `·`-delimited clause.

## Byte-identical duplicates

Where two in-scope files are byte-identical, `certify.py` certifies one and
references the other: it sha256-hashes every in-scope file, keeps the
alphabetically first of each identical group so the choice is deterministic,
and **prints the pairing** in the SCOPE block rather than applying it silently.
`pages/home-3.html` was the `case-studies` block pasted into the homepage
(sha256 `c82d5f32…`); certifying both double-counted every finding on it. Since
the homepage rebuild (Oct 17 2026) it is three short case cards, no longer a
duplicate and no longer frozen; there is no byte-identical pair in `pages/`.

`archive/` never enters the glob, and an assertion enforces that: retired pages
keep their retired pricing, old address and unmirrored headers on purpose.

## Price and credential sentences (in place of the hash locks, Nov 27 2026)

Until the CANON slim-down five blocks were sha256-hashed and the hashes
recorded in CANON's INVARIANTS block (page pricing, header pricing,
credentials, archetypes, 9-point screen), with two finding classes,
`[invariant mismatch]` and `[canon hash stale]`. The owner removed hash locks
on wording (Nov 27 2026). Three of the five blocks held a published price or
credential sentence that nothing else guarded, so each of those sentences is
now written out in CANON.md in plain words and compared as text:

| CANON label | Carriers | Comparison |
|---|---|---|
| `CANONICAL PRICING FAQ ANSWER` | the page FAQ and header FAQPage of the twelve `PRICING_FAQ_CARRIERS` (24 files) | the answer must BE CANON's sentence |
| `CREDENTIALS SENTENCE` | the "Meet Nemezio" block (`MEET YOUR TRAINER`) on eleven pages | the block must CONTAIN CANON's sentence |
| `9-POINT SCREEN ASSESSMENT SENTENCE` | the intro of the 9-point screen section on eleven pages | the intro must CONTAIN CANON's sentence |

Text is compared as a reader meets it (tags dropped, entities decoded,
whitespace collapsed), so one changed figure or word is a finding:
`[<name> does not match CANON (<LABEL>)]`, category (c), where the hash
findings were. The archetype cards and the rest of the 9-point block were
wording only and are no longer locked.

`canon_sentences()` reads each label and the double-quoted sentence after it.
It fails loudly, never open: a label that is absent, given twice, or not
followed by a quoted sentence is listed under CHECKS THAT COULD NOT RUN (the
result is then INCOMPLETE, never PASSED), an unreadable CANON.md raises
`CanonParseFailure` and is recorded the same way, and a sentence that no file
carries any more is reported as compared with nothing.
`_selftest_canon_sentences()` runs every time, both ways: the canonical page
and header pass; a wrong Program price, a dropped figure, "thirteen
certifications", a dropped credential, a wrong assessment price and a changed
credit term each fail on their own check.

The FST badge is the one sha256 left in `certify.py` (`fst_badge_file`): it
pins an image file, not wording, and lives beside its test. The assistant
system prompt's sha256 is no longer pinned; the prompt is still screened like
every other assistant surface.

## CHECKS THAT COULD NOT RUN

Not a fourth category — CANON says a run reports exactly three. This block
lists checks that were **not applied**, so a green result can never mean
"nothing was looked at". A run with zero findings but a non-empty block prints
`RESULT: INCOMPLETE`, not `PASSED`.

What lands here: a page whose FAQ the extractor could not read; a page with
FAQ-shaped markup, no readable question and no FAQPage in its header; a CANON
price or credential sentence that could not be read, or that no file carries.
(Until Nov 27 2026 a header that was a bare node rather than an `@graph`
document, or an `@graph` with no `WebPage` node, also landed here; header shape
is no longer checked.)

Before Sept 2026 the first of these did not report anything at all — it raised
`KeyError: 'WebPage'` and killed the run part-way through category (c), so no
mirror check, no invariant hash and no result line was produced. Certification
had been aborting rather than certifying since the uploads that followed commit
`4b3f5f7`.

## Scope

`certify.py` keeps `footer.html` out of the per-page screen (`OUT_OF_SCOPE`;
it is still swept by the stale-canon and FST rules). Everything else under
`pages/` is in scope; headers are `pages/headers/<slug>-header.html`.
There is an assertion that the glob matched a non-zero number of files — an
earlier run passed vacuously because it was executed from the wrong directory
and matched nothing.

```
python3 tools/mkterritory.py   # regenerate the eleven territory page headers
```

`mkterritory.py` keeps each territory header's own WebPage and breadcrumb,
mirrors the on-page FAQ verbatim (tags stripped) in page order, and asserts the
pricing answer is byte-identical across all eleven before writing.

## Keyword ownership (`ownership.py`): a guideline since Nov 27 2026

Owner decision, Nov 27 2026: keyword ownership is a GUIDELINE. The tool reads
the OWNERSHIP TABLE in CANON's KEYWORD OWNERSHIP section and prints a
**WARNING** when an owned phrase sits in the title, H1, H2s or meta
description of a page other than its owner (or an `also` page), when an owner
page does not carry its `cover` variant, or when a page-specific X rule's term
is on its page (the in-home page's qualifiers, the homepage's "private").
Nothing it finds fails anything: `ownership.py` exits 0, and `build.py
--check` prints the findings as `WARNING  keyword ownership (guideline): ...`
without adding them to its problems. The matching is unchanged (case-
insensitive, tag-stripped, longest match wins); only the consequence is. It
reads the **rendered** pages in `public/`, because title and meta are only
resolved at build time.

A missing, empty or malformed table, a regex that does not compile, or an
owner page that was not built is itself a warning, never a silent skip. An
unassigned keyword (owner `-`) is printed as a note.

Fixtures: `fixtures/ownership/warn/*.html` (named `fail/` until Nov 27 2026)
must each draw a warning, `fixtures/ownership/pass/*.html` must each draw
none; each carries a `<!-- fixture-path: /slug -->` line saying which page it
pretends to be. The self-test also builds a small site from the warn fixtures
and proves that `report()` returns exit code 0 with every finding on a
WARNING line, and the same for a CANON whose table cannot be read. `build.py
--check` runs the self-test first; a fixture that misbehaves is printed as a
warning (the tool is then unreliable; the build is not broken), and
`ownership.py --selftest` exits 1 for it. Negative-tested by mutation when
written: disabling longest-match attribution breaks four pass fixtures,
dropping comment stripping breaks one, and dropping H2 from the scanned
surfaces lets five warn fixtures through.

## Redirect check (`build.py --check`, Oct 17, 2026)

Lives in `build.py` (`check_redirects`, `redirect_selftest`), not here, because
it reads the built `public/`. CANON SITE FACTS > REDIRECTS has the principle;
the rules are `build.py` REDIRECTS. Every path in `tools/gsc-known-urls-2026-10-17.txt` must be a built
page or a `public/_redirects` source; every internal target must be a built
page (so no chains); no source repeats; status 301 or 302. Fixtures mutate
the real rule set (drop a rule whose source is a known URL, add a chain, a
duplicate, a missing target, a 308) and each must raise exactly its own
problem kind, or the run fails. Negative-tested when written: removing the
`/testimonials` line from `public/_redirects` reports it unresolved, adding
`/old-chain /home 301` reports the chain, and disabling the chain rule in the
checker trips the "add a chain" fixture.

`mkheaders.py` reproduces all nine Batch 3 headers byte-for-byte (Run 7C
follow-up, Oct 18 2026). `python3 tools/mkheaders.py --check` proves it without
writing; negative-tested by putting "Medical-grade" back into the
body-composition header, which reports DRIFT and exits 1. Three things it used
to get wrong are now encoded: the body-composition META description
("Multi-frequency", not "Medical-grade"); `NOTE`, the hand-written Oct 2 comment
on how-we-measure-your-progress; and `CLOSE_PUNCT`, the headers (weight-loss,
omnifit-vs-competitors) whose answers were hand-corrected to close the space
the tag strip leaves before punctuation ("(see Outcomes) ."). The other headers
still carry that space, so the closing is per slug, not global. A hand edit to
a Batch 3 header must be made in mkheaders.py too, or `--check` fails. Run
`--check` before and after any header edit.

## Tracking check (`build.py --check`, Oct 17, 2026)

Lives in `build.py` (`check_tracking`, `tracking_selftest`), beside the redirect
check, because it reads the RENDERED output: the site-wide header is the single
source of the GA4 and Clarity loaders, and only `public/` shows what a page
actually ships. CANON MEASUREMENT is the rule.

- **Banned anywhere in `public/`** (every text file, pages and assets alike):
  `GTM-5P4CKPT2`, `ulpgsrkd98`, `AW-16616873404`, `G-QTG1ZLR0NQ` and the
  literal `dataLayer.push`. The last one is why the GA4 shim in
  `pages/headers/site-header.html` holds the data layer in a local
  (`dl.push(arguments)`): it is Google's snippet, spelled so the ban can be
  absolute.
- **At most once per built page:** `G-0K6VLEC2VJ`, `yzawpvwvdf`, since
  Nov 25, 2026, the Meta Pixel ID `3596878003826620` and, since Dec 3, 2026,
  the OpenAI Measurement Pixel ID `Y3q2it2mfwmfPiZcYq7s8x`. A second
  occurrence means a page or header grew its own copy of the loader.
- **Meta Pixel shapes, banned anywhere in `public/`** (Nov 25, 2026; see
  "Meta Pixel run" below): the noscript image beacon (`facebook.com/tr`) and
  a third argument on `fbq('init', ...)` (advanced matching).
- **OpenAI pixel shape, banned anywhere in `public/`** (Dec 3, 2026; see
  "ChatGPT ads pixel run" below): any key besides `pixelId` on
  `oaiq('init', {...})`, at any depth (`user` is manual advanced matching,
  `debug` logs to every visitor's console).
- **Fixtures first**, on mutated copies of the real `public/` text: each banned
  string appended to a page and to `assets/site.js` must raise exactly
  `banned`; a second copy of each live ID appended to a page must raise exactly
  `repeated`; the untouched set must raise nothing; and the first page must
  carry each live ID exactly once. Any fixture that misbehaves is a PROBLEM in
  the report, so a broken checker cannot report green.
- **Negative-tested on the real output** (Oct 17, 2026; restored by rebuild):
  `GTM-5P4CKPT2` in a page comment -> `banned`; a second `G-0K6VLEC2VJ` in a
  page -> `repeated`; `window.dataLayer.push({})` in `site.js` -> `banned`;
  the `repeated` rule disabled inside the checker -> both of its fixtures fail.

## Measurement test (`tools/tracktest.js`, Oct 17, 2026)

Playwright against the built site, served from `public/` on 127.0.0.1 the way
Cloudflare Pages serves it (`/` -> `public/index.html`, `/slug` -> `public/slug.html`;
DEPLOY.md "Trailing slash"). It needs Node
18+ and the `playwright` package with Chromium (`npm i -g playwright && npx
playwright install chromium`), and is run after `python3 build.py`:

```
NODE_PATH="$(npm root -g)" node tools/tracktest.js
```

What it proves (46 assertions on Oct 17, 2026; 89 since the Meta Pixel run,
Nov 26, 2026; 103 since the Founders text link run, Nov 28, 2026; 123 since
the ChatGPT ads pixel run, Dec 3, 2026, all passing;
the earlier tables are in archive/REPORT-through-2026-11-26.md). Section 10
also proves the founders landing page's Meta click events: `InitiateCheckout`
(`content_name` "Founders First Visit") on the hero, founders box and sticky
bar buttons and not on the fallback link; the custom `CalendlyTimeSelected`
on `calendly.date_and_time_selected` from a calendly.com origin only;
`Contact` (`content_name` "Founders text link") on each text link, with
nothing sent to GA4; `Schedule` still exactly once; the exact tally of what
one page load sent to Meta; and, with the pixel absent, the same taps
raising no error and sending nothing. It also checks that a text link sits
directly after each body booking button with the owner's `sms:` href, is
44px tall, and that the site's listeners never cancel its default action.

- The production branch runs on the real hostname: Chromium is launched with
  `--host-resolver-rules` mapping `www.omnifittraining.com` to the local
  server, so `http://www.omnifittraining.com:<port>/` loads gtag.js and Clarity
  with no override. The same mapping for a fake preview host with the override
  proves the flag is ignored off localhost.
- The test-only override `?omnifit-track=prod` forces the production branch on
  `localhost` and `127.0.0.1` only (DEPLOY.md "Measurement").
- Every event in CANON MEASUREMENT fires with its params: Calendly clicks from
  the nav, announcement bar, homepage hero, footer, rates hero, a ladder CTA,
  the Fit Check result and the 4S Ranch sticky bar (position per landmark);
  `tel:` and `mailto:`; HubSpot `onFormSubmitted` (and not `onFormReady` or a
  string message); a full Fit Check to pass (`fit_setting` present) and to hold
  (no `fit_setting`, no answer in any param), plus a retake; the four rates
  sections once each and never twice; the founders landing page's three
  inline-booking events (see "Founders hero and booking events" below).
- Clarity never loads on `/fit-check` (production hostname and override alike);
  GA4 still does.
- On a non-production host nothing is requested from googletagmanager.com,
  google-analytics.com or clarity.ms before or after events, `window.gtag` is
  undefined, HubSpot still loads, and each event is one console line
  `[omnifit-track] <event> <json params>`.

**No hit reaches Google or Microsoft.** The request for gtag.js is answered with
a stub that forwards each `gtag('event', ...)` to
`google-analytics.com/g/collect` in GA4's own shape (`en=<event>`,
`ep.<param>=<value>`); requests to google-analytics.com, clarity.ms and the
HubSpot loaders are intercepted and answered locally; fonts, images and every
other external host are blocked. The test therefore proves what the site sends
into gtag and how, not what the GA4 property does with it afterwards.

## Mobile audit (`tools/mobileaudit.js`, Oct 17, 2026)

Owner decision, Oct 17 2026 (every page at 390 and 412px), committed for the first time in the homepage
rebuild run (the earlier run described its method in archive/REPORT-through-2026-11-26.md but did not
commit the script). Serves `public/` locally and loads each built page (or the
paths given) at 390×900 and 412×900, `isMobile`. Reports `scrollWidth` past the
viewport, grid items / card elements under 240px ("narrow", printed for
review: 2-up tiles and table cells are narrow by design), and content clipped
past the right edge that no scrollable ancestor contains (`<main>` has
`overflow-x:clip`, so `scrollWidth` alone cannot see it). `aria-hidden`
decorative layers are excluded from the clip test: the homepage hero's photo
frames are zoomed 1.2× inside the clipped card on purpose. Exit 1 on any
overflow or clip. `--shots DIR` also saves the homepage hero and In Short
block at both widths.

## Rates restructure run (Oct 17, 2026)

- **`faq.py`: `<summary class="... section-toggle">` is not a question.** The
  rates page (V16) keeps seven sections in `<details>` with the section H2 in
  the `<summary>`. The bare `<summary>` pattern read those as seven questions
  with no answer, which would have broken the FAQPage mirror. The pattern now
  skips a summary whose class carries the `section-toggle` token, and only
  that token (`section-toggled` still reads). `faq.selftest()` runs from
  certify.py on every run and proves both directions: a section toggle yields
  nothing, and FAQ summaries beside it (bare and classed) still pair with
  their answers. Negative-tested: with the old pattern, or without the `\b`,
  the self-test fails. `ownership.py` applies the same exclusion to its FAQ
  read (it only matters for X01).
- **`choosertest.js`** (new) parses the OCTOBER 2026 CARD out of CANON.md, not
  the page's data attributes, then selects all 16 chooser combinations in the
  built page and checks every figure, the offer and the event attributes. It
  also checks the ARIA shape, operates the chooser by keyboard alone, checks
  the no-JavaScript fallback, measures every state at 390 and 412px, and with
  `--shots` saves the three 390px screenshots.
- **`mobileaudit.js --open-details`** opens every `<details>` before
  measuring, so the content of closed sections is audited too.
- **`tracktest.js`** covers `rates_chooser_result` (production and console
  paths), the seven sections closed by default, a jump-bar anchor and a URL
  hash each opening a closed section, and the Foundation CTA inside one.


## Coaching tenure rule (Oct 18 2026)

`coaching_tenure_claim` (stale canon) encodes the owner fact in CANON's BUSINESS
AND ENTITY block: Nemezio started coaching in 2016, a hobby before it was his profession,
and copy never claims a number of professional years. It fires on "10+ years",
"over / more than a decade" or "over / more than ten years" in a sentence that
also carries a coaching / experience / helping / training word. Stat badges
flatten to "10+ Years Coaching" and are caught. A sentence naming a partner or
another practitioner (Celeste, Esposito, Serenity, Damien, Jackson-Ricketts,
Stoke, "therapist", "Dr.") passes, so a partner's own experience is not read
as Nemezio's. Self-tested both ways on every run (`_selftest_coaching_tenure`).
Negative test on real copy: run against the files as they stood at e6ddff4,
it reported all nine old claims (about x2, about-header, contactform, 4S Ranch
x2, Rancho Santa Fe, corrective page and header) and nothing on partners.

## Audit reconciliation run (Oct 18 2026): two checker gaps

### `lbs_near_timeframe` missed the TIER 1 item 2 example itself

`<li>20–30+ lbs in 4–6 months</li>` sat on six town pages (Carlsbad,
Encinitas, Fairbanks Ranch, La Jolla, Santaluz, Solana Beach) and certified
clean. It is the exact example CANON gives for TIER 1 item 2. Root cause, not
windowing: `_T1_UNITS` wanted the unit straight after the digits, so the "+"
in "30+" broke the match at both numbers, and the em dash was not a range
separator in either `_T1_UNITS` or `TIMEFRAME`. Fix: a `+` may follow either
number, and `_DASH` (hyphen, en dash, em dash, figure dash, `&ndash;`,
`&mdash;`, `&#8211;`, `&#8212;`, "to") is the range separator in both
patterns. List items and short fragments were never excluded; the flattener
joins them into the text the 15-word window reads.

The wider match surfaced one false positive on the real pages: Carmel
Valley's persona line "Lose 20–30+ lbs sustainably" (TIER 2 item 3, no
timeframe) sits 15 words from the next card's "$200 per 4 weeks". A billing
cadence is a price, not an outcome window, so a timeframe directly preceded
by a dollar figure and "per" / "every" / "each" / "a" / "/" is skipped
(`BILLING_CADENCE`). "Lose 10 lbs every 4 weeks" (no dollar figure) still
fires. WRONG IF a page pairs a price and a pounds figure as one promise
("$640 every 4 weeks for 10 lbs"); none does today.

`_selftest_lbs_fragment` runs every certify run. Must FAIL: the exact old line
(en dash), the hyphen and em-dash variants, the `&ndash;` variant,
"15-20 lbs within 8-12 weeks", "10 to 15 pounds over 3 to 6 months",
"Lose 20+ lb in 12 weeks", "Lose 10 lbs every 4 weeks". Must PASS:
"Sustainable fat loss, no crash diets", "sustainable fat loss of 20-30 lbs"
(no timeframe), the Carmel Valley shape beside a billing cadence, and a named
2a card carrying the verbatim disclosure and the page disclaimer.

### `placeholder_copy` (broken structure, c)

A build placeholder in visible copy fails: `[CASE STUDY`, `Add Image`
(any case, whole words: "Add images of your space" passes), `TODO`
(upper case, whole word), or `[` followed by an all-caps run of two or more
letters (`[CLIENT NAME]`, `[INSERT LINK HERE`, `[PAGE TITLE]`). Category (c),
not (b): a placeholder is an unfinished page, not a retired fact, and not a
compliance shape. Read on `_flat` + `html.unescape`, so HTML comments,
`<style>`, executable `<script>` and tag attributes (alt text) are not copy;
ld+json IS copy, as everywhere else, because schema is published. Every file
in the glob, frozen records INCLUDED (an "Add Image" span is not a
measurement). JSON arrays (`["NASM CPT"]`) open with a quote and do not
match; bracketed lower-case notes (`[n=47]`) do not match.

Consequence recorded so it is not a surprise: the corrective-exercise
`[CASE STUDY SUMMARY: ...]` block sits INSIDE an HTML comment (the inactive
"RESULTS SLOT"), so it is not visible copy and this rule does not report it;
it was removed as content. The footer's `<!-- TODO: ... -->` is a comment too
and passes. Self-tested both ways (`_selftest_placeholder`): the bracketed
summary, an "Add Image" span, "TODO:", "[CLIENT NAME]", "[INSERT LINK HERE]"
and "[PAGE TITLE]" in ld+json fail; the same text in a comment, in CSS, in a
script, in alt text, `[n=47]`, a lower-case bracketed note, "Add images of"
and a JSON array of credentials pass.

### `retired_75` (stale canon, b)

`$75` left the bare-literal `BANNED` list: it is now the Virtual Performance
Assessment price (CANON CANONICAL FACTS). It stays banned in its August
meanings (the guest add-on, a travel fee) the way `$140` is handled by
`retired_pack_rate`: a `$75` passes only when "Virtual (Performance)
Assessment" sits within 250 characters before it or 120 after it in the
flattened copy; a hyphenated range is third-party pricing and passes.
Self-tested both ways (`_selftest_retired_75`): "Guest add-on: $75", "A $75
travel fee", "Extra session $75" fail; the Reset FAQ shape, the Rates
remote-assessment note (name two sentences before the figure), "$750" and
"$75-120 per session" pass. Negative-tested on real copy: a "Guest add-on:
$75 per session." line planted in pages/FAQs.html was reported.

### Pricing FAQ carrier list (broken structure, c)

`PRICING_FAQ_CARRIERS` names the twelve page/header pairs that carry the
canonical pricing FAQ answer (CANON, OCTOBER 2026 CARD). The plain-text comparison
proves each carrier matches CANON; this proves WHICH files carry the block, so a page dropping
it or growing a copy is a finding, not a silent change of scope. The
Executive Reset left the list in the Audit Reconciliation run (owner-
approved). Negative-tested both ways: a copy appended to pages/FAQs.html
("carries the block but is not a listed carrier") and the opener broken on
pages/personal-trainer-santaluz.html ("is a listed carrier but no longer
carries the block") each reported exactly their own line.

### Retired launch copy, Audit Reconciliation additions

Twenty phrases joined `RETIRED_LAUNCH_COPY` (listed in CANON, STANDING COPY
RULES > RETIRED PHRASES), each the retired form of a CANONICAL FACT.
"throughout San Diego County" is scoped to "training throughout" /
"available throughout" so the 4S Ranch sentence about leaders "throughout
San Diego County" (clients, not the in-home service area) passes. The clean
canonical sample in `_selftest_retired_copy` now carries the new canonical
lines (travel fee by area, the review line, built for professionals 30+, the
retention line, 60 / 30 minutes, the statutory early-exit line).

### `tools/choosertest.js`: remote assessment

Every virtual result must carry "How remote clients are assessed: the $N
Virtual Performance Assessment" with N parsed from CANON CANONICAL FACTS,
and "no Bodystat scan"; no in-person result may mention the Virtual
Performance Assessment. Negative-tested: dropping "no Bodystat scan" from
the page script failed all four virtual combinations.

## Ask OmniFit (`certify.py`, assistant section)

The assistant's surfaces live outside `pages/`, so the page glob never sees
them: `assistant/knowledge.md` (as the model receives it, maintainer comments
dropped), the system prompt in `functions/_lib/system-prompt.js`, the widget
copy in `site/assistant.js` and the fixed turn-cap reply in
`functions/_lib/assistant.js`. certify.py screens all four with the same (a)
compliance rules and (b) stale-canon rules as the pages, and adds four
assistant-only checks: every `$` figure in the knowledge file must appear in
CANON's CANONICAL FACTS or OCTOBER 2026 CARD block; the required wording (the
30-Day Fit Guarantee, the deposit line, "4.98 average across 190+ reviews",
the travel-fee lines) must be present verbatim; no internal content (tooling,
compliance notes, Stripe, legacy pricing, client names, "monthly") may appear;
and (until Nov 27 2026) the system prompt had to match a pinned sha256; that
hash lock is gone, the screening of the prompt is not.

**The prompt's NEVER: list is not screened.** It names the banned framings in
order to forbid them ("promise or guarantee results", "call the consultation
... free"), so screening it reports the bans as violations. Every other line
of the prompt is screened, and the self-test proves a free-consultation claim
and an outcome guarantee added outside the list still fire. WRONG IF a claim is
ever written inside the NEVER list. Each assistant-only rule is self-tested
both ways on every run (a legacy $475 and a non-card total fire, card prices
pass; Stripe and a client name fire, ordinary copy passes).

**The Pacific Beach not-served line (Oct 21 2026).** The one exception to
the zero-references rule. `PB_NOT_SERVED_LINE` is the exact line;
`pb_not_served_exempt` blanks it, as a whole line and once, in
`assistant/knowledge.md` only, before BANNED and `retired_service_area` run
there. Every other path is returned unchanged. `public_pacific_beach` sweeps
the visible copy of `public/**/*.html` for "Pacific Beach" and the retired
areas, so the same line fails on any built page (build.py's footer
changelog comment is not copy). `_selftest_pb_not_served` checks both ways:
the line passes in knowledge.md; it fails in pages/, public/, the prompt
and the widget; a second copy, a reworded or extended line, the line inside
another line and any other mention fail in knowledge.md too.

## Fascia Stretch Therapy rules (`certify.py`, FST Launch run, Nov 2026)

CANON: CANONICAL FACTS > FASCIA STRETCH THERAPY (FST) and STRETCH TO WIN
MARKETING RULES. FST is a second service with its own vocabulary, and most of
what is wrong on an FST surface is right everywhere else on the site
("studio", "Teqneeq", "assessment", "$250 per session"). So the rules are
**scoped to FST surfaces** (`fst_spans`), and a rule that reads the wrong
surface reports nothing, which is why the scoping itself is self-tested:

| Surface | How it is found |
|---|---|
| The FST page and its header | whole file (`FST_WHOLE_FILES`) |
| A block on another page | between `<!-- FST-BLOCK -->` and `<!-- /FST-BLOCK -->` (Rates section, Services card, about entry, in-home sentence). Markers that do not pair up raise `FstMarkerError`, reported under (c), never skipped |
| An ld+json node | the innermost object whose `"name"` contains "Fascia Stretch Therapy" (the Rates header's FST catalog and its three Offers), found by a string-aware brace scan |
| A text file section | in `assistant/knowledge.md` and `site/llms.txt`, from a heading that names the service to the next heading |
| Any other mention | "Fascia Stretch Therapy" or "FST" read in its own block element (HTML), ld+json string, or line (text), so an unmarked sentence is still screened |

"Fascia Stretch Practitioner" (the credential) is **not** a mention: the
eleven credentials-block pages name Teqneeq in the same paragraph and are not
FST surfaces. Self-tested.

Files swept: every file in the glob except the frozen record, `footer.html`
included; the four assistant surfaces; `site/llms.txt`, `site/nav.html`,
`site/blog.py` (`FST_EXTRA_FILES`).

| Rule | Category | What it reports |
|---|---|---|
| `fst_banned` | (a) | on an FST surface: therapist, treat, heal, cure, compression, boots, percussion / massage gun, Teqneeq, studio, "recovery session", "therapy" outside the method's name, diagnose, rehab, fix, pain / injury, guarantee, free, "in N sessions", any `assess…` that is not the Performance Assessment being denied, an `<iframe>`, a YouTube / Vimeo / stretchtowin.com URL, any `<video>` that `fst_video` does not allow, and the not-medical sentence appearing twice |
| `fst_video` | (a) | (owner, Dec 9 2026) a `<video>` on an FST surface unless it is THE VIDEO: on the FST page, once, its only `src` `/assets/video/in-home-assisted-stretching.mp4`, never `autoplay`. Called by `fst_banned`. Fails the tag in the FST header, in another page's FST-BLOCK, twice, with a second `<source>`, or with any other file |
| `fst_video_file` | (a) | Stretch to Win rule 4 for the one self-hosted file: `site/video/in-home-assisted-stretching.mp4` exists and its length, read from the MP4's `moov > mvhd` box by `_mp4_seconds` (stdlib), is 60 seconds or less. Run only while the FST page carries the video. Self-tested both ways by `_selftest_fst_video` on generated files |
| `fst_rates` | (b) | every dollar figure on an FST surface is 150, 225, 200 or 1,000; a figure within 120 characters after "First Visit" is 150, after "single session" 225, after "pack" 200 or 1,000; "per session" is 200; an ld+json `price` is 150 / 225 / 200 / 1000 |
| `retired_225` | (b) | `$225` anywhere that is not an FST surface. `$225` left `BANNED` in this run (it is the FST single session) and stays banned in its August meaning, the way `retired_75` reads `$75` |
| `fst_fascial` | (b) | "Fascial" (word-bounded: "myofascial release" is another word) anywhere but `FST_FASCIAL_SENTENCE`, once on the page and once in the header mirror |
| `fst_brand` | (b) | site-wide: "OmniFit FST", "OmniFit Stretch", "FST by OmniFit", "OmniFit('s) Fascia Stretch …", "Stretch to Win by OmniFit", "Frederick Stretch Therapy", and "Fascial Stretch Therapist" / "FST therapist" / "stretch therapist". Read on `_flat_blocks`, which breaks at block boundaries so a heading ending "OmniFit Performance" and a card starting "Fascia Stretch Therapy" are not one name |
| `fst_trademark` | (b) | ANY "Fascia Stretch Therapy" or "FST" without ™ (or `&trade;` / `&#8482;`), in any swept file: copy, headings, attributes such as alt text, schema, the title and meta, the text files, the assistant prompt. Until the every-mention decision (Nov 21 2026) it checked a page's first mention only and skipped headers |
| `fst_session_length` | (b) | CANON SESSION LENGTH and its FST carve-out: "90 minutes" anywhere without "First Visit" within 160 characters before or 60 after; on an FST surface, any length that is not 60 or 90 minutes |
| `fst_booking` | (b) | a Calendly URL on an FST surface that is not `FST_CALENDLY`; a "Book Your First Visit" link that goes anywhere else |
| `fst_page_required` | (b) and (c) | the FST page: attribution line (at the foot), the First Visit / Performance Assessment distinction exactly once, the cancellation line, the canonical travel-fee sentence, the booking button; the nine FAQ questions in order (eight until Nov 26 2026, when the owner added "Is FST™ suitable for seniors?"); the header FAQPage **byte-identical** to the page FAQ, question and answer (`==`, not `_norm`); the Service node, its provider `@id` and its three Offers; no business or person node defined in the header |
| `fst_nav` | (b) | `site/nav.html` must carry exactly one FST link, `FST_NAV_LINK` ("Assisted Stretching"), directly after Rates; "stretch" anywhere else in the nav, the service name, "FST", the mark or the badge fails. REVERSED Nov 21 2026 (FST Reach run): until then the rule failed any "stretch" in the nav |
| `fst_definition_required` | (b) | the canonical definition (`FST_DEFINITION`) is the verbatim lead in its five places (the FST page's definition block, the header's Service description, the knowledge file's first FST bullet, the llms.txt FST line, the homepage block) and appears once per file |
| `fst_home_block` | (b) | the homepage block in `pages/home-4.html`: the owner's copy verbatim, exactly one link (to the FST page, so no Calendly link), no H1 or H2 |
| `fst_badge`, `fst_badge_file` | (b) | the certification badge: `site/img/fst-certified-level-1.png` is the owner's file by sha256 (never resized, recoloured, cropped or redrawn); it appears exactly once in each of its THREE placements (the FST page, /about and, since Nov 21 2026, the homepage block in `pages/home-4.html`, `.fst-badge-panel`), with the one alt text, inside its white panel (`.fs-badge-panel`, `.ab-cred-badge`); any reference in another page, the footer, the nav, the layout, `site.css`, `site.js` or `blog.py` fails. Comments are not references. Self-tested both ways (`_selftest_fst_badge`) |

**Payment terms and disclaimer (owner decisions, Nov 21 2026).** `FST_PAYMENT`,
`FST_NO_REFUND`, `FST_EXPIRY` and `FST_DISCLAIMER` are CANON's sentences.
`fst_page_required` wants each on the FST page (the disclaimer exactly once,
above the attribution line) and `fst_terms_required` wants the same sentences
on `pages/terms-and-conditions.html`, so the two cannot drift. The disclaimer's
tail names injuries and medical conditions, which are banned words on an FST
surface; `FST_DISCLAIMER_TAIL` is blanked before the scan as that exact text.
The not-medical sentence may now appear twice in a file that carries the
disclaimer (the FAQ answer and the disclaimer) and once anywhere else; a third
copy, a second disclaimer or a reworded disclaimer fails (self-tested).
"Non-refundable" stays the Foundation policy's word (`fee_language`); FST copy
says "Fees are not refunded."

**FST travel fee (owner, Nov 21 2026).** FST is booked and paid in one step,
so the training sentence "a travel fee applies, confirmed before you book"
cannot be true for it. `FST_TRAVEL` now ends "you are told the amount when you
book, and it is collected at the visit", and `fst_travel` fails the training
phrase, or any other form of "a travel fee applies", on an FST surface. Off an
FST surface the training phrase is untouched and still required in the
knowledge file's in-home section (`ASSISTANT_REQUIRED`). Self-tested both ways.

**Rancho Santa Fe is in the no-fee area (owner, Dec 8 2026).** The assistant
told a Rancho Santa Fe visitor that a travel fee applies, because the
knowledge file (and CANON, and the territory page) said so. Rancho Santa Fe is
now in the no-fee list on every surface, training and FST. Three things keep
the old wording out, all category (b): `RETIRED_LAUNCH_COPY` carries
"Fairbanks Ranch, Rancho Bernardo, 4S Ranch" (the run of towns every form of
the old list shares: the training sentence, the FST sentence and the 4S Ranch
FAQ) and "A travel fee applies in Rancho Santa Fe"; `rsf_travel_fee` fails any
statement that a travel fee applies in Rancho Santa Fe, including Rancho Santa
Fe named in an "elsewhere / outside / including ... a travel fee applies"
clause, on every swept page and every assistant surface; and
`ASSISTANT_REQUIRED` and `FST_TRAVEL` hold the new lists verbatim. The clause
test stops at `. ; :`, so the canonical sentence (Rancho Santa Fe, then
"; elsewhere ... a travel fee applies") and a service-area list in the
sentence before it pass. Self-tested both ways.

**Canonical sentences are exempt as that exact sentence and nothing looser.**
`FST_NOT_MEDICAL` ("It is not medical treatment, not physical therapy and not
massage.") and the owner's FAQ question it answers (`FST_MEDICAL_QUESTION`)
are blanked before the word scan; a reworded version of either still fires
(self-tested). The Calendly booking URL carries "recovery-session" and
"assessment" in its slug; `_visible_copy` blanks URLs, so the slug is not copy.

**The 90-minute First Visit and the session-length rule.** Before this run
"session length" was three retired phrases in `RETIRED_LAUNCH_COPY`
("45–60 min", "30 or 45-minute", "30–45 min"). `_selftest_fst` asserts that
"The First Visit is 90 minutes. FST sessions are 60 minutes." passes
`retired_launch_copy`, and `fst_session_length` adds the carve-out in the
other direction: 90 minutes is legal only beside the First Visit.

**Self-test (`_selftest_fst`, every run, before the sweep).** Canonical copy
passes every rule; nineteen banned sentences fire on the FST page and four
ordinary sentences stay quiet off it; a marked block, an unmarked mention, an
ld+json Offer and a knowledge.md section are each read as a surface while the
copy beside them is not; an unclosed marker raises; seven wrong prices fire;
`$225` fires off-surface and stays quiet in a third-party range and inside
`$2,250`; "Fascial" fires off the page, twice, and in another sentence, while
the header mirror and "myofascial" pass; ten brand names and titles fire and
five legitimate sentences pass; the mark, the session lengths and the booking
link both ways; and a complete page with an exact mirror passes while a
one-space drift, a missing question, wrong Offer prices, a second business
node, each missing required line, the distinction stated twice and the
attribution line above the FAQ all fail.

**Negative tests on the real files (Nov 2026; each mutation applied, certify
run, file restored).** The table is in archive/REPORT-through-2026-11-26.md, FST Launch run. Two defects
they surfaced before the rules were trusted:

| Shortcut | What broke | Caught by |
|---|---|---|
| `fascial` as a substring | eight hits on "myofascial release" across corrective, desk-worker, partners and the-omnifit-method: correct copy reported as a violation | the first real run |
| Banning "treat…" on the whole FST page | the owner's own FAQ question, "Is FST massage or medical treatment?", fired | the self-test's canonical page |

`tools/ownership.py` reads two new CANON table entries, K30 (fascia stretch
therapy) and K31 (assisted stretching), both owned by
/fascia-stretch-therapy-san-diego, with four fixtures: an H2 on the Rates page
and a Services title must fail; the owner page, and the Rates page naming the
service on an H3 and in body copy, must pass.

## Widget test (`tools/widgettest.js`, Nov 21 2026)

Playwright against the built site. It answers `/api/ask` itself (GET
`{ok: true}`, POST a fixed reply carrying the hand-off under test) and drives
the real widget: `first_visit` must draw the gold "Book Your First Visit"
button to the First Visit booking link, `book` the consultation button,
`fit_check` the Fit Check button, and an unknown value no button at all.

It exists because the First Visit hand-off passed every server test
(`tests/assistant.test.mjs`) while the widget's own whitelist of hand-off
values dropped it, so no button drew: a check reporting success on one half of
a feature. Negative-tested: with `first_visit` taken back out of the widget's
whitelist the test reports `FAIL hand-off "first_visit": no button` and exits 1.

## FST Reach run (Nov 21 2026): the "pain-free" carve-out and the nav reversal

**"pain-free".** The owner's canonical definition reads "Fascia Stretch Therapy
(FST) is a modality of table-based assisted stretching that is pain-free, fully
customizable and improves functionality." On an FST surface "pain-free" trips
`fst_banned` twice, once as `pain` and once as `free`. The carve-out is the
same shape as the other canonical sentences: `FST_DEFINITION` is blanked, as
that exact sentence, before the word scan. Nothing in the patterns was
loosened, so "pain-free" anywhere else on an FST surface still produces both
findings, and "pain relief" and "free" still fail. Self-tested: the verbatim
sentence passes; "Our stretching is pain-free." produces exactly two findings;
the definition with one word changed ("pain-free and fully") fails; the
definition followed by "It is pain-free every time." fails.

The site-wide TIER 1 rules (`guarantee_any`, `result_near_timeframe`,
`population_clinical_claim`, `uncertified_claims`) do not fire on the
definition: it names no timeframe, no population and no condition. That is a
fact about what those rules look for, not a ruling that the sentence makes no
claim. CANON records it as an owner decision.

**The nav.** The Nov 20 rule failed any "stretch" in `site/nav.html`. The Nov
21 brief reverses it. `fst_nav` now requires the one link and still fails
everything the brief keeps out: a second "stretch" item, the service name,
"FST", the mark, the badge, the link anywhere but directly after Rates.
Self-tested with nine failing variants and the one passing nav.

**"Stretch Practitioner" alone.** `_FST_TITLE` gained
`(?<!Fascia )\bStretch\s+Practitioner\b`; the full title passes.

**Negative tests on the real files** are in archive/REPORT-through-2026-11-26.md, FST Reach run.

## The mark on every mention (Nov 21 2026)

Owner decision: the name is the Stretch to Win Institute's property, so every
published "Fascia Stretch Therapy" and "FST" carries ™. `fst_trademark` reads
the file with comments, CSS and executable scripts blanked (`_blank_noncopy`),
so tags' attributes and ld+json ARE read: alt text and schema names count.
Not mentions: the FST-BLOCK markers (comments), CSS, lower-case ids, classes
and URLs (`\bFST\b` is case-sensitive and `_` is a word character, so
`FST_NAV_LINK`-style identifiers are not matched either), the alternate
spelling "fascial stretch therapy", and the credential "Fascia Stretch
Practitioner".

The canonical constants carry the mark (`FST_DEFINITION`, `FST_DISCLAIMER`,
`FST_FAQ_QUESTIONS`, `FST_BADGE_ALT`, the Service name), so a page that drops
it fails twice: once here and once as "not verbatim". `_FST_TITLE` and
`_FST_BRAND` accept `FST™`, so the mark cannot hide "FST™ therapist" or
"OmniFit FST™" (self-tested).

The assistant's replies are generated, so no sweep can read them.
`ensureMarks` in `functions/_lib/assistant.js` adds the mark to any mention
the model leaves bare before the reply is logged and returned;
`tests/assistant.test.mjs` covers it, and asserts the knowledge the model
receives has no unmarked mention. In that file the names are listed marked
(`MARKED_NAMES`) and the patterns derived from them, because the file is
itself a swept surface.

Self-tested both ways; negative tests on the real files are in archive/REPORT-through-2026-11-26.md.


## Founders hero and booking events (Nov 23 2026)

Owner brief, Nov 23 2026. CANON: CANONICAL FACTS > FST > FOUNDERS LANDING PAGE
(HERO COPY) and SITE FACTS > MEASUREMENT (KEY EVENTS).

- **No new certify.py or build.py rule.** The hero copy (lead line, shorter
  sub, trust line, alt text) is read by the existing FST rules, since the
  whole founders page sits inside FST-BLOCK markers; `fst_no_reviews` still
  holds. The three events live in `site/site.js`, so `check_tracking` reads
  them in `public/assets/site.js` like the rest.
- **`tracktest.js` section 10** (10 assertions) loads
  `/in-home-stretching-founders` and proves: nothing is sent on load; the
  hero button sends `booking_cta_click` with `cta_position` "hero" and the
  offer-box button with "body", both with `cta_label` "Book Your First
  Visit", and neither is a `book_consultation_click`; scrolling the embed
  into view sends `booking_section_view` once, and a second pass adds
  nothing; `calendly.date_and_time_selected` posted from the page's own
  origin sends nothing, and the same message from a frame on calendly.com
  (a routed stand-in; the real widget.js stays blocked like every other
  external host) sends `booking_time_selected` once, with another Calendly
  message beside it ignored; the plain-text fallback link, being a link to
  calendly.com, sends `book_consultation_click`; `<main>` carries no
  tracking script; on a non-production host the click is one console line
  and nothing is requested. Section 3 gained one assertion: an in-page
  anchor on the rates page, whose target holds no embed, is not a booking
  click.
- **Negative-tested on the built `public/assets/site.js`** (each failed,
  restored): the origin check removed (2 fail); `seen.disconnect()` removed
  (1 fails); `bookingTarget` bypassed so any in-page link counts (the
  section 3 assertion fails).
- **`section()` and `--only`.** Each numbered section now runs inside
  `section(title, fn)`: a section that throws is one FAIL row ("section ran
  to the end") and the rest still run, where before the whole run aborted
  with no table. `--only=10` (or `--only=3,10`) runs just those sections.
- **FIXED in the Meta Pixel run (Nov 26, 2026), see below. Was: KNOWN STALE,
  not fixed in this run: the Fit Check sections (4, 5 and the
  last part of 8).** They have aborted since the Fit Check v3 change: the
  first question now has three options and the script clicks a fourth. On
  main before this run that abort ended the whole test with no output; it is
  now three FAIL rows. A full run therefore reads `3 FAILED (62
  assertions)`; every other assertion passes. Bringing those sections to the
  v3 questions is its own task. (The "46 assertions" figure above dates from
  Oct 17 2026.)
- **The hero at 360x640** is measured by hand with Playwright, not by a
  committed tool: archive/REPORT-through-2026-11-26.md has the figures.


## Meta Pixel run (Nov 26 2026)

Owner brief, Nov 25 2026. CANON: SITE FACTS > MEASUREMENT (the Meta Pixel, KEY
EVENTS, `booking_completed`); the detail is in DEPLOY.md "Measurement".

- **`build.py --check`, `check_tracking`.** `TRACKING_ONCE` gained the pixel
  ID (`META_PIXEL`), so a second copy on a page is `repeated`, and the
  fixture page must carry it exactly once. Two new problem kinds, read in
  every text file under `public/`:
  `noscript` (`META_NOSCRIPT_RE`, the literal `facebook.com/tr`: Meta's
  script builds that URL for itself, so the only way it appears in a file is
  the noscript image or a hand-made beacon) and `userdata`
  (`META_INIT_USERDATA_RE`, a comma after the second argument of
  `fbq('init', ...)`: the third argument is advanced matching). The
  self-test appends Meta's own noscript tag (placeholder ID) and two
  spellings of an init with user data to a page and to `assets/site.js`;
  each must raise exactly its own kind, and the fixture page must carry the
  two-argument `fbq('init', META)`.
- **`build.py --check`, the Content-Security-Policy** (`csp_of`,
  `check_csp_pixel`, `csp_selftest`). Reads the policy from the catch-all
  `/*` block of `public/_headers` as written to disk and walks the three
  fetch directives that govern the pixel, each with its fallback:
  `script-src-elem` -> `script-src` -> `default-src` must allow
  `https://connect.facebook.net`; `img-src` -> `default-src` and
  `connect-src` -> `default-src` must allow `https://www.facebook.com`. A
  directive that is absent, with no `default-src`, allows the request,
  which is today's policy (`frame-ancestors`, `base-uri`, `object-src`,
  `upgrade-insecure-requests` only). Fixtures: three policies that must pass
  and five that must fail with an exact problem count. The report prints one
  `csp:` note.
- **`tracktest.js`.** The request for Meta's `fbevents.js` is answered with a
  stub (`fbqStub`) that drains the queue the header built and forwards each
  `fbq('track', ...)` to `www.facebook.com/tr` in the pixel's own shape
  (`id`, `ev`, `cd[param]`, and `ud[field]` for anything given to `init`);
  every request to a `facebook.net` or `facebook.com` host is recorded and
  answered locally, so no hit reaches Meta. `t.meta()` returns each hit as
  `{event, id, keys}`, where `keys` is every query parameter it carried:
  `["id","ev"]` is the proof that nothing else was sent.
  New assertions (19 for the pixel, the booking and the policy; the run is
  89, all PASS):
  section 1, production hostname: one script request to
  `connect.facebook.net/en_US/fbevents.js`; one `PageView` with the pixel ID
  and no other key; `autoConfig` set false for this pixel before init; the
  page's response carries the `_headers` policy and no violation was
  reported; on `/fit-check` no script, no hit, `window.fbq` undefined.
  Section 2, override: the pixel loads too, and after six site events the
  only Meta hit is still the PageView. Section 4: not requested on
  `/fit-check` under the override. Section 8, localhost without the flag:
  no request to either Meta host before or after events, `window.fbq`
  undefined. Section 9: the flag off localhost loads no pixel.
  Section 10, the founders page: one PageView before any booking;
  `calendly.event_scheduled` posted from the page's own origin sends
  nothing; the same message posted TWICE from a frame on calendly.com sends
  `booking_completed` once (`cta_location` only) and `Schedule` once
  (`id` and `ev` only); a second frame reporting a booking in the same page
  load adds nothing; no GA4 or Meta request contains any value from the
  message payload, which the stand-in fills with Calendly-shaped event and
  invitee URIs plus a name, an email and a price (`SCHEDULED_SECRETS`);
  `booking_time_selected` is unchanged; no CSP violation; and on a
  non-production host the booking is one `[omnifit-track] booking_completed`
  console line with no request to GA4 or Meta.
- **The CSP in the browser test.** The local server now sends the policy
  read from the built `public/_headers` on every response (`builtCsp`), and
  every page reports `securitypolicyviolation` events to the test
  (`t.csp`). `upgrade-insecure-requests` is left out: it rewrites every
  `http://` request to `https://`, the local server is plain http, and the
  directive restricts no host. `--csp="<policy>"` serves another policy, for
  negative tests only.
- **Fit Check sections (4, 5, the end of 8) brought to Fit Check v3.** They
  had aborted since the Oct 26 rebuild (a fourth option clicked on a
  three-option question; a rating scale that no longer exists). The answer
  lists now follow the ten v3 questions (the order and option counts are in
  the comment above `runFitCheck`); a hold is reached the only way v3 allows,
  by refusing the booking standards. Assertion names and expected events
  are unchanged, plus one new assertion (changing the first answer does not
  send a second `fit_check_start`). Nothing in `pages/fit-check.html`
  changed.
- **Negative-tested on the built output** (each FAILED as listed, then
  `public/` was restored from a copy): see archive/REPORT-through-2026-11-26.md, Meta Pixel run.


## ChatGPT ads pixel run (Dec 3 2026)

Owner request, Dec 3 2026: the OpenAI Measurement Pixel (`oaiq`), pixel
`Y3q2it2mfwmfPiZcYq7s8x`. CANON: SITE FACTS > MEASUREMENT; the detail is in
DEPLOY.md "Measurement" and manual step 6g.

- **`build.py --check`, `check_tracking`.** `TRACKING_ONCE` gained the pixel
  ID (`OPENAI_PIXEL`). One new problem kind, read in every text file under
  `public/`: `oaiinit` (`OAI_INIT_RE`, `oai_init_extras`), any key other
  than `pixelId` inside the options of `oaiq('init', ...)`, nested objects
  included. The self-test appends three bad inits (a `user` object, the
  `debug` flag, both, in either quote style) to a page and to
  `assets/site.js`, each of which must raise exactly `oaiinit`; an init with
  the pixel ID only and a `measure` call must raise nothing; and the fixture
  page must carry `oaiq('init', { pixelId: OPENAI })`. (The first draft of
  the pattern stopped at a nested `{` and missed the `user` fixture; the
  self-test caught it, which is what it is for.)
- **`build.py --check`, the Content-Security-Policy.** `CSP_PIXEL_NEEDS`
  carries a fourth field, the pixel's name, and four more rows from OpenAI's
  own CSP table: `script-src-elem` -> `script-src` -> `default-src` must
  allow `https://bzrcdn.openai.com`; `connect-src` -> `default-src` must
  allow `https://bzrcdn.openai.com` (per-pixel settings) and
  `https://bzr.openai.com` (events); `img-src` -> `default-src` must allow
  `https://bzr.openai.com` (the image fallback). Today's policy names no
  fetch directive, so all of it is allowed. Fixtures: four policies that
  must pass and eight that must fail, each with an exact count of problems
  in all, for the Meta Pixel and for the OpenAI pixel (a policy that names
  only one pixel's hosts must report exactly the other's).
- **`tracktest.js`.** The request for `oaiq.min.js` is answered with a stub
  (`oaiqStub`) that drains `window.oaiq.q`, replaces the global with a live
  function and forwards each `oaiq('measure', ...)` to
  `bzr.openai.com/v1/sdk/events` as `pid`, `ev`, `d[field]` for the event
  data, `o[field]` for the options argument and `i[option]` for anything
  given to `init` besides `pixelId`; both OpenAI hosts are recorded and
  answered locally, so no hit reaches OpenAI. `t.oai()` returns each hit as
  `{event, id, keys, data}`: `["pid","ev","d[type]"]` is the proof that
  nothing else was sent. 20 new assertions (the run is 123, all PASS):
  section 1, one script request and one `page_viewed` with the pixel ID and
  `type: "contents"` only, and on `/fit-check` no script, no hit,
  `window.oaiq` undefined; section 2, the override loads it and six site
  events later the only hit is still `page_viewed`; section 4, absent on
  `/fit-check` under the override, before and after a whole Fit Check;
  section 6, a HubSpot form submission sends nothing to OpenAI; sections 8
  and 9, no request to either host and `window.oaiq` undefined on a
  non-production host, flag or not; section 10, the founders page sends one
  `page_viewed`, nothing for its buttons, time pick or text links, nothing
  for a booking message from another origin, `appointment_scheduled`
  exactly once for a booking posted twice from calendly.com
  (`type: "customer_action"` only), nothing more for a second embed, and no
  value from the message payload in any OpenAI request; new section 11,
  `oaiq.min.js` blocked as an ad blocker would: the queue function stays,
  the booking still reaches GA4 and Meta once each, nothing reaches OpenAI
  and nothing throws.
- **Negative-tested on the built output** (each FAILED as listed, then
  `public/` was restored from a copy): see REPORT.md, ChatGPT ads pixel run.
- **What no check here can see:** Automatic Advanced Matching. It is a
  switch in OpenAI Ads Manager that the real script reads from OpenAI's
  server; the stub knows nothing of it. DEPLOY.md manual step 6g.

## Stretching video run (Dec 9 2026)

- **`fst_video` and `fst_video_file`** (certify.py, category a; rows in the
  FST table above). `<video>` left the blanket FST embed ban: one is allowed
  on the FST page, playing `/assets/video/in-home-assisted-stretching.mp4`
  and no other source, never `autoplay`, and the file's length, read from the
  MP4 by `_mp4_seconds`, is 60 seconds or less (Stretch to Win rule 4).
  `<iframe>`, YouTube, Vimeo and stretchtowin.com still fail on every FST
  surface. `_selftest_fst_video` tests both ways, the length on generated
  files.
- **`build.py --check`** fails any file in `public/` over 25 MiB, the
  largest single file Cloudflare Pages accepts, and a file in
  `public/assets/video/` that differs from `site/video/`.
- **`tracktest.js` section 12** (7 assertions) loads the FST page and
  proves: no video event before play; play, pause, play sends `video_start`
  once with `cta_location` and `video_title` only; ended, replay, ended
  sends `video_complete` once; a `<video>` without `data-video-title` sends
  nothing; neither event moves Meta's or OpenAI's hit count; the gold play
  button gives way to the browser's controls once the video plays. The
  media events are dispatched on the element, so the section needs no codec
  and no 40-second wait.
- **`tracktest.js` section 13** (6 assertions; owner, Dec 10 2026) does the
  same on the post-rehab page for the client-story clip: one video with the
  fixed title `Return to hockey final session`, nothing before play,
  `video_start` once, `video_complete` once, the gold button giving way to
  the controls, and no movement in Meta's or OpenAI's hit count.
- **What no check here can see:** that the picture is the owner's cut with
  its on-screen text (CANON THE VIDEO), that it teaches no stretch, the
  client's written consent, and playback in Safari on an iPhone from the
  live site. See REPORT.md, Stretching video run.
