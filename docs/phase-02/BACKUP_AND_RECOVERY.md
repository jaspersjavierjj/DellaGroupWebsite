# Phase 2 recovery • 18 December 2026

Before changing the site I copied the working tree on main at 4c689febce99c3bb71244e3f602a92b71d8147f0, including uncommitted and untracked files. The private, owner-restricted directory is `%LOCALAPPDATA%\DellaGroup-Private\phase2-20261218-132133-4c689febce`. Git internals, generated .phase-01 and dist are outside this source snapshot. The earlier backup remains separate.

The snapshot and isolated restore-test matched the path, length and SHA-256 manifest for all 725 files (313,110,281 bytes). The SHA-256 of manifest.csv is `056FE583EFC7DC7A249631DB543C7B571171D2C6F043C89716B982C9C81CAEB2`. A final comparison found 18 changed source and tooling files listed in the [report](PHASE_02_REPORT.md). Every original media hash matched.

1. Close editors and save a separate private copy of subsequent work. Open the checkpoint in Explorer using the path above. Check head.txt and status.txt before selecting a restore point.
2. Verify the manifest with Get-FileHash in PowerShell. Copy snapshot to a new empty private folder outside the web root. From that copy run the following. Expect no listed differences.

```powershell
$checkpoint = "$env:LOCALAPPDATA\DellaGroup-Private\phase2-20261218-132133-4c689febce"
Import-Csv "$checkpoint\manifest.csv" | ForEach-Object {
  if (!(Test-Path -LiteralPath $_.path -PathType Leaf) -or
      (Get-Item -LiteralPath $_.path).Length -ne [long]$_.bytes -or
      (Get-FileHash -LiteralPath $_.path).Hash -ne $_.sha256) { $_.path }
}
```

3. Preview the copy locally. For a selective rollback compare the listed 18 files and restore the matching references and public.txt together, merging later edits. The original media still exist. New files outside the restored list can remain private. Never reset the dirty tree.
4. Rebuild and check for the known Phase 1B findings. This local restore does not verify hosting recovery. Keep a second protected copy off-device.
