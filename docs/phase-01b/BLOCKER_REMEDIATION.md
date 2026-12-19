# Blocker remediation

## Article imagery

All ten intended alternatives exist in the original working tree, private Phase 1A snapshot and public site. Their bytes matched by SHA-256. Obsolete requests redirected to www and ended in 404. Only assets/js/big_one.js URL strings changed. The gallery structure, captions, cropping and CSS are unchanged.

Within assets/images/img/engagement/Office-of-the-Army/ these filenames replace the same stems with the .webp suffix.

- DELLAGROUP_Portable_AC_Generator_Equipment_Demonstration_HD.png
- DELLAGROUP_Defense_Capability_Showcase_Event_HD.png
- DELLAGROUP_Field_Capability_Briefing_HD.png
- DELLAGROUP_Rapid_Deployment_Shelter_Inspection_HD.png
- DELLAGROUP_Industrial_System_Demonstration_HD.png
- DELLAGROUP_Hydraulic_Rescue_Tool_Demonstration_HD.png
- DELLAGROUP_Field_Shower_System_Demonstration_HD.png
- DELLAGROUP_Field_Shelter_System_Demonstration_HD.png
- DELLAGROUP_Field_Gear_Inspection_and_Evaluation_HD.png

The tenth correction uses assets/images/img/engagement/Philippine_Army_Artillery.webp in place of the .jpg URL. All ten were already allowlisted. No image was substituted or recompressed.

## New media files and allowlist additions

Each row identifies one new allowlisted WebP under assets/images/img/product/. Source tracks are in assets/images/img/tier/. The HTML poster paths already named the correct destinations, so no duplicate edits were required.

| Poster | Original | Frame seconds | Bytes |
|---|---|---:|---:|
| dfhs/dfhs-poster.webp | tier1/DFHS.mp4 | 7 | 85420 |
| dfsu/dfsu-poster.webp | tier1/DFSU.mp4 | 9 | 51208 |
| ifus/ifus-poster.webp | tier1/IFUS.mp4 | 9 | 93138 |
| mpps/mpps-poster.webp | tier1/MPPS.mp4 | 9 | 72214 |
| ofrs/ofrs-poster.webp | tier1/RTE.mp4 | 3 | 48852 |
| piac/piac-poster.webp | tier1/PIAC.mp4 | 9 | 63422 |
| rdss/rdss-poster.webp | tier1/RDSS.mp4 | 11 | 74858 |
| tsps/tsps-poster.webp | tier2/TSPS.mp4 | 5 | 125920 |

Chrome decoded the original 1280×720 tracks. The extractor compared sampled luminance contrast at 3, 5, 7, 9 and 11 seconds and exported one full frame per video. Editorial frame preference remains subjective. The media task refuses to overwrite existing posters. All original MP4 files remain unchanged.

The ninth addition is assets/images/img/tier/supportequipment/hydarulic/cone.png, 39,720 bytes. Both cone paths were absent online. Commit 4a0137c contained the PNG and the original EHRT HTML reference. Commit f054a19 removed that image. The restored blob matched the original Git object. SHA-256 is 4B40274D15054288C5D72C91899C5CE0B508FABFE402506C007D951989A8B3A4. pages/EHRT.html now refers to the recovered PNG.

## Paths, menu and worker

index.html and pages/Meterx.html now use /index.html and /assets/images/logo/DellaGroupLight.webp. Worker CORE_FILES uses /assets/images/img/favicon.webp instead of /favicon.ico. Existing cache strategy remains intact.

At 390 pixels the initial mobile selector measurement spanned x=414–756 during the 350 ms slide. Once open it spanned x=24–366. The fixture now waits for the transform completion without removing any bounds assertion. Mobile CSS constrains the fixed menu between the existing top and bottom edges and prevents the full-width language host from shrinking in the scrollable flex column. No floating selector was introduced. No desktop styling or language logic changed.
