# Local regression results • Chrome 159

The [QA run](evidence/qa-2026-12-18T05-31-14-440Z/runs.json) used the optimized candidate before the final EHRT cone correction. Follow-up density checks covered the corrected asset. Desktop 1440×900, tablet 768×1024, mobile 390×844 and small mobile 320×568 were simulated on Windows.

| Coverage | Result | Evidence or limit |
|---|---|---|
| Ask DELLA FAQ, knowledge and contextual choices | PASSED | 11,616 assertions each at 1440 and 390. Typing indicator and Yes/No controls appeared. |
| Typing randomness | PARTIALLY VERIFIED | Appearance observed. Distribution of delays untested. |
| English, Spanish, German, Filipino | PASSED | [Multilingual suite](evidence/language-2026-12-18T05-32-37-042Z/runs.json) 80,055 checks with zero failures. Spanish persisted across navigation. |
| Desktop and mobile navigation, language menu and home slider | PASSED | [Navigation](evidence/nav-2026-12-18T05-36-53-803Z/runs.json) and QA across four widths. |
| Website search | PASSED | TSPS destination resolved. |
| Multilingual search relevance | PARTIALLY VERIFIED | Language and search functionality sampled. No exhaustive translated ranking review. |
| Homepage intro, animations and background media | PARTIALLY VERIFIED | Hero played and slider changed. No timing or color certification for every transition. |
| Posters and product video | PASSED | 32 of 32 product and viewport combinations decoded posters and advanced after scroll. Indexed seeks succeeded locally. |
| Engagement gallery, responsive variants | PASSED | Gallery advance and [density checks](evidence/density-2026-12-18T05-36-34-635Z/runs.json). |
| Individual galleries, contact and footer | PARTIALLY VERIFIED | Sampled imagery, footer and contact destinations including two phone and five email links. No form submission or exhaustive click-through. |
| Existing service worker | PARTIALLY VERIFIED | [Smoke test](evidence/smoke-2026-12-18T05-37-11-309Z/runs.json) included cached TSPS offline. Upgrade from live cache untested. |
| Network, console, overflow and decoding | PASSED | No recorded QA errors or failed requests. No horizontal overflow in measured pages. CLS varied by run. |
| All pages faster on initial load | FAILED | Initial DFHS and mobile TSPS bytes increased. Normal home timing also worsened. |
| Physical mobile devices, Safari, hosting MIME and range delivery | NOT VERIFIED | Local Chrome only. |
| Poseidon and GunFlash | INTENTIONALLY DEFERRED | 67 blocking references remain. |

Combined automated assistant and translation suites passed 103,287 checks. The two benchmark sets add 204 navigation samples, tracked separately.

## Full playback supplement

[Playback data](evidence/playback-2026-12-18T05-39-14-190Z/runs.json) exercised both versions of DFHS and TSPS simultaneously to ended in three trials per viewport. The table shows median video-only Resource Timing transfer bytes. Overlapping byte ranges, headers and cancelled requests can differ from exact file bytes. These are isolated clip tests without the page UI.

| Video | Desktop before → after | Mobile before → after |
|---|---:|---:|
| DFHS | 8,682,758 → 5,424,979 | 8,682,758 → 5,424,979 |
| TSPS | 12,711,154 → 7,787,852 | 12,449,010 → 7,787,852 |

All 24 plays finished. During concurrent decoding Chrome reported six dropped frames on originals and ten on derivatives in aggregate. These counts warrant a single-stream physical-device check. They cannot establish a visible change under normal playback.
