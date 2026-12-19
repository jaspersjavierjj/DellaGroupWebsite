# Response policies

Four ordinary GETs on December 19, 2026 returned Apache, 301 on HTTP to each matching HTTPS hostname, and 200 on both HTTPS roots. curl verified TLS on those two requests. No security headers below appeared on the HTTPS roots. The December 18 [baseline](../phase-01/SECURITY_HEADERS_BASELINE.md) reported the same gaps for its inspected set. Other production paths and CDN behavior may differ.

| Header | Production root observed | Local value or decision | Result |
|---|---|---|---|
| X-Content-Type-Options | absent | nosniff | Chrome loaded local scripts, styles, dictionaries and media |
| Referrer-Policy | absent | strict-origin-when-cross-origin | Local navigation passed. External analytics impact unknown |
| Permissions-Policy | absent | camera=(), microphone=(), geolocation=() | No required device APIs found. The globe loads geographic data independently |
| X-Frame-Options | absent | SAMEORIGIN | Other-port parent blocked. Confirm business embedding |
| Content-Security-Policy-Report-Only | absent | [Policy](CONTENT_SECURITY_POLICY_REPORT.md) | Local report stage only |
| Content-Security-Policy | absent | Same directives | Local enforcement only |
| Strict-Transport-Security | absent | inactive max-age=300 proposal | HTTPS hosting review required |
| Cross-Origin-Opener-Policy | absent | omitted | Preserve opener relationships pending integration review |
| Cross-Origin-Resource-Policy | absent | omitted | External consumers and asset sharing unknown |
| Cross-Origin-Embedder-Policy | absent | omitted | No isolation requirement. Cross-origin fonts and globe need review first |

No header has been installed on production. See the [OWASP header guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html). For HSTS, confirm both host certificates, renewal, subdomain ownership, redirects, WordPress and provider dependencies first. With approval start on HTTPS alone for 300 seconds, check a complete renewal and rollback plan, then consider 1 day and 1 week separately. Keep includeSubDomains and preload off. See [MDN HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security).