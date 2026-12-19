# Local performance • 19 December 2026
284 Chrome 159.0.8154.110 navigations. [PERFORMANCE.csv](PERFORMANCE.csv) gives medians, minima and maxima per condition. Times in ms, traffic in encoded bytes including response overhead, CLS unitless. Empty fields are unavailable. Original is the Phase 2B snapshot without local enforcement. Before is a fresh Phase 4 baseline on the Phase 3 candidate with local enforcement. Dev and after are readable Phase 4 and its generated candidate under enforcement.

## Main cold homepage series
|Metric|3 desktop|4 desktop|3 mobile|4 mobile|
|---|---:|---:|---:|---:|
|Script bytes|449458|345434|449458|345434|
|Stylesheet bytes|92810|60527|92855|60551|
|Font bytes|478963|478963|478999|478999|
|Total bytes|5651448|5515094|5651499|5515136|
|Requests|56|55|56|55|
|Script duration|46.3|51.5|44.7|55.6|
|V8 compile|0.8|0.7|0.7|0.7|
|Long tasks / total ms|1 / 61|2 / 125|0 / 0|2 / 107|
|FCP|420|428|372|444|
|LCP|584|676|540|672|
|CLS|0.006|0.002|0|0|
|Translation ready|513.4|527.1|443.8|596.7|

Normal mobile homepage JS transfer fell 23.1%, CSS 34.8% and total 2.4%. Media still dominates. Readable desktop/mobile cold LCP was 992/640 and 2B was 1344/688. Some main runs overlapped QA and build work. Mobile constrained cold FCP fell 2100 to 1928, LCP 4016 to 3848, script 371.4 to 315.6. LCP elements varied between logo, card and video. These short windows include partial media traffic.

## Sequential homepage repeat after QA
|Version|Desktop cold LCP (range)|Desktop warm|Mobile cold LCP (range)|Mobile warm|
|---|---:|---:|---:|---:|
|2B|524 (508–768)|568|480 (464–500)|440|
|3|524 (512–752)|584|484 (456–508)|492|
|4|520 (476–824)|496|528 (428–564)|480|

The historic 372 to 488 mobile increase was not consistently reproduced. The separate 2B to 3 comparison here was +4 ms. The Phase 4 cold mobile increase narrowed from 132 to 44 ms versus Phase 3. Warm mobile improved 12 ms. Normal main LCP was the hero video. Repeat mobile script time rose 40.8 to 45.6 ms despite fewer bytes. Ranges overlap, no timing trace isolates security, script, rendering or decoding as the cause. Keep the cold mobile risk open. No security rollback justified.

## Protocol
Use tools/phase01.ps1 browser in a fresh PowerShell environment with DELLA_PHASE_B=1, DELLA_FOUR set to original, before, dev or after, DELLA_CANDIDATE=1 for after only, DELLA_SECURITY=enforce except original. Set DELLA_MEDIA_RUN to lab for main visits, profile for instrumented interactions and recheck for homepage repeats. Retain frozen candidates and verify latest candidate identity first. Run tools/phase04/report.cjs with the same Node 24 runtime at project root after all stages finish. Evidence timestamps are UTC.

Three desktop 1440 × 900 and mobile 390 × 844 visits per normal condition, warm homepage immediately after cold. Before and after also sample 768 × 1024 and 320 × 568 once and three constrained 390 trials on Home and TSPS (4× CPU, 80 ms latency, 750000/250000 bytes/s down/up). Other visits unthrottled. HTTP cache cleared for cold, worker bypassed for lab, local uncompressed assets. Observe roughly 2 seconds or 5 constrained. See CSV for sectors, tiers, DFHS, TSPS, engagement gallery and About. No failed resource or positive overflow recorded in these visits. CDP counters are approximate. Compile duration excludes some parsing. Long tasks are not TBT. No Lighthouse, real-user INP or field data available.