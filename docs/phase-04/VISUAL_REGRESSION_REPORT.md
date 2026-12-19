# Visual comparison
Private evidence/after-qa-*/visual.csv pairs 57 screenshots per baseline at 1440 × 900, 768 × 1024, 390 × 844 and 320 × 568. tools/phase04/visual.ps1 compares dimensions and samples every tenth pixel on each axis. A sum of RGB channel differences above 60 counts as changed.

|Baseline|Zero changed samples|Largest sampled change|
|---|---:|---|
|2B|32/57|390 Piac 6.40%|
|3|34/57|390 Tsps 8.69%|

Checked the largest Phase 3 pair visually. The TSPS paragraph and media have a small vertical offset, with corresponding content, layout and floating controls. No obvious clipping in this pair. Scroll rounding, animation and playback frame may vary. The measurement does not establish exact pixel parity. No positive document overflow in sampled lab visits. Review remaining changed samples on physical devices, particularly 390px product pages. Additional navigation, dropdown and mobile states are in after-nav and after-smoke. No design change requested or applied.