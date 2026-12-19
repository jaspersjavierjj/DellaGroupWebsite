# Deployment remains blocked

Both commands returned exit code 1 on December 18. The December 19 working-tree recheck matched all 538 approved file hashes from the generated candidate.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 build
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 validate
```

| Stage | Folder under .phase-01 | Files | Package bytes | Blocking errors |
|---|---|---:|---:|---:|
| 1B | 2026-12-18T01-50-04-331Z | 520 | 166875925 | 67 |
| 2A | 2026-12-18T05-35-54-516Z | 538 | 121211002 | 67 |
| 2B | 2026-12-18T05-58-53-911Z | 538 | 119597249 | 67 |

The sorted errors and warnings produced the same SHA-256 in 2A and 2B. No new references failed. Existing blockers are 32 Poseidon page links, 31 GunFlash page links and four associated SupportEquipment graphics. They still affect reachable pages. The separate duplicate warning for Big_One.webp and DELLADEFENSE5.webp remains. [Original findings](../phase-01b/DEFERRED_FINDINGS.md).

The single allowlist substitution replaces assets/video/DellaGroup_Corporation.mp4 with assets/video/DellaGroup_Corporation-web.mp4. Both source masters stay private. The private test server can read comparison originals only in designated development modes. Existing allowlist and candidate checks exclude evidence, documentation, source archives, credentials, development scripts and unpublished product files. No promotion or upload occurred.