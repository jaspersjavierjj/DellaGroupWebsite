# Interactive profile
Chrome coverage instrumentation active. Medians in ms. Each homepage width used 90 input dispatches (10 queries over nine language rounds) and four assistant submissions (RDSS, yes, mission, new conversation).

|Build and width|Search|Assistant synchronous submit|Through typing completion|
|---|---:|---:|---:|
|3 at 1440|2.10|8.40|2204.60|
|4 readable at 1440|1.60|13.50|2287.15|
|4 candidate at 1440|1.55|8.95|2086.00|
|3 at 390|2.20|7.85|1835.35|
|4 readable at 390|2.00|9.50|2760.00|
|4 candidate at 390|1.80|8.75|2275.25|

Ordered result destinations and text matched Phase 3 for all 180 candidate queries, including empty results. Each width produced 67 nonempty lists. Reuse normalized fields by record identity and normalize the query once. Keep weights, filter and destination checks. The WeakMap assumes static records. Replace records if future code changes fields in place.

Assistant fallback uses a WeakMap of normalized keyword sets. The synchronous measurement includes submit handling and DOM work and misses later asynchronous processing. No measured overall assistant speedup. Keep the randomized 1.5–3 second delay, one response at a time, context and knowledge data. Completion timing includes polling and deliberate delay. See after-profile runs.

After two batches of five search open/close cycles, listeners remained 124 at both widths versus 127 before. Node counts after collection were stable within each pair (1,530 desktop and 3,028 mobile across retained documents). This short check cannot exclude leaks.