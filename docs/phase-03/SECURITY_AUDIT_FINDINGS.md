# Defensive control review

The [register](SECURITY_FINDINGS_REGISTER.csv) counts 12 observations once each. Severity prioritizes follow-up rather than assigning exploitability. No credential exposure or executable injection was confirmed. The review covered the approved static source, controlled browser behavior, package boundaries and ordinary public headers. It does not establish absence of vulnerabilities. No active discovery against live systems was conducted.

| Severity | Original | Addressed locally | Remaining including deferred and host | Deferred | Hosting |
|---|---:|---:|---:|---:|---:|
| CRITICAL | 0 | 0 | 0 | 0 | 0 |
| HIGH | 0 | 0 | 0 | 0 | 0 |
| MEDIUM | 2 | 1 | 1 | 0 | 1 |
| LOW | 8 | 5 | 3 | 0 | 2 |
| INFORMATIONAL | 2 | 0 | 2 | 2 | 0 |

S05 is counted as locally addressed through code review, with runtime coverage partial. S07–S09 group three hosting controls. S10 needs dependency ownership review. S11 and S12 remain separate from hosting. No backend was present to verify WP permissions, sessions, CSRF or server throttling.

[Inventory](evidence/inventory.json) records the 538-file candidate and a development snapshot taken during implementation. [Static locations](RESOURCE_LOCATIONS.csv) record textual matches. The http scheme in security.js is a detection literal. The keyword tools/ in website-knowledge.js identifies its build generator in a comment. Neither represents a loaded insecure resource or a credential. The earlier deployment warning refers to identical public artwork.