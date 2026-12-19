# Local security control tests

Windows Chrome 159.0.8154.110 against a private loopback allowlist preview. No external targets received test input. The primary [browser evidence](evidence/enforce-controls-2026-12-19T01-46-04-669Z/runs.json) and [CSP events](evidence/enforce-controls-2026-12-19T01-46-04-669Z/reports.jsonl) are from the final candidate. Separate [local contract tests](evidence/contracts.json) exercised application functions using synthetic values and no network. Run tools/phase03/checks.cjs with Node from the project root.

| ID | Expected control | Actual | Status and limit |
|---|---|---|---|
| T01 | Harmless custom tag remains literal | Chat and search displayed the marker without creating that element, including in report-only | PASSED for sampled strings |
| T02 | Empty and duplicate chat do not queue extra work | One pending question. Timer completed. Oversize submit left count at one, previously two | PASSED |
| T03 | Bound long queries | 500-character input rendered no 257-character run. Main and archive limits 256 | PASSED |
| T04 | Preserve search navigation and reject unexpected destinations | TSPS routed correctly, 64 index strings accepted and invalid examples rejected | PASSED, link availability separate |
| T05 | Approve only defined contacts | Local allowed and unexpected contacts passed contract tests | PASSED, no messages sent |
| T06 | Malformed locale falls back, legitimate switching survives | Invalid stored value opened English. Spanish loaded | PASSED. Corrupt catalog responses not independently simulated |
| T07 | Report before blocking inline control | Ran with violation under report-only. Did not run with enforcement | PASSED |
| T08 | Other-origin parent cannot frame page | Separate local port received ERR_BLOCKED_BY_RESPONSE and frame-ancestors event | PASSED for combined frame policies |
| T09 | Private files and directory listing unavailable | /docs/, /tests/, /assets/ and private header script all 404 | PASSED preview only |
| T10 | Required headers present | Checked header values on index GET. Globe library available on TrustedBy | PASSED locally. External data completeness unverified |
| T11 | Exclude inappropriate offline entries | Worker contract tests reject foreign, private, no-store, cookie-varying, redirected, opaque, error and wrong-MIME examples. Live test cache contained public shell paths | PASSED for covered cases |
| T12 | No mixed asset sources or likely credentials in checked files | Four HTTPS origins, one detector literal. No secret flags | PARTIALLY VERIFIED. Pattern coverage only |
| T13 | Apache inheritance, staging MIME, business frames and credentials | No provider access | NOT VERIFIED |

The report-only QA pass reached all four widths then timed out during the long assistant evaluation. Its data is retained. The subsequent enforced QA completed both assistant runs using the original harness limit. The browser harness now permits up to 120 seconds for a security-mode evaluation. The timeout does not change assertion expectations. No weaker application policy was introduced.

To run the controlled local preview, first verify the latest candidate path. Set DELLA_PHASE_B, DELLA_CANDIDATE to 1, DELLA_MEDIA_RUN to controls and DELLA_SECURITY to report in a fresh PowerShell session. Run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/phase01.ps1 browser`. Review reports.jsonl before repeating with DELLA_SECURITY set to enforce. To run candidate QA set DELLA_MEDIA_RUN to qa and DELLA_CHECK to 1. The test receiver and external parent exist only on loopback.