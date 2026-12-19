# Static release preparation

Run from the project root in Windows PowerShell. Node 22+ or the installed VS Code bundled Node is sufficient. No npm dependencies. The process-scoped switch runs these local scripts without changing saved execution policy. Inspect scripts first.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 build
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 validate
```

1. Review the diff of tools/phase01/public.txt. This is an exact, case-sensitive list. New files stay private until explicitly reviewed and added. Never regenerate permissions automatically. Check publication rights for every new asset including dynamic media and all content inside the knowledge and language files.
2. The policy module also rejects nonpublic locations, links, archives, development names, private extensions and the four pages held by the knowledge build. No approved downloadable archives were identified. An approved download would need a narrowly scoped policy exception, exact allowlist path, reviewed hash and content review before enabling it.
3. Build creates a unique ignored .phase-01/<UTC>/candidate folder. The sibling manifest.json records HEAD plus actual working-file hashes, bytes, categories and exclusion reasons. Counts omit .git, generated directories and private evidence. The manifest itself is private.
4. Review validation.json. Missing files, invalid paths, case errors, malformed links, incomplete dictionaries, missing core scripts, signature or digest mismatches, suspicious text and prohibited entries block release. Exact duplicates produce review warnings. Recheck warnings before approval. The validator covers static HTML, CSS URLs, literal JS paths and worker CORE_FILES. It cannot resolve every constructed URL or detect private information in photographs. Test dynamic links in Chrome.
5. Only a passing build promotes candidate to public inside that run. Independent validation selects the newest timestamp. Any nonzero command, absent report, stale source, missing public directory or unresolved warning means stop. Rebuild after any change. Never use a previous pass to bypass a newer failure.
6. After recovery and route ownership approval, stage only the contents of the validated public folder in a separate staging root. Preserve path case. Compare served hashes, test links, language, offline fallback and navigation. Obtain release approval before any live transfer. Never mirror-delete a shared document root or upload the project, .phase-01 parent, docs or manifests.

Excluded by default are .git, hidden configuration, logs, tests, tools, editor/cache/OS files, private notes, maps, backups, ZIPs including pages/tools/tests/tier/sarkar, and anything outside the list. alt and GlobalTest are development pages. Poseidon and GunFlash remain on editorial hold. TrustedBy uses globaltest.js and globaltest.css and both are retained. The archive-like filename of a file is never sufficient evidence for public approval.

The preview server in browser.cjs binds only to loopback, serves listed source paths and has no upload route. Fixture mode adds a limited set of local QA files. Never use it for hosting.
