# Phase 2B local regression results

Chrome 159.0.8154.110 on Windows, December 19. Candidate QA used 1440×900, 768×1024, 390×844 and 320×568. [Raw QA records](evidence/qa-2026-12-19T00-18-11-996Z/runs.json).

| Feature | Result | Evidence and scope |
|---|---|---|
| Ask DELLA FAQ, contextual choices and knowledge | PASSED | 11,616 assertions each at 1440 and 390 with zero failures. Typing and Yes/No UI appeared at all four widths. |
| Randomized indicator timing | PARTIALLY VERIFIED | Visibility checked. Delay distribution untested. |
| English, Spanish, German, Filipino | PASSED | [Language fixture](evidence/language-2026-12-19T00-22-03-302Z/runs.json) 80,055 checks and no failures. Combined total 103,287. |
| Navigation, language selectors, persistence and slider | PASSED | [Four widths](evidence/nav-2026-12-19T00-23-47-923Z/runs.json) and QA. Spanish persisted on the tested navigation. |
| Search | PASSED | TSPS link and close state verified at four widths. |
| Multilingual search relevance | PARTIALLY VERIFIED | No exhaustive language-by-language ranking test. |
| Intro, hero and transitions | PARTIALLY VERIFIED | Normal QA showed playback and animations. Constrained startup varied. |
| Posters and product autoplay | PASSED | All 32 product/width combinations advanced after scroll and decoded 1280×720 posters. |
| Initial startup consistency | FAILED | Two of 162 main traces lacked a playing event at cutoff. Five subsequent normal mobile TSPS starts succeeded. See [investigation](MEDIA_LOADING_INVESTIGATION.md). |
| Media MIME, range, seeking and loop | PASSED | [All 14 local MP4s](evidence/complete-2026-12-19T00-21-14-139Z/runs.json) returned video/mp4 and 206 with 100 bytes for bytes=100-199. Chrome decoded 1280×720, sought near start, middle and end, and looped. |
| Single-player playback | PASSED | [One clip at a time](evidence/complete-2026-12-19T00-23-50-212Z/runs.json). New hero dropped 0/240 at each width. Original dropped 1/240 desktop and 0/240 mobile. Mobile DFHS and TSPS derivatives dropped 0/361 each. Other QA ran concurrently. Six-player stress results are separate. |
| Responsive media and engagement gallery | PASSED | [16 density checks](evidence/density-2026-12-19T00-24-37-066Z/runs.json) including 2× and 3× mobile found no broken images or overflow. Quartermaster gallery advanced across widths. |
| Product galleries, footer and contact | PARTIALLY VERIFIED | Sampled images, footer links, telephone and email destinations. No external calls, submissions or exhaustive gallery sequence. |
| Console and requests | PASSED | Candidate QA recorded zero console/runtime errors, failed local requests or external failures. Detailed benchmarks separately count cancellations and incomplete requests. |
| Offline service worker | PARTIALLY VERIFIED | [Smoke test](evidence/smoke-2026-12-19T00-24-17-127Z/runs.json) loaded cached TSPS offline with a worker. Full offline video availability and live upgrades unverified. |
| Real devices, other browser engines, production MIME, Lighthouse | NOT VERIFIED | Follow the [checklist](OUTSTANDING_REQUIREMENTS.md). |
| Poseidon and GunFlash | INTENTIONALLY DEFERRED | No changes. The original 67 errors remain release blockers. |