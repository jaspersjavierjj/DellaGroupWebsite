# Local build
Edit readable HTML, JS and CSS. Never edit a candidate. From the project root in Windows PowerShell run each command separately.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 build
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 validate
```

The wrapper uses the existing local runtime. tools/phase04/compact.cjs reads Acorn and PostCSS plugins from the existing esbenp.prettier-vscode-12.4.0/node_modules/prettier under .vscode/extensions in the Windows profile. If moved, set DELLA_PRETTIER to the trusted Prettier package folder containing package.json and plugins. Only 3.7.4 accepted. Extension updates may break this path. Review upgrades, repeat syntax, browser, CSP and parity tests before changing the pin. No dependency installed or bundled for visitors.

Only allowlisted assets JS and CSS are printed. Parser ranges protect literals and templates. Preserve line boundaries in JS, CSS values and legal notices. No mangling, bundling, source maps or root worker transform. Compare parsed structures, ignoring location and formatting metadata. Keep the original when no smaller. Parsing or equivalence failures stop generation. These checks cannot prove runtime equivalence.

Review the latest .phase-01 timestamp folder, manifest and validation.json. The validator checks readable and generated inputs and recomputes output from source. Both commands currently return failure. Never upload a candidate or bypass validation. Rerun after every source edit. See BACKUP_AND_RECOVERY for rollback.