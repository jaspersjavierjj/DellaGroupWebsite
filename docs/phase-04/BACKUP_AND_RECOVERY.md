# Recovery checkpoint • 19 December 2026
Private Windows location `%LOCALAPPDATA%\DellaGroup-Private\phase4-20261219-130715`. Snapshot and isolated restore-test verified with 1,376 files and 590,073,157 bytes. The path, size and SHA-256 list in manifest.csv has SHA-256 B6809DC748BA3C72AA032EFF3353C4FBCC6161361971B673DA175B3C5D9198C2. Includes working files outside Git tracking. Excludes .git, .phase-01 and dist. Keep the private ACL.
 
1. Save later edits separately. Check Get-FileHash on manifest.csv against the value above.
2. Copy snapshot to a fresh private directory. For every manifest row compare the relative path, length and Get-FileHash -Algorithm SHA256 against the manifest. Stop on differences.
3. Diff with current files, including build scripts. Restore selected verified originals only after reviewing later edits. Reverting the build requires restoring the matching validator too. Keep evidence separately.
4. Run local checks and build in isolation. Expect the historical release blockers. This covers local files only. Hosting and database recovery remain unverified.