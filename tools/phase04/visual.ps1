# Compare screenshot samples only. Originals stay read-only.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$baseline = @{
    '2B' = 'docs/phase-02b/evidence/qa-2026-12-19T00-18-11-996Z'
    '3' = 'docs/phase-03/evidence/enforce-qa-2026-12-19T01-46-37-583Z'
}
$after = Get-ChildItem -Directory docs/phase-04/evidence -Filter 'after-qa-*' | Sort-Object Name | Select-Object -Last 1
if (!$after) { throw 'Missing QA evidence' }
$rows = foreach ($f in Get-ChildItem -LiteralPath $after.FullName -Filter '*.png') {
    foreach ($phase in $baseline.Keys) {
        $src = Join-Path $baseline[$phase] $f.Name
        if (!(Test-Path -LiteralPath $src)) { continue }
        $a = [Drawing.Bitmap]::FromFile((Resolve-Path -LiteralPath $src).Path)
        $b = [Drawing.Bitmap]::FromFile($f.FullName)
        try {
            if ($a.Size -ne $b.Size) { throw "Dimensions differ for $src" }
            $n=0
            $diff=0
            for ($y=2; $y -lt $a.Height; $y+=10) {
                for ($x=2; $x -lt $a.Width; $x+=10) {
                    $n++
                    $u=$a.GetPixel($x,$y)
                    $v=$b.GetPixel($x,$y)
                    if (([math]::Abs($u.R-$v.R)+[math]::Abs($u.G-$v.G)+[math]::Abs($u.B-$v.B)) -gt 60) { $diff++ }
                }
            }
            [pscustomobject]@{phase=$phase; name=$f.Name; sampled=$n; changed=$diff; pct=[math]::Round(100*$diff/$n,2)}
        } finally {
            $a.Dispose()
            $b.Dispose()
        }
    }
}
$rows | Export-Csv (Join-Path $after.FullName 'visual.csv') -NoTypeInformation
foreach ($group in $rows | Group-Object phase) {
    $group.Name
    $group.Count
    @($group.Group | Where-Object changed -eq 0).Count
    $group.Group | Sort-Object pct -Descending | Select-Object -First 5 | Format-Table
}