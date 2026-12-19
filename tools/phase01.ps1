param([Parameter(Mandatory)][ValidateSet('compare','build','validate','browser','summary')][string]$Task)
$ErrorActionPreference='Stop'
Push-Location (Split-Path $PSScriptRoot)
try {
    $old=$env:ELECTRON_RUN_AS_NODE
    $oldLog=$env:ELECTRON_LOG_FILE
    $oldChromeLog=$env:CHROME_LOG_FILE
    $env:ELECTRON_LOG_FILE=Join-Path $env:TEMP ('della-runtime-'+[guid]::NewGuid()+'.log')
    $env:CHROME_LOG_FILE=$env:ELECTRON_LOG_FILE
    $node=Get-Command node.exe -ErrorAction SilentlyContinue
    if($node){$exe=$node.Source}else{
        $exe="$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe"
        $env:ELECTRON_RUN_AS_NODE='1'
    }
    if(!(Test-Path -LiteralPath $exe)){throw 'Requires Node 22+ or VS Code with bundled Node'}
    Set-Location -LiteralPath $env:TEMP
    & $exe "$PSScriptRoot\phase01\launch.cjs" $Task | Out-Host
    if($LASTEXITCODE){throw "$Task failed ($LASTEXITCODE). Review the evidence before continuing."}
} finally {
    $env:ELECTRON_RUN_AS_NODE=$old
    $env:ELECTRON_LOG_FILE=$oldLog
    $env:CHROME_LOG_FILE=$oldChromeLog
    Pop-Location
}
