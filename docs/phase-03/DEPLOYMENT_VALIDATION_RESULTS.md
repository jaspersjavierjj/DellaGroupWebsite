# Release blocked

The final local build and validation both exited 1. Run from the project root.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 build
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 validate
```

| Folder in .phase-01 | Files | Bytes | Errors | Warnings |
|---|---:|---:|---:|---:|
| 2026-12-18T05-58-53-911Z | 538 | 119597249 | 67 | 1 |
| 2026-12-19T01-45-30-837Z | 538 | 119600378 | 67 | 1 |

The sorted findings and warning matched exactly. The existing 32 Poseidon and 31 GunFlash page references plus four associated graphics remain [deferred](../phase-01b/DEFERRED_FINDINGS.md). The duplicate artwork warning remains. No new errors or private files were identified. The candidate grew by 3,129 bytes. Ten approved source files changed. All media hashes matched. No allowlist expansion, promotion, upload or active .htaccess was made.