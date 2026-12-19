# Release gate • BLOCKED
Phase 3 snapshot .phase-01/2026-12-19T01-45-30-837Z and Phase 4 candidate .phase-01/2026-12-19T05-15-51-911Z both contain 538 files. Bytes fell from 119,600,378 to 118,676,457 (923,921 saved). Both build and standalone validation returned 1. The first experimental build at 05-15-03-977Z recorded source hashes in place of generated hashes. Validation caught the mismatch. Manifest generation now records both and the corrected output passes those checks.

| Finding | Prior | Current |
|---|---:|---:|
|Poseidon HTML links|32|32|
|GunFlash HTML links|31|31|
|SupportEquipment mobile and desktop graphics for those products|4|4|
|Duplicate Big_One.webp and DELLADEFENSE5.webp warning|1|1|
|New blockers in corrected candidate|0|0|

Full errors match after sorting. See validation.json in each timestamp folder. The deferred links remain reachable from active pages or scripts. They are release blockers even though work on those products is excluded. Leave the warning pending content-owner review. No allowlist expansion. Generated code stays at existing public paths. Private fixtures, reports, maps, development tools, recovery data, archives and deferred resources stay outside the candidate. No promotion or upload.