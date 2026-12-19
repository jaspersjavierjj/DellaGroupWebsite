# Matched browser measurements

Local Windows Chrome 159.0.8154.110, 18 December 2026. Desktop 1440×900, tablet 768×1024, mobile 390×844 and small 320×568 at DPR 1. Desktop and 390 have three runs each. Tablet and small use single observations. Values are independent medians per matching condition. Each cell reads before → after. Positive savings mean fewer bytes or less time. See [all metrics](PERFORMANCE.csv) for per-type bytes, time changes, playback and counts.

Each stage covered 102 navigations in one new isolated profile, same page order and Chrome harness. HTTP loopback preview with byte ranges, no production compression, worker bypass, HTTP cache cleared before each cold load. Warm home follows cold with max-age 600 for preview assets. Normal conditions have no added throttling. Constrained runs used 80 ms latency, 750,000 bytes/s down, 250,000 up and 4× CPU slowdown. Other diagnostic processes overlapped both sets and external fonts used live connections. No real device or field performance claim.

Initial window ends 2 s after navigation command returns (5 s constrained). FCP, last observed LCP candidate and session-window CLS use that cutoff. Then the harness scrolls video or article gallery into view and samples again after 1.1 s (3 s constrained). Exercise bytes include initial bytes. They are not necessarily a complete video transfer. CDP counts HTTP starts including cache hits. Completed encoded bytes and partial data events approximate transfer. Startup is the first playing event from navigation start, including scroll wait. Missing metrics are not zero. Lighthouse, TBT and field INP were unavailable. No page or configuration was discarded. The final cone-only correction was on EHRT outside this timed set.

## 1440×900 normal cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 504 → 600 | 804 → 916 | 0.0057 → 0.0057 | 46 → 56 | 7877488 → 7436060 | 5.6% | 7877488 → 7436060 | 5.6% | 720 → 928 |

## 1440×900 normal warm

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 504 → 612 | 740 → 844 | 0.0017 → 0.0020 | 45 → 55 | 4391497 → 4392660 | -0.0% | 4391497 → 4392660 | -0.0% | 701 → 806 |

## 1440×900 normal cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| About | 368 → 400 | 368 → 400 | 0.0142 → 0.0142 | 32 → 32 | 809620 → 809596 | 0.0% | 809620 → 809596 | 0.0% | — → — |
| Industrial | 476 → 472 | 508 → 564 | 0.0015 → 0.0015 | 44 → 44 | 2493325 → 2493325 | 0.0% | 2493325 → 2493325 | 0.0% | — → — |
| Healthcare | 436 → 508 | 484 → 508 | 0.0242 → 0.0242 | 48 → 48 | 1230440 → 1457448 | -18.4% | 1230440 → 1457448 | -18.4% | — → — |
| Infrastructure | 376 → 432 | 420 → 492 | 0.0152 → 0.0122 | 43 → 43 | 1741939 → 1856662 | -6.6% | 1741939 → 1856662 | -6.6% | — → — |
| Defense | 600 → 432 | 600 → 516 | 0.0016 → 0.0016 | 42 → 48 | 2604774 → 2128138 | 18.3% | 2604774 → 2128138 | 18.3% | — → — |
| Tsps | 468 → 532 | 468 → 532 | 0.0155 → 0.0155 | 45 → 43 | 14900060 → 10042371 | 32.6% | 14900060 → 10042371 | 32.6% | 703 → 765 |
| Contact | 332 → 408 | 332 → 408 | 0.0108 → 0.0108 | 32 → 32 | 802873 → 802873 | 0.0% | 802873 → 802873 | 0.0% | — → — |
| Big_One | 384 → 468 | 384 → 468 | 0.0664 → 0.0664 | 50 → 50 | 24315195 → 5710903 | 76.5% | 24315195 → 5710903 | 76.5% | — → — |
| Dfhs | 528 → 484 | 528 → 484 | 0.0139 → 0.0043 | 37 → 36 | 4082070 → 6345548 | -55.4% | 4082070 → 6345548 | -55.4% | 723 → 662 |
| Tier3 | 360 → 420 | 360 → 420 | 0.0093 → 0.0030 | 41 → 41 | 3741668 → 3586450 | 4.1% | 3741668 → 3586450 | 4.1% | 509 → 565 |

## 390×844 normal cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 416 → 524 | 628 → 688 | 0.0000 → 0.0000 | 46 → 56 | 7877458 → 7436029 | 5.6% | 7877458 → 7436029 | 5.6% | 612 → 717 |

## 390×844 normal warm

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 424 → 432 | 704 → 664 | 0.0000 → 0.0000 | 45 → 55 | 4391497 → 4392660 | -0.0% | 4391497 → 4392660 | -0.0% | 643 → 650 |

## 390×844 normal cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| About | 368 → 436 | 368 → 436 | 0.0000 → 0.0000 | 32 → 32 | 809596 → 809597 | -0.0% | 809596 → 809597 | -0.0% | — → — |
| Industrial | 416 → 588 | 416 → 588 | 0.0000 → 0.0000 | 43 → 43 | 2478926 → 2478926 | 0.0% | 2478926 → 2478926 | 0.0% | — → — |
| Healthcare | 360 → 412 | 360 → 412 | 0.0000 → 0.0000 | 40 → 40 | 1752468 → 1752478 | -0.0% | 1752468 → 1752478 | -0.0% | — → — |
| Infrastructure | 388 → 420 | 388 → 420 | 0.0000 → 0.0000 | 38 → 38 | 2115611 → 2115607 | 0.0% | 2115611 → 2115607 | 0.0% | — → — |
| Defense | 384 → 400 | 384 → 400 | 0.0000 → 0.0000 | 41 → 47 | 2620172 → 2143527 | 18.2% | 2620172 → 2143527 | 18.2% | — → — |
| Tsps | 476 → 584 | 476 → 584 | 0.0000 → 0.0000 | 44 → 43 | 5218717 → 10042371 | -92.4% | 14834524 → 10042371 | 32.3% | 2027 → 2043 |
| Contact | 340 → 388 | 340 → 388 | 0.0000 → 0.0000 | 32 → 32 | 802860 → 802860 | 0.0% | 802860 → 802860 | 0.0% | — → — |
| Big_One | 448 → 404 | 808 → 568 | 0.0000 → 0.0000 | 50 → 50 | 24315185 → 2668435 | 89.0% | 24315185 → 2668435 | 89.0% | — → — |
| Dfhs | 412 → 464 | 412 → 464 | 0.0000 → 0.0000 | 37 → 36 | 4082093 → 6345280 | -55.4% | 4082093 → 6345280 | -55.4% | 2026 → 2044 |
| Tier3 | 372 → 368 | 372 → 368 | 0.0000 → 0.0000 | 41 → 41 | 3741610 → 3586389 | 4.1% | 3741610 → 3586389 | 4.1% | 568 → 595 |

## 390×844 constrained cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 2432 → 2100 | 4376 → 2868 | 0.0006 → 0.0006 | 57 → 57 | 2595618 → 2638272 | -1.6% | 5249796 → 5091890 | 3.0% | 7178 → 7104 |
| Tsps | 2616 → 2176 | 2616 → 2176 | 0.0006 → 0.0006 | 54 → 53 | 2713476 → 2747889 | -1.3% | 4955586 → 4964107 | -0.2% | — → 5604 |

## 768×1024 normal cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 528 → 380 | 792 → 628 | 0.0000 → 0.0000 | 46 → 56 | 7877458 → 7587597 | 3.7% | 7877458 → 7587597 | 3.7% | 772 → 643 |

## 768×1024 normal warm

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 336 → 584 | 484 → 816 | 0.0000 → 0.0000 | 45 → 55 | 4391497 → 4392660 | -0.0% | 4391497 → 4392660 | -0.0% | 465 → 784 |

## 768×1024 normal cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| About | 364 → 392 | 364 → 392 | 0.0000 → 0.0000 | 32 → 32 | 809597 → 809596 | 0.0% | 809597 → 809596 | 0.0% | — → — |
| Industrial | 432 → 508 | 432 → 508 | 0.0000 → 0.0000 | 43 → 43 | 2478908 → 2478926 | -0.0% | 2478908 → 2478926 | -0.0% | — → — |
| Healthcare | 268 → 476 | 268 → 476 | 0.0000 → 0.0000 | 40 → 40 | 1752476 → 1752468 | 0.0% | 1752476 → 1752468 | 0.0% | — → — |
| Infrastructure | 368 → 428 | 368 → 428 | 0.0000 → 0.0000 | 38 → 38 | 2115600 → 2115588 | 0.0% | 2115600 → 2115588 | 0.0% | — → — |
| Defense | 400 → 328 | 400 → 328 | 0.0000 → 0.0000 | 41 → 47 | 2620192 → 2620907 | -0.0% | 2620192 → 2620907 | -0.0% | — → — |
| Tsps | 672 → 364 | 672 → 364 | 0.0000 → 0.0000 | 44 → 43 | 5284271 → 10042371 | -90.0% | 14900078 → 10042371 | 32.6% | 2062 → 2016 |
| Contact | 468 → 280 | 468 → 280 | 0.0000 → 0.0000 | 32 → 32 | 802881 → 802860 | 0.0% | 802881 → 802860 | 0.0% | — → — |
| Big_One | 404 → 296 | 836 → 680 | 0.0000 → 0.0000 | 50 → 50 | 24315203 → 2668412 | 89.0% | 24315203 → 2668412 | 89.0% | — → — |
| Dfhs | 472 → 496 | 472 → 496 | 0.0000 → 0.0000 | 37 → 36 | 3557806 → 6345212 | -78.3% | 3557806 → 6345212 | -78.3% | 2024 → 2030 |
| Tier3 | 340 → 420 | 604 → 756 | 0.0000 → 0.0000 | 41 → 41 | 3741616 → 3586366 | 4.1% | 3741616 → 3586366 | 4.1% | 583 → 718 |

## 320×568 normal cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 560 → 484 | 696 → 716 | 0.0000 → 0.0000 | 46 → 56 | 7877492 → 7436030 | 5.6% | 7877492 → 7436030 | 5.6% | 668 → 642 |

## 320×568 normal warm

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| Home | 428 → 476 | 596 → 624 | 0.0000 → 0.0000 | 45 → 55 | 4391497 → 4392660 | -0.0% | 4391497 → 4392660 | -0.0% | 541 → 571 |

## 320×568 normal cold

| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |
|---|---|---|---|---|---|---|---|---|---|
| About | 324 → 340 | 324 → 340 | 0.0000 → 0.0000 | 32 → 32 | 809626 → 809601 | 0.0% | 809626 → 809601 | 0.0% | — → — |
| Industrial | 408 → 428 | 408 → 428 | 0.0000 → 0.0000 | 43 → 43 | 2478945 → 2478911 | 0.0% | 2478945 → 2478911 | 0.0% | — → — |
| Healthcare | 344 → 456 | 344 → 456 | 0.0000 → 0.0000 | 40 → 40 | 1752509 → 1752480 | 0.0% | 1752509 → 1752480 | 0.0% | — → — |
| Infrastructure | 388 → 444 | 388 → 444 | 0.0000 → 0.0000 | 38 → 38 | 2115633 → 2115606 | 0.0% | 2115633 → 2115606 | 0.0% | — → — |
| Defense | 452 → 356 | 452 → 356 | 0.0000 → 0.0000 | 41 → 47 | 2620234 → 2143561 | 18.2% | 2620234 → 2143561 | 18.2% | — → — |
| Tsps | 436 → 432 | 436 → 432 | 0.0000 → 0.0000 | 44 → 43 | 4956914 → 10042412 | -102.6% | 14572721 → 10042412 | 31.1% | 2013 → 2100 |
| Contact | 424 → 308 | 424 → 308 | 0.0000 → 0.0000 | 32 → 32 | 802923 → 802902 | 0.0% | 802923 → 802902 | 0.0% | — → — |
| Big_One | 344 → 432 | 344 → 432 | 0.0000 → 0.0000 | 50 → 50 | 24315248 → 2668460 | 89.0% | 24315248 → 2668460 | 89.0% | — → — |
| Dfhs | 536 → 384 | 536 → 384 | 0.0000 → 0.0000 | 37 → 36 | 4213226 → 6163477 | -46.3% | 4213226 → 6163477 | -46.3% | 2022 → 2165 |
| Tier3 | 316 → 356 | 316 → 356 | 0.0000 → 0.0000 | 41 → 41 | 3741676 → 3586437 | 4.1% | 3741676 → 3586437 | 4.1% | 462 → 550 |
