# Functional results

[Final candidate QA](evidence/enforce-qa-2026-12-19T01-46-37-583Z/runs.json) used enforced Chrome headers on 1440×900, 768×1024, 390×844 and 320×568. No exceptions, console errors or failed internal or external requests were recorded by the QA harness. No unplanned policy reports were received. Document and worker CSP stayed the same when the preview later removed redundant CSP headers from non-document assets.

| Feature | Result | Evidence or limit |
|---|---|---|
| Ask DELLA | PASSED | 11,616 checks each on desktop and mobile, zero failures. FAQ, knowledge, typing UI and contextual Yes/No choices exercised. Delay randomness not statistically audited. |
| English, Spanish, German, Filipino | PASSED | [80,055 successful checks](evidence/fixture-language-2026-12-19T01-45-27-964Z/runs.json). Includes translated search. The independent fixture builds test frames without site CSP. |
| Site search | PASSED | TSPS destination and closing, plus input and destination checks. Search scoring unchanged. |
| Navigation and language menus | PASSED | [Four-width checks](evidence/enforce-nav-2026-12-19T01-48-37-932Z/runs.json), slider transitions and persistent Spanish. |
| Homepage video and animations | PASSED for sampled states | Intro animation presence and playback. Same video hash. |
| Product posters and playback | PASSED | 32 combinations advanced after scroll. Posters decoded at expected size. |
| Engagement gallery and responsive media | PASSED | Quartermaster advance and [16 density checks](evidence/enforce-density-2026-12-19T01-49-28-514Z/runs.json) without broken images or overflow. |
| Individual galleries, contact, footer and globe | PARTIALLY VERIFIED | Sampled images, links, contact methods and globe library. No external submission or exhaustive interaction. |
| Service worker | PARTIALLY VERIFIED | [Smoke record](evidence/enforce-smoke-2026-12-19T01-49-07-163Z/runs.json) shows cached TSPS navigation offline. Production upgrade untested. |
| Real devices and non-Chromium engines | NOT VERIFIED | Requires separate checks. |
| Deferred products | INTENTIONALLY DEFERRED | Kept excluded. |

The navigation, density and smoke sessions followed the first enforced QA in separate Chrome processes after the final build. The full candidate QA and controls used the corrected release. The automated total counts only 23,232 assistant and 80,055 language assertions. The initial failed language run and the report-only timeout are retained separately.

[Visual sampling](evidence/enforce-qa-2026-12-19T01-46-37-583Z/visual.csv) found zero above-threshold homepage samples against 2B at all four widths. Of 63 matched captures 36 had no above-threshold changes. Largest change was 8.69% for mobile TSPS. Moving video, reveal timing and rounding make the other captures unsuitable for pixel identity claims. No sampled horizontal overflow occurred.