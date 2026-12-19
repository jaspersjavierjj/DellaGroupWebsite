# Release check • BLOCKED

From the project root both commands exited 1. No promotion or upload occurred.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 build
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 validate
```

| Local candidate under .phase-01 | Files | Bytes | Errors | Warnings |
|---|---:|---:|---:|---:|
| 2026-12-18T01-50-04-331Z | 520 | 166875925 | 67 | 1 |
| 2026-12-18T05-35-54-516Z | 538 | 121211002 | 67 | 1 |

The two validation.json error lists matched in both directions. The final manifest counted 89 excluded files (203,144,748 bytes) in its 324,355,750-byte scan. That scan excludes private evidence and differs in scope from the recovery copy. The allowlist adds the exact 29 WebP and nine MP4 outputs listed in the image and video tables. It retires ten original article images, the mislabeled cone and nine superseded video paths. Eight full-density image paths remain necessary. Only the private preview can access comparison originals. The release list excludes evidence, tooling, archives, private files and deferred product paths. No new missing references or format mismatches appeared in the candidate.

## Deferred blockers

32 references target Poseidon.html and 31 target GunFlash.html. SupportEquipment also requests desktop and mobile graphics for each. These remain broken public paths. See the [original breakdown](../phase-01b/DEFERRED_FINDINGS.md). Keep both products unpublished until their owner approves a resolution and the validator passes.

The duplicate warning links engagement/Big_One.webp with defense/DELLADEFENSE5.webp. Separate content paths may have independent consumers. Both remain intact. No exclusions suppress validation errors.
