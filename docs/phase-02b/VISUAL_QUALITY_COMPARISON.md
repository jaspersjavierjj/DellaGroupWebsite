# Visual checks

[1B captures](../phase-01b/evidence/2026-12-18T01-52-36-949Z/) • [2A captures](../phase-02/evidence/qa-2026-12-18T05-31-14-440Z/) • [2B captures](evidence/qa-2026-12-19T00-18-11-996Z/) • [Sampling table](evidence/qa-2026-12-19T00-18-11-996Z/visual.csv)

The local QA sequence captured 1440×900, 768×1024, 390×844 and 320×568. tools/phase02/visual.ps1 checked equal dimensions and sampled every tenth pixel in each direction from (2,2). Changes are summed absolute RGB differences over 60. Of 63 matches per baseline, 33 from 1B and 38 from 2A had zero samples over threshold.

The home sequence pauses and seeks to one second. The [desktop hero](evidence/qa-2026-12-19T00-18-11-996Z/local-1440-home.png) had one changed sample out of 12,960 against each baseline. Tablet had one of 7,931. Both mobile sizes had zero above threshold. The [390 px view](evidence/qa-2026-12-19T00-18-11-996Z/local-390-home.png) and [prior capture](../phase-02/evidence/qa-2026-12-18T05-31-14-440Z/local-390-home.png) retained matching navigation, skyline crop, overlay and assistant placement in visual review.

The largest sampled change was 390 px TSPS at 8.69% versus 2A and 8.75% versus 1B. [Before](../phase-02/evidence/qa-2026-12-18T05-31-14-440Z/390-Tsps.png) and [after](evidence/qa-2026-12-19T00-18-11-996Z/390-Tsps.png) show a small vertical offset around the reveal and video boundary, with the same product, text, framing and following image. The product video bytes are unchanged from 2A. The samples include reveal timing and rounding. They cannot certify absence of subtle color or motion changes.

See [matched original, alternate and derivative frames](HOMEPAGE_VIDEO_COMPARISON.md). The two original heroes, all poster files and the existing responsive image assets remain intact. No new image processing was performed.