# Security preview performance

Chrome 159.0.8154.110 on Windows, December 19. [Phase 2B](evidence/fixture-baseline3-2026-12-19T01-51-00-293Z/runs.json) and [Phase 3](evidence/fixture-measure3-2026-12-19T01-52-21-960Z/runs.json) used sequential cold profiles on loopback, 1440×900 and 390×844, DPR 1, three trials per cell, no added throttling and workers bypassed. The initial interval is two seconds from the document request. A snapshot precedes scrolling the clip into view and another follows after 1.25 seconds. Initial transfer estimates encoded bytes, including headers and partial CDP events. Medians below show 2B → 3. Times are ms from navigation. No failed requests in these 36 visits.

| Page and width | FCP | Initial LCP | Initial bytes | First playing |
|---|---:|---:|---:|---:|
| Home 1440 | 520 → 656 | 720 → 920 | 5641756 → 5832179 | 648 → 591 |
| DFHS 1440 | 280 → 564 | 280 → 564 | 6346253 → 6355361 | 427 → 740 |
| TSPS 1440 | 292 → 492 | 292 → 492 | 10043389 → 10053738 | 422 → 687 |
| Home 390 | 224 → 436 | 372 → 488 | 5641385 → 5651418 | 312 → 420 |
| DFHS 390 | 424 → 296 | 424 → 296 | 921341 → 930252 | 2058 → 2058 |
| TSPS 390 | 264 → 316 | 264 → 316 | 2255581 → 2265756 | 2064 → 2068 |

**Timing preservation is partially verified.** The normal mobile homepage LCP increased by 116 ms here and in the first comparison. Desktop DFHS also warrants follow-up. Top-of-page mobile product video transfer stayed zero throughout. The 2,738,461-byte hero hash did not change. Phase 3 adds no client library. Home desktop transfer varies with response completion around the cutoff. A small fixed header cost is expected, but the timing difference cannot be attributed to headers alone.

The first [baseline](evidence/fixture-baseline3-2026-12-19T01-47-51-193Z/runs.json) and [test](evidence/fixture-measure3-2026-12-19T01-49-02-241Z/runs.json) overlapped browser QA. Desktop home LCP then fell 800 → 728 and DFHS fell 572 → 488. Mobile homepage rose 576 → 692. The initial preview sent CSP with every response. The repeat scoped CSP to documents and the worker and ran without other browser suites, although a screenshot comparison overlapped part of it. The repeat desktop home LCP ranges were 472–1,584 versus 388–1,088. These small samples and session order limit causal conclusions. Repeat on staging with alternating order, network traces and physical devices before acceptance.

Homepage interaction medians below measure DOM updates after the performance snapshots, not field INP. Search waits for TSPS. Typing waits for indicator visibility, reply waits for it to clear and language waits for Spanish document and engine state.

| Width | Search | Typing | Reply | Language |
|---|---:|---:|---:|---:|
| 1440 | 2 → 2 | 9 → 9 | 2485 → 2064 | 67 → 68 |
| 390 | 1 → 2 | 9 → 9 | 2377 → 2655 | 65 → 50 |

Randomized replies are intentionally delayed. Lighthouse and field metrics remain unmeasured.