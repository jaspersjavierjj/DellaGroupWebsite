# DELLAGROUP • Phase 2B • December 18–19, 2026

## A. Executive summary

**PARTIALLY COMPLETED.** The local hero and eight product startup changes are implemented. The candidate is 119,597,249 bytes, 1,613,753 bytes smaller than Phase 2A and 28.33% below 1B. All earlier media remains recoverable. Offscreen mobile product transfer fell to zero in the measured initial windows. The constrained TSPS startup objective held. Homepage timings remain variable. Production readiness is blocked.

## B. Homepage video

[Three-way comparison and frames](HOMEPAGE_VIDEO_COMPARISON.md). The selected 2,738,461-byte fast-start H.264 derivative preserves the ten-second, 24 fps, 1280×720 picture sequence. The original master was the sole encoding source. Only unused muted background audio was omitted. The two older masters remain intact.

## C. Root causes

[Request-level analysis](MEDIA_LOADING_INVESTIGATION.md). Original product tail indexes caused range restarts. Front-loaded 2A files often buffered completely, even when mobile video clocks had not advanced. The eight poster-backed videos now activate on first intersection. Desktop videos already intersected and played, so the desktop DFHS byte increase over 1B remains. The visible drone video and immediate homepage playback remain independent. Startup after scrolling can be slower.

## D. Three-stage comparison

Normal cold median initial transfer, decimal MB. These are sampled bytes for a visit, distinct from package storage.

| Metric | 1B | 2A | 2B |
|---|---:|---:|---:|
| Candidate MB | 166.88 | 121.21 | 119.60 |
| Hero file MB | 4.35 | 4.35 | 2.74 |
| Home desktop / mobile | 7.88 / 7.88 | 7.44 / 7.44 | 5.82 / 5.82 |
| DFHS desktop / mobile | 3.95 / 3.43 | 6.35 / 6.35 | 6.35 / 0.92 |
| TSPS desktop / mobile | 14.90 / 4.76 | 10.04 / 10.04 | 10.04 / 2.26 |
| Home desktop / mobile LCP ms | 744 / 552 | 804 / 680 | 888 / 504 |
| Latest observed constrained home LCP ms | 7156 | 4788 | 4444 |
| Constrained TSPS playing by 8 s | 0/3 | 3/3 | 3/3 |
| Non-cancelled failures in main traces | 0 | 0 | 0 |

Normal mobile initial transfer dropped 85.5% on DFHS and 77.5% on TSPS relative to 2A. Initial constrained homepage LCP rose 3,804 → 4,168 ms even though the later median improved. A constrained homepage visit and a normal mobile TSPS visit lacked playback within their observation windows. Additional TSPS starts passed 5/5. Desktop home LCP direction reversed in separate repeats. A uniform timing improvement is unproven.

[Matched tables](BEFORE_AFTER_PERFORMANCE.md) • [162 navigation records](PERFORMANCE.csv) • [Method, limitations and full playback](PERFORMANCE_REFINEMENT_REPORT.md). Lighthouse and field metrics remain unavailable.

## E. Visual assessment

[Image comparisons](VISUAL_QUALITY_COMPARISON.md) cover 126 screenshot pairs and matched cityscape frames. No clear loss of composition or detail in the reviewed shots. Confirm physical motion, contrast and device behavior before sign-off.

## F. File changes

- Added assets/video/DellaGroup_Corporation-web.mp4. Changed index.html and tools/phase01/public.txt to select only this hero for release. No source media was deleted.
- Updated pages/Dfhs.html, Dfsu.html, Ifus.html, Mpps.html, Ofrs.html, Piac.html, Rdss.html and Tsps.html with a scoped autoplay marker, preload none and versioned common.js. Updated assets/js/common.js to start just those clips. Original MP4 URLs, posters, CSS, menus, translations, service worker, Phase 2A images and product binaries remain unchanged.
- Updated .gitignore and tools/phase01/policy.cjs to keep private evidence out of source scans and tracking. Updated tools/phase01/browser.cjs and tools/phase02/encode.cjs for candidate selection, evidence and the hero encode. Added tools/phase02/hero.cjs, trace.cjs, complete.cjs, refinement.cjs and visual.ps1 for local experiments and verification.
- Created this directory’s linked reports, CSV and private evidence. The [checkpoint](BACKUP_AND_RECOVERY.md) contains the complete pre-change working source. No original or deferred content was removed.

## G. Regression testing

[Regression checks](REGRESSION_TEST_RESULTS.md) include 103,287 successful language and assistant assertions. Functional results and timing objectives are tracked separately.

## H. Readiness

| Area | Status |
|---|---|
| Local development | READY with documented limitations |
| Media optimization | Implemented locally, real-device and startup acceptance pending |
| Deployment package | BLOCKED by 67 existing deferred errors, zero new errors |
| Production | NOT READY. No deployment or promotion |
| Phase 3 | Awaiting separate approval. No security hardening started |

## I. Outstanding requirements

Follow the [manual checklist](OUTSTANDING_REQUIREMENTS.md) and [deployment findings](DEPLOYMENT_VALIDATION_RESULTS.md) before release. Confirm the physical-device startup trade-off, preview hosting and recovery, Lighthouse baseline and deferred route decisions. No new software was installed.