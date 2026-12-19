# Deployment validation

Run from the project root in a PowerShell terminal.

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 build
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 validate

Both commands returned 1. The second independently checked the candidate and source digests. Original evidence remains under .phase-01/2026-12-18T01-33-33-565Z/. Phase 1B evidence is in .phase-01/2026-12-18T01-50-04-331Z/ beside candidate/. Inspect manifest.json and validation.json there. Each build has its own timestamp. Only a real pass can produce public/.

| Metric | Phase 1A | Phase 1B |
|---|---:|---:|
| Files | 517 | 520 |
| Package bytes | 169006761 | 166875925 |
| Blocking findings | 88 | 67 |
| In-scope blockers | 24 | 0 |
| Duplicate warnings | 2 | 1 |

The builder excluded 52 files totaling 101,753,964 bytes in the measured inventory. Developer evidence, Git and output trees are separately skipped. Package storage does not measure network transfer. The later QA and report edits did not change public resources.

A complete set difference removed 25 error records and added four. Twenty-four were fixed and the remaining original signature record moved outside the package. All 67 package errors exactly match held page or product image paths. No broad exception or validation override was applied. No other missing references, path case, checksum, prohibited entry or credential-pattern violations were reported. The manifest review identified no listed development or deferred files. Static checking cannot verify editorial confidentiality or every dynamic URL.

The [allowlist changes](BLOCKER_REMEDIATION.md) add nine specific files. The [six exclusions](DEFERRED_FINDINGS.md) remove two stylesheets and four images from deployment only. Exclusion rules additionally deny these products by path. Phase 1B screenshots and evidence are ignored and never enter the package.

The remaining warning pairs assets/images/img/engagement/Big_One.webp and assets/images/img/defense/DELLADEFENSE5.webp. Their bytes match. The engagement path is used by the article and engagement pages. No distinct literal use of the defense filename was established. Dynamic references and historical ownership are unverified, so both originals remain. The identical deferred stylesheets were preserved outside the candidate.
