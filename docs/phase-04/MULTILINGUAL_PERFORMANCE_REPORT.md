# Multilingual runtime
Reused catalog indexes keyed by dictionary identity with locale and English reference checks. Removed repeat folding during lookup. Preserve fetch validation, request reuse, storage, text and language order. If dictionaries become mutable, invalidate indexes when changing them.

|Width|Phase 3 switch ms|Readable switch ms|Candidate switch ms|Phase 3 cold initialization ms|Candidate cold initialization ms|
|---|---:|---:|---:|---:|---:|
|1440|39.8|7.8|9.1|513.4|527.1|
|390|40.9|14.25|8.95|443.8|596.7|

Switch medians include eight transitions after initial English through Spanish, German, Filipino and back twice. Requested and actual locales matched. Seven dictionary paths appeared once each per profile. Initial translation readiness is navigation-relative in the main lab series and includes loading. Faster switches did not establish a faster initial load. Language fixture passed 80,055 checks each on readable and generated code. Private fixtures stay outside deployment. Spanish persisted on reload at 768, 390 and 320. Human translation quality review remains separate.