# Phase 1B regression results

Chrome headless 159.0.8154.60 on Windows. Candidate served only over loopback with HTTP byte ranges. Viewports were 1440×900, 768×1024, 390×844 and 320×568. The final matched desktop replay used 159.0.8154.110. No production forms or contact links were submitted.

| Feature | Result | Evidence |
|---|---|---|
| Homepage load, hero and animation | PASSED | Document complete, advancing hero clock and active animation at each width |
| Desktop navigation, Company and mobile menu | PASSED | Navigation assertions at four widths, Company state and mobile submenu tested |
| Language list and scroll bounds | PASSED | Original assertions passed at all four widths after transition. Touch list edges 24–744, 24–366 and 24–296. Small-screen bottom 559 of 568. All four options present |
| Language switching, persistence and translated search | PASSED | English, Spanish, German and Filipino fixture. Touch selected Spanish and reload retained it at all three narrow widths |
| Native-language editorial accuracy | NOT VERIFIED | Requires language and product owners |
| Website search | PASSED | TSPS opened the right result path and close removed search state. Mobile search logic exercised via DOM controls |
| Ask DELLA FAQ, context, links and knowledge | PASSED | 11,616 checks per 1440 and 390 with zero failures. Automated fixture simulates response timers |
| Random typing and YES/NO | PASSED | Real quotation prompt showed typing then Yes/No at all four widths. QA separately verified delay variation |
| Product posters and video playback | PASSED | All 32 cases decoded 1280×720 posters, matched video dimensions and advanced while visible. TSPS previously appeared paused before scrolling |
| Article gallery and EHRT image | PASSED | Both article images loaded, next changed the quartermaster image, cone decoded at all widths |
| Homepage slider | PASSED | Next changed markup at all four widths |
| Other product galleries | PARTIALLY VERIFIED | Tested representative views and visible media. Individual controls across all pages were not exercised |
| Contact and footer | PARTIALLY VERIFIED | Two telephone and five email links on Contact, no customer submission form there. Footer paths inventoried, no external action taken |
| Service worker | PASSED | Controller present, cached offline TSPS revisit rendered title and video element. Cold offline and worker migration were not tested |
| Internal references | INTENTIONALLY DEFERRED | All remaining 67 validator errors involve withheld products. Release remains blocked |
| Console and requests | PASSED | Main recorded run had no console errors, uncaught exceptions, HTTP errors or noncancelled request failures. 35 cancellations recorded separately |
| Visual consistency | PARTIALLY VERIFIED | Matching menu samples, minor differences in changing content. No exhaustive pixel-perfect certification |

The first development translation fixture reported 16 overlaps on the two held pages because their CSS was no longer on the deployment list. The isolated development fixture now serves their existing styles solely for those source tests. The full rerun passed 80,055 checks with zero failures. Neither the CSS nor the held pages are in the candidate.

## Private evidence

The [evidence directory](evidence/) contains 73 screenshots plus structured reports. The 01:48:27 UTC folder records menu geometry and frame selection, 01:50:54 navigation, 01:51:22 initial fixture failures, 01:52:36 candidate tests, 01:54:08 fixture rerun, 01:54:50 offline smoke and 05:12:21 matched desktop replay. See runs.json in each.

Two visual-comparison.csv files sample every tenth pixel from offset 2 on each axis. A point counts as changed when the sum of absolute RGB differences exceeds 60. All three matching mobile/tablet language images had zero changed samples. The first desktop assistant comparison had 1,102 of 12,960 changed points. The Phase 1A sequence had already revealed the section below the hero by scrolling. Replaying the footer scroll before opening the assistant reduced that to 69 points, with zero footer differences. Product screenshots add references for future tests. The Phase 1A live product images and this local build differ in source and playback position.

## Repeat

Set DELLA_PHASE_B=1 and DELLA_CANDIDATE=1 in PowerShell using the $env: prefix. Choose one of DELLA_NAV, DELLA_CHECK or DELLA_SMOKE and set it to 1 for a run. Run the browser task below. For the matched desktop replay also set DELLA_VISUAL=1 with DELLA_CHECK. Use a fresh terminal for each mode. The development translation test requires only DELLA_PHASE_B and DELLA_FIXTURE set to 1. Use the isolated candidate immediately after the blocked build. The harness records assertions in JSON, so review them even on process success.

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 browser
