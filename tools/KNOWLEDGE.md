# Ask DELLA website index

## Refreshing the index

Run the following from the project root in Windows PowerShell with Chrome or Edge installed.

```powershell
.\tools\build-knowledge.ps1
```

On machines where local script files cannot run, review the PowerShell commands in the file and paste them into an interactive PowerShell session at the project root if permitted. The build uses a temporary browser profile and does not require a live site, external service or remote page crawl.

1. Edit the public HTML. For a new page, add the reviewed relative path to the approved list in `tools/build-knowledge.ps1`. Include the assistant scripts in the same order as `index.html`. Update the product catalog and public search aliases if appropriate. For a removed page, remove its approval, catalog references, source-specific rules and links. Review any newly discovered paths before adding them.
2. For new page layouts, update selectors in `tools/extract-knowledge.js`. Map new JavaScript-only content explicitly. The parser reads source data as inert HTML, ignores navigation, footers, scripts and common hidden elements, and parses reviewed article and global-map fields separately. It does not evaluate arbitrary scripts, resolve all CSS visibility rules or read text from images and video. Review public copy before publishing.
3. Run the build. Review the counts and generated diff for unapproved content, unlabelled numbers, duplicated models and inconsistent statements. Regenerate this coverage table if the sources change. The generated asset is `assets/js/website-knowledge.js`. Publish it with `assets/js/website-search.js`, the shared assistant files and updated HTML. No build tools or test files need to be deployed.
4. For QA use an isolated local copy of the homepage with the assistant scripts loaded. Include `tests/assistant.qa.js` last, after the search index. The test drives the chat and writes JSON results to the page title. It uses a simulated clock. Run on a local test page only.

## Data model and retrieval

Each row holds a stable local ID, page reference, section ID or article query, topic, public answer, content type and alternate terms. The pages array supplies the category and source path. The page reference is local to a build. Use the stable ID when linking continuations. Product aliases, related categories and FAQ answers remain in the existing catalogs. The lookup matches normalized names, individual fields, exact statements, synonyms, active product and distinctive topic words. It limits broad results to three excerpts. Use a specific field name for a narrower answer. The conversation retains state only within the current page.

## Coverage at build time

| Public source | Category | Entries |
|---|---|---:|
| index.html | Company | 13 |
| pages/About.html | Company | 5 |
| pages/Aquapure.html | Industrial | 41 |
| pages/Argus.html | Defense | 1 |
| pages/Atlas.html | Defense | 1 |
| pages/Big_One.html | Company | 3 |
| pages/Contact.html | Company | 6 |
| pages/Defense.html | Defense | 7 |
| pages/Dfhs.html | Defense | 25 |
| pages/Dfsu.html | Defense | 25 |
| pages/Dwps.html | Defense | 29 |
| pages/EHRT.html | Defense | 24 |
| pages/Engagement.html | Company | 1 |
| pages/F10.html | Defense | 40 |
| pages/F20.html | Defense | 40 |
| pages/F40.html | Defense | 39 |
| pages/F5.html | Defense | 40 |
| pages/F8.html | Defense | 40 |
| pages/FES.html | Defense | 24 |
| pages/Fortis.html | Defense | 12 |
| pages/FutureProjects.html | Company | 1 |
| pages/Geo.html | Industrial | 54 |
| pages/Healthcare.html | Healthcare | 14 |
| pages/Ifss.html | Defense | 17 |
| pages/Ifus.html | Defense | 14 |
| pages/Industrial.html | Industrial | 10 |
| pages/Infrastructure.html | Infrastructure | 9 |
| pages/Meterx.html | Industrial | 12 |
| pages/Mpps.html | Defense | 2 |
| pages/Ofrs.html | Defense | 45 |
| pages/Orion.html | Defense | 1 |
| pages/Parking.html | Industrial | 15 |
| pages/Piac.html | Defense | 25 |
| pages/Rdss.html | Defense | 75 |
| pages/Sentinel.html | Defense | 1 |
| pages/SupportEquipment.html | Defense | 9 |
| pages/TFAK.html | Defense | 12 |
| pages/Tier1.html | Defense | 9 |
| pages/Tier2.html | Defense | 8 |
| pages/Tier3.html | Defense | 6 |
| pages/TrustedBy.html | Company | 2 |
| pages/Tsps.html | Defense | 41 |
| pages/Tuglv.html | Defense | 27 |
| pages/WARCOM.html | Defense | 1 |

## Review notes

- Excluded `pages/alt.html` and `pages/GlobalTest.html` as alternate/test pages. The public map on Trusted By uses the same global location data. Map countries do not establish a branch or client relationship.
- Excluded `pages/Poseidon.html` and `pages/GunFlash.html` from extraction. Both have first aid kit body copy. The existing Poseidon listing remains in Support Equipment, whose own detail paragraph discusses a headset. Confirm the correct product copy before indexing either detail page.
- The Contact page and Trusted By show Vista Mall in Santa Rosa. The company profile mentions Silang and Taguig. Confirm the meeting venue, registered address and headquarters separately. The Contact page gives the founder’s full name. The original FAQ abbreviates it.
- About publishes Vision and Mission and describes operations since 2010. No formal core values list or incorporation date was verified. The site does not establish a complete leadership hierarchy.
- Future Projects contains placeholders. Trusted By includes placeholder logos. The three engagement introductions come from `assets/js/big_one.js` and the public map country list comes from `assets/js/globaltest.js`. Event participation does not prove formal partnership. No separate public PDF or Office document was identified in the workspace.
- The Industrial cards contain conflicting or placeholder specifications. GEO shows 9.48 on the listing and 9.4 kg on the Saturn detail page. Use the identified model’s detail page and confirm discrepancies before procurement. Balder has unconfirmed fields. The generator warranty on the RDSS page applies only to that component. The water purifier and DWPS share AQ-R3 information. The PIAC code references T2 while its label says Tier 1. DFHS appears under Tier 2 with a Tier 1 detail label. The Fortis overview displays an F20 code even though it describes multiple models. The TSPS 3200 weight entry lacks a unit.
- For Orion, Argus, Atlas, Sentinel, MPPS and WARCOM, extraction is limited to catalog overviews and available public model labels. Specialized operational and subsystem details are excluded. Some product lists summarize a range whose individual details are indexed on separate pages.
- No consumer inventory, live pricing, private order data or additional binding policies were inferred. The original consumer, compliance and support FAQs remain the source for unverified inquiries.

