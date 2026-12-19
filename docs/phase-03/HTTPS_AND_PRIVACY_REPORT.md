# Browser storage, HTTPS and offline behavior

[Header observations](SECURITY_HEADERS_REPORT.md) cover both hostnames. No required HTTP asset was found in the approved static source. The http literal in security.js is a comparison. No redirects, WordPress or certificates changed.

| Location | Content and retention | Limits |
|---|---|---|
| localStorage | della_language until replaced or cleared | Allowlisted preference only. Other same-origin scripts can read it. |
| sessionStorage | della-section-target for cross-page scrolling, removed on consumption or tab close | Path checked before use. No credentials required. |
| Memory | FAQ history, pending reply and search state during the document lifetime | No application transcript persistence identified. Browser session restore can retain page state. |
| Cache Storage | v5 public homepage, public pages and qualifying assets until replacement, browser eviction or clear | No app-defined expiry. Cache updates require returning-client tests. |
| Cookies and IndexedDB | No explicit static application usage identified | WordPress or CDN cookies need direct provider inspection for Secure, HttpOnly, SameSite and retention. |

The worker checks GET, same origin, request type, public page paths or assets, version parameters, supported article queries, 200 status, expected MIME, basic response, redirect status, cache-control and Vary. It skips authorization, range and private or no-store responses. Cache lookups now target current caches. Core installation follows the same response conditions. A future static page requires updating both public.txt and PUBLIC_PAGES in sw.js. Run tools/phase03/checks.cjs to compare them.

A server can still return personalized HTML on a public URL without correct cache directives. The worker cannot reliably infer cookie-based personalization. Confirm that static paths are genuinely public and that WordPress is isolated before registration at root. Offline cache access is not a security boundary. No service-worker architecture redesign was performed.