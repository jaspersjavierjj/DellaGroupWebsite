# External resources

| Resource | Source and usage | Assessment and action |
|---|---|---|
| Geologica, Material Icons and Material Symbols Outlined | HTTPS Google Fonts CSS and fonts.gstatic.com. All 44 HTML files reference the font services | Typography and icons. The CSS can vary by browser. No fixed SRI was assigned. Review external request privacy and self-hosting licenses. |
| globe.gl 2.46.2 | HTTPS cdn.jsdelivr.net/npm/globe.gl@2.46.2 on TrustedBy | Interactive globe. Global object was present under enforcement. Confirm immutable resolved file, CORS and integrity before pinning or self-hosting. |
| Three.js 0.185.0 | HTTPS cdn.jsdelivr.net/npm/three@0.185.0/build/three.module.js imported by globaltest.js | Globe rendering. Verify transitive module URLs. A hash on the top-level tag would not cover the whole module graph. |
| Geographic boundaries | HTTPS raw.githubusercontent.com/datasets/geo-boundaries-world-110m/main/countries.geojson via globaltest.js | Mutable data. Review license, fix a reviewed revision or host locally and check failure fallback. |
| Developer tools | Local PowerShell, VS Code bundled Node and Chrome 159.0.8154.110 | No new package or paid service. Keep local runtimes updated through normal IT policy. |

[Page references](evidence/inventory.json) list origins. No embedded map iframe, remote video, analytics tag or public API client was identified in the static delivery set. Local AJAX reads JSON. Hosted font requests and remote globe assets may disclose normal browser and network metadata. No third-party bundle or transitive advisory audit was completed. Pinned version numbers are not a security certification. No speculative integrity hashes or upgrades were applied.