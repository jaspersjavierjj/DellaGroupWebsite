# Phase 3 recovery

Before changes the owner-restricted checkpoint at `%LOCALAPPDATA%\DellaGroup-Private\phase3-20261219-093816` copied the Phase 2B working tree including tracked and untracked files, media masters, optimizations, dictionaries, configuration, tools and prior evidence. Git internals and generated .phase-01 and dist folders were excluded. The separate snapshot and restore-test copies were both checked against SHA-256 for 1,114 files totaling 514,637,658 bytes. The manifest.csv SHA-256 is `5441B9244F67AADC82E74B2D9592E782D1BE6049FB2D50685B8689DF4F228D16`.

Save newer work privately. Copy snapshot to an empty private location and open PowerShell in that copy. Compare the first hash with the value above. The loop should list no paths.

```powershell
$base = "$env:LOCALAPPDATA\DellaGroup-Private\phase3-20261219-093816"
(Get-FileHash "$base\manifest.csv").Hash
Import-Csv "$base\manifest.csv" | ForEach-Object {
    if (!(Test-Path -LiteralPath $_.path -PathType Leaf) -or
        (Get-Item -LiteralPath $_.path).Length -ne [long]$_.bytes -or
        (Get-FileHash -LiteralPath $_.path).Hash -ne $_.sha256) { $_.path }
}
```

Preview privately, merge any later edits and rebuild the matching source and tools together. Retest the service-worker upgrade with a clean profile and a returning one. Never publish a checkpoint. This does not test hosting or database recovery.