# Phase 2A recovery checkpoint

The pre-change snapshot is in the owner-restricted directory `%LOCALAPPDATA%\DellaGroup-Private\phase2b-20261218-135336`. It contains working files, uncommitted changes, original media, Phase 2A derivatives, scripts, configuration and evidence. Git internals, .phase-01 and dist were excluded. Previous checkpoints are separate.

The two verified copies (snapshot and restore-test) matched all 990 files totaling 470,372,322 bytes. The SHA-256 of manifest.csv was verified again on December 19 as `8194CF475303EA4CB30AA003929A265D72DE45327E3E7B52751B27D72151D3C2`. Original media hashes still matched the working tree.

1. Save later edits privately. Open the path above in Explorer. Copy snapshot into a new, empty private folder outside the document root.
2. Open PowerShell in that copy and verify the expected manifest hash and file contents. The loop should print no paths.

```powershell
$base = "$env:LOCALAPPDATA\DellaGroup-Private\phase2b-20261218-135336"
(Get-FileHash "$base\manifest.csv").Hash
Import-Csv "$base\manifest.csv" | ForEach-Object {
    if (!(Test-Path -LiteralPath $_.path -PathType Leaf) -or
        (Get-Item -LiteralPath $_.path).Length -ne [long]$_.bytes -or
        (Get-FileHash -LiteralPath $_.path).Hash -ne $_.sha256) { $_.path }
}
```

3. Preview that folder locally. For a selective rollback merge the previous index, eight product pages, common.js and public.txt as a unit. Preserve subsequent edits. The original hero and all product sources remain available.
4. Build and validate the private copy. Expect the prior 67 blockers. Do not upload either backup. An isolated production restore still needs hosting access.