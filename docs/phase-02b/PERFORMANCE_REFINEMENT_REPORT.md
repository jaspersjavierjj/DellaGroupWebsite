# Measurement protocol and interpretation

Chrome 159.0.8154.110 on Windows with isolated local HTTP previews supporting byte ranges. Phase 1B ran December 18. The interruption separated it from Phase 2A and 2B on December 19. Each state uses its own candidate, profile and identical harness. External font timing, machine load, browser startup and date vary. Compare like profiles and caches. No production or field claims.

Each stage uses 54 navigations. Home, DFHS and TSPS each ran three times cold and three times warm per profile. Desktop is 1440×900. Mobile is 390×844. Both are DPR 1. Limited mobile uses the same viewport with 80 ms latency, 750,000 bytes/s down, 250,000 up and 4× CPU slowdown. Normal has no added throttling. Clear HTTP cache before each cold navigation. Warm follows the paired cold visit, possibly with incomplete ranges. Assets have 600 s freshness. HTML revalidates. Service workers are bypassed during timing.

- domBytes estimates bytes through DOMContentLoaded end. lcpBytes estimates bytes through the LCP candidate observed before scrolling. Missing events remain blank.
- windowBytes, imageBytes and videoBytes use a fixed 2 s cutoff (5 s limited) from the document request. CDP completed encoded totals take priority, with encoded data events for unfinished requests. Headers, cancellations, browser cache and event batching limit accuracy. There is no decoded-size substitution.
- The page snapshot follows at the first available browser evaluation. Its actual time is recorded. The harness centers the video and waits 1.25 s (4.2 s limited). First playing is relative to navigation and includes any wait for scroll. End LCP is the latest candidate at that point and can differ from the earlier element. CLS here sums observed shifts without recent input through the initial snapshot. It is a lab diagnostic.
- through1sVideoBytes counts cumulative MP4 bytes through one second after first playing, including prebuffering, only if the clip clock reached one second. It is a wall-clock interval, sensitive to stalls. Full plays are measured separately. Cancellations and incomplete requests are counted at the last snapshot. A missing time is never scored as zero.
- The [results](BEFORE_AFTER_PERFORMANCE.md) show ranges and independent medians. [Raw summary](PERFORMANCE.csv) includes play progress, request counts, first data, cache and target. The all-product survey is a separate single observation per width. Lighthouse, TBT, field INP and production transfers were not measured.

To repeat from the project root use this loop only while the latest candidate is the intended 2B version. The first two roots are pinned in tools/phase01/browser.cjs. Save older evidence. Run tools/phase02/refinement.cjs with the existing Node runtime from the project root to regenerate the two tables.

```powershell
$env:DELLA_PHASE_B='1'
$env:DELLA_REFINE='1'
$env:DELLA_CANDIDATE='1'
$env:DELLA_SURVEY='0'
foreach ($mode in 'trace1','traceA','traceB') {
    $env:DELLA_MEDIA_RUN=$mode
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 browser
    if ($LASTEXITCODE) { throw $mode }
}
```

## Complete playback

[Raw seek and playback evidence](evidence/complete-2026-12-19T00-21-14-139Z/runs.json). Six muted clips ran concurrently in the local preview to ended, three trials per viewport with the browser cache disabled. Other regression work overlapped. Median Resource Timing transfer bytes including estimated response overhead appear below. A completed clip can show fewer bytes than the file length when cancelled ranges are absent from Resource Timing. Use file sizes for storage decisions.

| Width | Clip | 1B | 2A | 2B |
|---|---|---:|---:|---:|
| 1440 | Hero | 4353546 | 4353546 | 2738761 |
| 390 | Hero | 4353546 | 4353546 | 2738761 |
| 1440 | DFHS | 8617222 | 5424979 | 5424979 |
| 390 | DFHS | 8551686 | 5424979 | 5424979 |
| 1440 | TSPS | 12317938 | 7787852 | 7787852 |
| 390 | TSPS | 12383474 | 7787852 | 7787852 |

The table maps each distinct binary to its phases. Identical files share the same measurements. Original DFHS desktop ranged 8,486,150–8,617,222 and mobile 7,765,254–8,781,062. Original TSPS ranged 11,728,114–12,580,082 and 11,728,114–12,449,010. Hero and optimized product transfer counts were constant per file across these trials.

All 36 concurrent plays reached the end. Across six runs each, the original and new hero dropped 7 and 20 frames out of 1,440 each. Original and optimized DFHS dropped 7 and 17, TSPS 8 and 16 out of 2,166 per file. These are concurrent load results. They do not measure ordinary single-player smoothness.