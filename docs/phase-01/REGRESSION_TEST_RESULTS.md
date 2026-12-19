# Regression evidence

December 18, 2026. [Private run directories](evidence/) hold machine results and screenshots. Local tests use real working files on loopback with a minimal static server. It lacks production MIME overrides, compression and range support. Production interactions were limited to ordinary navigation and video viewing.

| Test | Result | Scope |
|---|---|---|
| Homepage and seven secondary pages | PASS | All returned 200 and rendered in Chrome. One mobile home still interactive at cutoff |
| Desktop navigation and Company dropdown | PASS | Local 1440 open state and company screenshot |
| Mobile menu and Company submenu | PASS | Both active on local 390 |
| Desktop language selector | PASS | Existing language.qa.js reported empty failure list |
| Mobile language selector | FAIL | 390×844 clean rerun reported list bounds. Initial shared-storage run also reported contact, English and unchanged language. Those three did not persist after isolating storage |
| Language choice and persistence | PASS | Spanish selected on mobile and carried to TSPS. Existing fixture checks reload and invalid fallback |
| Translation coverage and multilingual search | PASS | i18n fixture reported 80,055 checks and zero failures. Controlled markup without heavy media |
| Translation meaning and terminology | UNVERIFIED | Requires native speakers and product owners |
| Search open, product and abbreviation results | PASS | Fortis and TSPS returned the matching page paths locally |
| Search closing | UNVERIFIED | Close action exercised without an independent final visibility assertion |
| Ask DELLA opening, closing, FAQ, contextual knowledge, product and Contact links | PASS | Existing assistant fixture reported 11,616 checks and no failures at each of 1440 and 390 |
| Typing and Yes/No | PASS | Actual quotation query showed typing then Yes and No at all four local sizes. QA simulates timers and checks randomized delay variation, not real-time latency |
| Homepage video and animation | PASS | Local media advanced to about four seconds and an animation was active |
| Product video | UNVERIFIED | Local TSPS was paused at 0 before scrolling. Confirm playback on a range-capable staging origin after scrolling |
| Homepage slider | PASS | Next action changed slider markup at both widths |
| Product galleries, footer and animation fidelity | UNVERIFIED | Footer paths enumerated and screenshot captured. Individual destinations and gallery transitions need manual review |
| Service worker and cached fallback | PASS | Active registration locally. Offline TSPS revisit returned product title and video element with positive workerStart. Cold offline and version migration untested |
| Production multilingual parity | FAIL | Two scripts and sampled dictionaries terminate in 404 |
| Release consistency | FAIL | See latest validation.json |

## Visual references

52 PNG files across the three production samples and local smoke sessions. The first folder 2026-12-18T01-22-24-471Z includes live home, About, TSPS and video views at 1440×900 and 390×844. Local home, closed launcher, menu where applicable, language, assistant, typing and follow-up were captured at 1440×900, 390×844, 768×1024 and 320×568. Desktop includes search and footer. The 01:30:07 UTC folder adds Company states and local product. Local homepage playback was paused at one second for consistency. Live frames, transient overlays and animation timing can vary. Review screenshots visually before accepting them as golden references.

For manual comparison open the same source and viewport, wait for fonts and reveals, select English, capture the home and footer, open Company and language menus, test selector bounds in every language, search TSPS, ask quotation and capture typing and confirmation. Scroll the product video into view and check playback and gallery controls. Repeat at 1920×1080, 1366×768 and 360×800 if needed. Store references privately.

For selective local reruns set one environment variable to 1 before the browser task, then remove it from that PowerShell session. DELLA_FIXTURE runs translations, DELLA_SMOKE runs the local navigation and offline checks, DELLA_NAV runs the existing selector fixture and slider. The normal browser task also runs the assistant fixture after production sampling. Review raw failures even when the capture task exits successfully.
