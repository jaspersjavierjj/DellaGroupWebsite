# Loading investigation

## DFHS and TSPS

Phase 2A reported 55.4% more initial DFHS bytes on desktop and mobile, and 92.4% more initial TSPS bytes on mobile. The exact percentages vary between sessions. The [1B trace](evidence/trace1-2026-12-18T05-57-09-877Z/runs.json) shows why.

- The original AVC tracks have sync frames 0 and 250 and tail metadata. Chrome started bytes=0-, cancelled, requested bytes=8781824- for DFHS or bytes=12746752- for TSPS, then sometimes resumed elsewhere. In desktop trial 2 DFHS resumed at 851968 and TSPS at 3145728. All 36 original product navigations recorded a media cancellation. Desktop DFHS ranged from 2.70 to 8.81 MB of initial video transfer. The browser sometimes stopped after reading only part of the file.
- [2A](evidence/traceA-2026-12-19T00-07-58-180Z/runs.json) and [2B](evidence/traceB-2026-12-19T00-12-58-831Z/runs.json) have front-loaded indexes and sync frames every 48 frames. Each recorded one MP4 request per navigation and no cancelled MP4 requests. Responses included 206 bytes 0-5424678/5424679 for DFHS and 0-7787551/7787552 for TSPS. No second desktop or mobile video source appeared. An open range can fetch the entire file.
- The original and 2A product HTML requested autoplay and auto preload. Only one static source was present. The separate performance.js visibility helper was not loaded on the two tested pages. Native muted autoplay did not advance the mobile playback clock before scroll, even after buffering the clip. The service worker was bypassed. Its cacheable destination list covers styles, scripts, images and fonts. It cannot explain these bypassed traces.
- At 1440×900 the product video began around y=899 and playback advanced before scrolling. Retaining that behavior preserves desktop startup, including buffering ahead of the clock. Some desktop short visits still incur more transfer than 1B. A smaller file alone cannot guarantee fewer bytes before exit.
- At 390×844 the eight product videos began near y=894–899. The [2A survey](evidence/traceA-2026-12-18T05-56-12-313Z/runs.json) recorded roughly 4.25–7.79 MB of MP4 traffic each with no playback. The [2B survey](evidence/traceB-2026-12-18T05-57-52-299Z/runs.json) found zero for all eight. Tier 3 was visible at y=490 and playing. It stayed unchanged.

The correction applies only to marked DFHS, DFSU, IFUS, MPPS, OFRS, PIAC, RDSS and TSPS videos. They retain the same source and WebP poster with preload none. The existing common.js now enables autoplay, buffering and muted playback on first intersection. It disconnects after activation. Without IntersectionObserver it starts immediately. It uses no timer or benchmark detection. If JavaScript is unavailable or autoplay is blocked, automatic start is not guaranteed. The hero and Tier 3 remain independent.

## Mobile trade-off

All 24 Phase 2B product navigations at 390 px, including warm and constrained visits, deferred the MP4 request until scroll. In normal cold tests DFHS went from 6,345,468 to 921,318 initial bytes and TSPS from 10,042,371 to 2,255,582. Warm medians fell from 5,267,947 to 25,105 and 7,816,375 to 28,861 respectively. These are savings for short visits. Viewers who scroll still need the clip.

In the constrained cold trials TSPS first playing medians were 11,729 / 5,320 / 5,334 ms across 1B / 2A / 2B. The counts playing by eight seconds were 0/3, 3/3 and 3/3. DFHS changed from 5,093 to 5,373 ms in 2B. The cost of waiting until intersection is real. The first normal mobile cold TSPS run started its request at 2,052 ms, but had no response by 3,313 ms. The other two began playing about 25 and 37 ms after the snapshot. The original miss stays in the table.

A scroll can change the largest painted element. For example, constrained TSPS initial LCP improved from 2,360 to 2,100 ms but the end candidate rose to 5,284 ms when the video entered view. The end observation includes synthetic scrolling and should not be treated as an independent field LCP.

## Homepage

The actual LCP candidate was usually video.hero-video, with the central logo, solutions image or no entry yet in some observations. The primary posterless video starts in markup with native autoplay and auto preload. No competing hero preload or desktop/mobile MP4 pair was found. The same CSS, introduction, image selection and animation sequence remain in place from 2A. First loadeddata and first playing events include fetching, scheduling and decode. They do not isolate decoder CPU time.

Normal desktop medians rose 744 → 804 → 888 ms. The full 2A range was 740–2,072 and 2B 700–1,920. Mobile medians went 552 → 680 → 504 ms. The 2B mobile range was 308–1,736. These overlapping distributions do not establish a single cause for the historic increase. Constrained initial readings varied by candidate. The median latest observed constrained value fell 4,788 → 4,444 ms, while the initial median rose 3,804 → 4,168 ms. One 2B cold visit had all video bytes by 10,721 ms but no first playing event by 12,722 ms. Other cold starts were 6,155 and 6,304 ms. Further physical testing is warranted. No content was hidden or rescheduled for these measurements.

Aggregate recorded cancellations across all resource types were 36 / 101 / 120. The latter two sets had zero MP4 cancellations. The main trace keeps detailed events only for video, so attribution of all other cancellations is unresolved. No non-cancelled request failures were recorded in the 162 runs.

## Separate follow-up trials on December 19

These checks overlapped regression QA and are kept separate from the primary medians. Each [2A](evidence/traceA-2026-12-19T00-18-35-372Z/runs.json) and [2B](evidence/traceB-2026-12-19T00-19-05-352Z/runs.json) TSPS retest used five normal cold mobile visits with the same 2 s initial interval and 3 s after scroll. All five started in both states. The interval from the pre-scroll snapshot to first playing rose from 15 ms (5–44) to 101 ms (79–134). Initial MP4 transfer fell from 7,787,808 bytes to zero in each pair.

The additional cold homepage trials used three observations per width without the extended post-scroll wait. Each cell shows median LCP in ms [min–max].

| Width | [1B](evidence/trace1-2026-12-19T00-19-35-924Z/runs.json) | [2A](evidence/traceA-2026-12-19T00-20-12-126Z/runs.json) | [2B](evidence/traceB-2026-12-19T00-20-43-587Z/runs.json) |
|---|---:|---:|---:|
| 1440 | 896 [824–1784] | 844 [804–1496] | 824 [644–1248] |
| 768 | 636 [608–784] | 628 [612–760] | 604 [592–736] |
| 390 | 704 [680–756] | 668 [656–716] | 680 [664–684] |
| 320 | 696 [608–752] | 624 [464–700] | 640 [568–696] |

The hero video was LCP in 34 of 36 observations. The center logo was recorded once each at 320 in 2A and 2B. The desktop direction reversed in the repeats, so a reproducible desktop timing gain or loss is unproven. The extra responsive image traces show cancelled speculative requests, for example industrial2-1024.webp and Defense2-768.webp with zero recorded body events in 2B desktop trial 2. No repeated positive completed transfers of the same image were found in these 36 observations. This does not rule out partial transfers or prove every cancelled request is free.