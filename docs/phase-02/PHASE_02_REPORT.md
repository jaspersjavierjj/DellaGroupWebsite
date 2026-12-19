# DELLAGROUP • Phase 2 • 18 December 2026

## A. Executive summary

**PARTIALLY COMPLETED.** The local media changes are implemented. The hero source decision and device review remain open. The deployment candidate fell from 166,875,925 to 121,211,002 bytes, saving **45,664,923 bytes (27.36%)**. Retaining originals added 55,513,989 bytes of derivatives to development storage, before tools and evidence. The [checkpoint](BACKUP_AND_RECOVERY.md) covers 313,110,281 bytes of pre-change working files. These totals measure different scopes.

The [inventory](MEDIA_INVENTORY.csv) includes 388 original candidate images, ten videos and one alternate hero, plus 38 derivatives. Of those originals, 19 images and nine videos received delivery variants. The [20 largest mapped assets](TOP_20_ACTIVE.csv) remain candidates for future review.

## B. Image optimization comparison

[Per-file comparison](IMAGE_OPTIMIZATION_REPORT.md) lists formats, dimensions, paths, bytes, reductions, quality samples and use. Ten photos now have full and 768-pixel WebP versions. Eight home and Defense images gained smaller variants. EHRT uses a genuine WebP conversion. The 29 outputs total 6,871,020 bytes against 23,141,684 bytes retired from the package, saving 16,270,664 bytes. Eight high-density originals remain selectable. See [responsive delivery](RESPONSIVE_MEDIA_REPORT.md).

## C. Video optimization comparison

[Per-video comparison](VIDEO_OPTIMIZATION_REPORT.md) covers nine replacements, from 78,040,776 to 48,642,969 bytes, saving 29,397,807. Eight product encodes preserve dimensions, cadence and frame count. Only the muted, decorative Tier 3 drone lost unused audio. Its picture stream is unchanged.

| Homepage MP4 | Bytes | kbps | Fast start | Decision |
|---|---:|---:|---|---|
| DellaGroup_Corporation.mp4 | 4353246 | 3483 | yes | active |
| DellaGroup_Corporation(1).mp4 | 2162398 | 1730 | no | held for approval |

Both have 1280×720 16:9 AVC High 3.1, AAC, 240 frames at 24 fps and a 10-second video track. The alternate is 50.3% smaller and matched production in Phase 1B. Its darker detail looked softer in four matched samples (about 35 dB). The original remains active pending confirmation. No paired real-device smoothness claim.

## D. Page performance comparison

[All 11 pages and conditions](BEFORE_AFTER_PERFORMANCE.md) and [metric deltas](PERFORMANCE.csv) give initial and exercised transfers, requests, FCP, LCP candidates, CLS and startup. Normal cold desktop and mobile medians showed the following.

| Page | Desktop initial bytes saved | Mobile initial bytes saved |
|---|---:|---:|
| Army Quartermaster gallery | 76.5% | 89.0% |
| Defense | 18.3% | 18.2% |
| Home | 5.6% | 5.6% |
| TSPS | 32.6% | −92.4% |
| DFHS | −55.4% | −55.4% |

TSPS mobile used 32.3% fewer bytes after scroll. DFHS still transferred more in that short window. Chrome read partial ranges of the old clip and could fetch the full smaller fast-start version earlier. [Full playback](REGRESSION_TEST_RESULTS.md) used fewer bytes for both clips. Short visits can cost more.

Normal cold homepage LCP rose from 804 to 916 ms desktop and 628 to 688 ms mobile. Warm homepage bytes barely changed. On the constrained mobile profile home LCP fell from 4,376 to 2,868 ms and TSPS from 2,616 to 2,176 ms. TSPS played within the observation window in three optimized runs and zero original runs. Optimized median startup was 5,604 ms. There is no original startup median for that condition. Unchanged pages also varied. Three samples cannot establish causality. Lighthouse, TBT and field INP remain unavailable.

## E. Visual quality verification

[Visual comparisons](VISUAL_QUALITY_COMPARISON.md) include original and updated screenshots, frame proofs, rejected downscaling and sampling limits. Reviewed outputs preserved proportions and key details. Physical-device approval remains open.

## F. File modification summary

- Modified index.html and pages/Defense.html for responsive slots, assets/js/big_one.js for photo selection and pages/EHRT.html for cone.webp.
- Updated video references in pages/Dfhs.html, Dfsu.html, Ifus.html, Mpps.html, Ofrs.html (RTE), Piac.html, Rdss.html, Tsps.html and Tier3.html. The image and video tables enumerate all 38 created media files and their preserved sources.
- Modified .gitignore and tools/phase01/policy.cjs for private evidence, browser.cjs for local tests, candidate.cjs for cone recognition and public.txt for exact delivery paths. [Release comparison](DEPLOYMENT_VALIDATION_RESULTS.md) records the exclusions and counts.
- Added tools/phase02/ modules bench.cjs, density.cjs, encode.cjs, images.cjs, inspect.cjs, inventory.cjs, layout.cjs, mp4.cjs, playback.cjs and report.cjs. These are local evidence tools tied to the dated candidates. The MP4 tooling targets the inspected source tracks only.
- Created this report and the linked Markdown and CSV files in docs/phase-02, ignored evidence folders with runs, proofs and screenshots, [change map](evidence/changes.json) and local candidate manifests. No original assets were deleted. No deferred product files, CSS, service worker, translations or assistant logic changed.

## G. Regression testing

[Detailed results](REGRESSION_TEST_RESULTS.md) record 103,287 passed assertions, playback, visual checks, limitations and initial-load regressions.

## H. Readiness assessment

| Area | Decision |
|---|---|
| Local development | Ready with known deferred routes |
| Media implementation | Applied locally, hero and device review pending |
| Package validation | BLOCKED by the same 67 errors and one separate duplicate warning |
| Production | Not ready. No promotion or deployment |
| Phase 3 | Awaiting explicit approval. No security changes made |

## I. Outstanding concerns

Follow the [prioritized checklist](OUTSTANDING_REQUIREMENTS.md) for visual sign-off, hosting recovery, byte ranges, device testing, optional tooling and release gates.
