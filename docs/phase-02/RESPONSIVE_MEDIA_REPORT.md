# Media selection

The [inventory](MEDIA_INVENTORY.csv) covers the original eligible files, alternate hero and generated assets across the 44-page candidate. The [largest 20](TOP_20_ACTIVE.csv) use identifiable page dependencies. Of 416 candidate media paths, 342 mapped to pages. Indirect or hidden usage remains uncertain. Do not prune based on these counts. Fold position and oversizing are sampled layout hints at 1×, with alpha derived from file structure. CSS, generated slides, canvas textures and scrolling can change visibility.

- The homepage uses width descriptors, sizes and intrinsic dimensions for five images. Defense uses them on three cards. Width estimates account for cover cropping. Original high-density files remain selectable. Existing object-fit, positioning and animation CSS remain intact.
- Ten article photos use full-width and 768-pixel WebP outputs. The gallery chooses a single URL at initialization based on display width and pixel density, shared with the thumbnail. Rotation can require a reload for a new resolution. The 16 final density checks covered EHRT, home, Defense and the article across 1440 and 768 at 1×, 390 at 2× and 320 at 3×. No broken images or horizontal overflow emerged. Cache lookups can raise request counts. Normal samples showed no repeated positive-byte transfers for the same image.
- The eight 1280×720 WebP posters range from 48,852 to 125,920 bytes. All decoded at video dimensions. Preserve them for sharp previews. No extra hero or drone poster or separate mobile video was justified by the tests. Existing 720p proportions and playback triggers remain.

## Format decisions

Chrome decoded WebP including the existing transparent artwork and H.264 MP4 with byte ranges locally. These formats already have site-wide consumers. The two mislabeled inputs were decoded and converted to genuine WebP. No standalone AVIF, GIF, SVG or WebM appeared in the inventory. Inline graphics need no separate transfer.

WebP offered measured savings for photographs. Preserve transparent edges, diagrams, globe textures and logos pending stronger evidence. AVIF supports alpha but no verified local encoding and decode-cost comparison was available. VP9 capability alone does not establish WebM quality, transfer savings or hosting compatibility. No alternate codec payloads or fallback chains were added. Local playback demonstrates compatibility only in the tested browser. Confirm production Content-Type, range support and device decoding before release.
