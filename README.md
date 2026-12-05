# VELORYZ Studio

Extract the ZIP and open **dist/index.html**. The homepage combines VELORYZ studio artwork, Bizarro’s linear and circular WebGL galleries, a Codrops scroll-driven 3D carousel, an ONDA-style service deck, and three playable studies. The project enquiry and Studio desk are included.

For the shader galleries, room corridor and other WebGL effects, serve the unpacked files on localhost.

```bash
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://localhost:8080/. Bundled fonts, screenshots, documentation, motion dependencies, and code run from the local folder.

| Destination | What to try |
| --- | --- |
| `dist/create/index.html` | Prepare a brief and open an email or WhatsApp message. |
| `dist/work/index.html` | Explore original studio concept builds and try the working previews. |
| `dist/trust-centre/index.html` | Read the milestone, payment, ownership and reference policies. |
| `dist/agency-experience.html` | The 8B Creative Agency template with VELORYZ content. |
| `dist/design-experience.html` | The ONDA layout, with scroll-driven work cards, the official V and the scarf sequence. |
| `dist/motion/rooms/index.html` | Navigate the VELORYZ corridor with room buttons, drag or arrows. |
| `dist/design/reel/index.html` and `dist/design/orbit/index.html` | The linear and circular upstream galleries. Both also appear on the landing page. |
| `dist/transitions/index.html` | Choose from eleven upstream seam effects. |
| `dist/source-map.html` | Thirty motion reference destinations. [SOURCES.md](SOURCES.md) lists which features use upstream code and which adapt a technique. |

The catalogue contains 748 records. Documentation publishes the full original guide collection (169 individual articles in the earlier edition), alongside two companion handbooks and 24 supplementary chapter pages. Each original article retains its original URL and complete source body. Current V2 guidance is maintained separately in content/documentation/v2-updates.json. The documentation regression gate checks the generated articles, guide index, sitemap and heading links. Use **All public pages** in the footer for the public destinations. The homepage pairs six featured design references with three guides on planning, responsive review, and motion quality. Use the header’s Docs link or open Menu for project tools, guides, and support. Menu supports keyboard dismissal and gives focus back to its opener. Click and tap feedback distinguishes a deliberate press from a pan, swipe, or drag. The portrait VELORYZ Studio film loops muted in the hero when motion is enabled. The scarf study follows the page position, and the range control lets you inspect individual frames. Touch keeps native scroll inertia and pinch zoom. The browser retains its native pointer.

## Project enquiries

The brief has six fields and does not save answers in browser storage. Email and WhatsApp open a prepared message that visitors send themselves. Configure official social accounts, bookings and workspace access in `content/siteConfig.json`. Optional links stay hidden when unset.

## Rebuild

```bash
npm ci
python -m pip install -r requirements.txt
npm run build
```

The generator reads `content/routes.tsv`, the homepage composition, the 8B templates, official documentation content and the catalog. Source credits are in [CREDITS.md](CREDITS.md), with full notices under `dist/licenses/`.

## GitHub Pages

The Pages workflow publishes `dist/` when it changes on `main`. Enable **GitHub Actions** as the publishing source in the repository’s Pages settings. The workflow sets the sitemap URLs to the deployed Pages address.

After changing source files, run the build and commit the updated `dist/` with the source changes. The browser runs the generated static site directly, so the deployment does not require Node or a running server.

## Scarf playback update

The scarf study uses 1,000 motion-interpolated frames, derived from the supplied 222-frame artwork. The player loads WebP sheets on demand, retains at most three decoded sheets per study, and uses a low-resolution preview while detailed sheets load. Reduced motion disables the sticky scroll treatment and autoplay while keeping the timeline available.

Design cards open the Live Design Gallery. The V2 gallery requests original publisher websites and pinned original HTML through the existing veloryz.online source relay. Missing originals are labelled reference-only, not replaced by fictional concepts. Publisher embedding and availability must be verified separately. Each source retains its applicable credits and notices.
