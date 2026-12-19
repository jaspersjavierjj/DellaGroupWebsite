# Homepage hero selection

All three files are in assets/video. The AVC tracks are 1280 × 720, 16:9, High profile level 3.1, 24 fps, 240 frames and 10.000 seconds. Average container kbps uses video track time. The prior AAC-bearing containers have a small audio tail.

| Filename | Bytes | kbps | Fast start | Audio | Local Chrome review | Decision |
|---|---:|---:|---|---|---|---|
| DellaGroup_Corporation.mp4 | 4,353,246 | 3,483 | Yes | AAC | Original detail reference | Preserve privately |
| DellaGroup_Corporation(1).mp4 | 2,162,398 | 1,730 | No | AAC | Same sampled scene, softer shadows | Preserve privately |
| DellaGroup_Corporation-web.mp4 | 2,738,461 | 2,191 | Yes | None | Same sequence, good light and shadow separation at reviewed scale | Selected locally |

The original was decoded once and encoded with Chrome WebCodecs H.264 at a 2,310,000 bps target. The new file retains the original frame order, dimensions, frame rate and video duration. It has sync samples at frames 0, 48, 96, 144 and 192. The movie index precedes the payload. The existing hero has muted autoplay, looping, playsinline, aria-hidden and no user controls. Its unused audio was omitted only in the derivative. No poster, overlay, CSS or entrance animation changed.

Savings are 1,614,785 bytes (37.1%). The alternate was never used as an encoding intermediate. The [new paired frames](evidence/hero-2026-12-18T05-55-06-178Z/DellaGroup_Corporation.mp4.jpg) show original left and derivative right. Compare the [alternate pairs](../phase-02/evidence/inspect-2026-12-18T05-24-02-576Z/hero.jpg) at about 1, 3.4, 6.3 and 9 seconds. Sampled RGB PSNR versus the primary was 39.11, 38.02, 35.09, 38.83 and 38.05 dB at frames 24, 82, 151, 190 and 216. The 6.3 s region has the biggest sampled difference. Light positions, skyline and dark foreground remained consistent in the reviewed previews. The alternate looked softer. No obvious new banding or blocking appeared at preview scale. Physical display and motion review remains open.