# Recovery record

The private snapshot is in %LOCALAPPDATA%\DellaGroup-Private\20261218-091814-4c689febce. Windows access inheritance was removed and the owner SID granted access. This is local access control, not a claim of encryption or disaster recovery.

Pre-change working tree on main, HEAD 4c689febce99c3bb71244e3f602a92b71d8147f0 from 2026-11-03 15:30:54 +0800. No tags reported. Git porcelain recorded 103 modified, 2 deleted and 37 untracked entries. See private status.txt for exact paths. No staged changes were reported. No deployment script found. The PowerShell knowledge builder and Python translator generate content.

The snapshot includes 544 files, 267,895,225 bytes including both nested ZIPs, untracked files and development tools. Files were copied into snapshot and back out to restore-test, checking SHA-256 against source for both copies. Restore count 544. manifest.csv contains relative paths, sizes and hashes. Git bundle verification exited 0 for history.bundle with main and HEAD. This is branch history plus a separate working tree, not a copy of local Git config, reflogs or credentials. No staged or hidden Git internals should be restored over a live checkout.

## Restore without overwriting anything

Open PowerShell as the original Windows user. Select a new private location outside any web root. Run the following after reviewing it.

    $ErrorActionPreference='Stop'
    $b=Join-Path $env:LOCALAPPDATA 'DellaGroup-Private\20261218-091814-4c689febce'
    $r=Join-Path $b ('recovery-'+[guid]::NewGuid())
    New-Item -ItemType Directory -Path $r | Out-Null
    Copy-Item -LiteralPath "$b\snapshot" -Destination "$r\site" -Recurse -Force
    $rows=Import-Csv "$b\manifest.csv"
    if((Get-ChildItem "$r\site" -File -Force -Recurse).Count -ne $rows.Count){throw 'Wrong count'}
    foreach($f in $rows){
        if((Get-FileHash -LiteralPath (Join-Path "$r\site" $f.path)).Hash -ne $f.sha256){throw 'Checksum failed'}
    }
    & 'C:\Program Files\Git\cmd\git.exe' clone "$b\history.bundle" "$r\history"

The separate history checkout represents committed content. The verified site directory is the working version with outstanding changes and deletions. Compare the two before choosing what to recover. Never extract onto the source. Keep an encrypted independent copy on company-approved storage. Before subsequent work take another timestamped snapshot including the Phase 1 tools. Keep deployment outputs separate.

## Production recovery is pending

1. In cPanel open Files → Backup Wizard → Back Up → Full Backup. Choose the private account home directory outside public_html or a secure remote destination. Confirm free space and wait for completion.
2. Download the finished backup to company-controlled encrypted storage. Record timestamp, size and Get-FileHash output. Also export the current document roots including hidden configuration and a separate SQL dump for each associated WordPress database. Never share these files in chat.
3. Record DNS, redirects, PHP version, filesystem ownership, scheduled jobs and database mappings privately. Ask the provider for retention, restore fees, expected downtime and latest successful recovery point.
4. Ask the provider to restore into a separate isolated account with outbound mail, payments, cron and indexing disabled. Use a separate database and staging-only credentials. Do not point staging at the production database.
5. Verify static pages, WP links, media, administration, business workflows, HTTPS and rollback on staging. Record the recovery point, elapsed recovery time and test owner. Full-account restoration may need provider assistance.
6. A production rollback requires separate approval. Preserve the failed state first and coordinate current database writes with the provider.

Reference — [cPanel Backup Wizard](https://docs.cpanel.net/cpanel/files/backup-wizard/).
