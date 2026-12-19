# Account checks pending

Perform these read-only checks before authorizing a release. Send only non-sensitive summaries. Omit account names, secrets, tokens, keys, SQL, personal information and screenshots of credentials.

1. Sign in through the hosting provider and open cPanel → Domains. Record the document root relative to the account home for the apex domain and www alias. Indicate whether they share a root. See [cPanel Domains](https://docs.cpanel.net/cpanel/domains/domains/).
2. Open File Manager → Settings → Show Hidden Files. Inspect each root without editing. Record presence of index.html, index.php, pages, assets, sw.js, .htaccess, wp-admin, wp-content, wp-includes and wp-config.php. Do not open or share wp-config.php. Check for deployed archives, logs, tests, tools, .env and repository metadata privately. Escalate accessible private material to the administrator before further release work.
3. In Domains → Redirects and the hosting redirect dashboard record the intended HTTPS host. Ask the provider for the effective DirectoryIndex order, rewrite rules for missing static files, Apache override permissions, directory listing status, proxy caching and any server-managed rules. Avoid editing .htaccess.
4. In WordPress Manager or the authorized dashboard check installation URL, published pages, forms, campaigns, downloads, integrations, scheduled tasks and active business owners. Ask the owner which legacy URLs receive traffic or leads. Cross-check with access analytics. Keep routes intact until owners approve a mapping.
5. Follow BACKUP_AND_RECOVERY.md and obtain a dated successful staging restore record. A scheduled backup checkbox alone is insufficient.
6. In Security → Two-Factor Authentication verify both hosting portal and cPanel protections. Record enabled or pending. Review authorized users and last access with the administrator.
7. In Files → FTP Accounts and Security → SSH Access identify the current deployment method and whether SFTP is available. Ask the provider about restricted deployment users, key rotation and transfer logging. Do not send private keys.
8. In SSL/TLS Status confirm certificate coverage for both hostnames, expiry and renewal status. In the DNS provider read current nameservers and proxy status. If Cloudflare is present check its DNS proxy indicators, SSL mode, cache and security rules without editing. A public Apache response alone cannot rule out a CDN.
9. Confirm who uploads releases, whether uploads currently overwrite or delete files, staging availability and which directory is safe for a static preview. Record provider-managed WordPress and redirect ownership.

Return only the preferred hostname, relative root mapping, active WordPress functions and route owners, exclusion status, release method, backup and restore dates, MFA/SSL/CDN yes-or-no findings and any unresolved provider questions. No account changes were made.
