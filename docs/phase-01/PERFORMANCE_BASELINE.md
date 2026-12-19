# Browser baseline

Production only, 18 December 2026, Chrome 159.0.8154.60 headless. Three fresh profiles, each visiting eight URLs sequentially at 1440×900 then 390×844, DPR 1, no network or CPU throttling, cache disabled, service worker bypassed. Mobile viewport emulation uses the same desktop browser and network. Connections may warm within each profile. Local QA ran separately and some machine activity overlapped. The launcher does not emulate real mobile hardware.

[Per-category medians in CSV](evidence/medians.csv) include CDP Script, Stylesheet, Image, Media and Font encoded bytes for completed requests. [Raw evidence](evidence/) includes per-navigation UTC times, URLs, index.js query versions, browser dimensions and overflow observations. Three 16-row production sets start at 01:22:24, 01:25:21 and 01:26:59 UTC. The HTML hashes were sampled separately in production.json. Resource changes between runs cannot be excluded.

The fixed sample ends five seconds after the navigation command resolves. One mobile homepage was still interactive. Values below are independent medians, ordered desktop / mobile. TTFB is navigation responseStart. Timings in ms.

| Page | TTFB | FCP | LCP candidate | Requests started | Finished encoded bytes |
|---|---|---|---|---|---|
| Home | 635 / 219 | 1712 / 720 | 3692 / 2256 | 42 / 41 | 3246484 / 3137094 |
| About | 220 / 214 | 1020 / 932 | 1020 / 932 | 27 / 27 | 379239 / 379043 |
| Industrial | 216 / 227 | 1268 / 1100 | 1772 / 1588 | 39 / 38 | 2034485 / 2020063 |
| Healthcare | 220 / 215 | 804 / 676 | 1196 / 776 | 43 / 35 | 1216799 / 1284050 |
| Infrastructure | 212 / 218 | 776 / 756 | 1156 / 792 | 38 / 33 | 1400953 / 1659879 |
| Defense | 223 / 216 | 808 / 836 | 1156 / 976 | 37 / 36 | 2215818 / 2231216 |
| Tsps | 213 / 212 | 1044 / 1052 | 1044 / 1052 | 41 / 41 | 1713696 / 1713696 |
| Contact | 223 / 214 | 1304 / 1152 | 1304 / 1152 | 27 / 27 | 378521 / 378521 |

The homepage desktop LCP candidate exceeded 2500 ms. Completed homepage image bytes were about 2.45 MB and font bytes about 554 KB. Unfinished or canceled transfers and continuing video ranges are omitted. A missing completed category is recorded as zero. Do not sum independent medians or infer full page totals. ShiftSum is the raw sum of observed shifts without recent input, not windowed CLS. No final CLS, INP, field data, TBT, Speed Index or Lighthouse category scores were obtained.

## Reproduce

Run the browser task once and repeat twice with DELLA_LAB_ONLY set to 1 in the current environment. Clear that variable afterwards. Run summary to regenerate medians from the latest three comparable profiles. The compare task separately refreshes resource hashes. Use the same machine, order and idle conditions. Never mix local measurements with production.

For Lighthouse, open a clean Chrome profile without extensions, open each CSV URL and choose DevTools → Lighthouse → Navigation. Select Performance, Accessibility, Best Practices and SEO, clear storage, choose Desktop, analyze and export JSON. Repeat three times then repeat Mobile. Save under a fresh private evidence subfolder. Record Chrome and Lighthouse versions, actual CPU and network presets, emulated screen, UTC time and deployed version from each report. Report each metric's median separately. Preserve raw JSON privately. Use the [Chrome Lighthouse guide](https://developer.chrome.com/docs/lighthouse/overview) if the panel is hidden.

Targets are Performance ≥90 on each profile, LCP ≤2500 ms, CLS ≤0.1 and field INP ≤200 ms. Collect field data separately from Search Console or CrUX with URL/origin scope and observation date. Never substitute TBT for INP.
