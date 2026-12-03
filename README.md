# VELORYZ Studio

Extract the ZIP and open **dist/index.html**. The homepage combines VELORYZ studio artwork, Bizarro’s linear and circular WebGL galleries, a Codrops scroll-driven 3D carousel, an ONDA-style service deck, and three playable studies. The original VELORYZ project creator and Studio desk are included.

For the shader galleries, room corridor and other WebGL effects, serve the unpacked files on localhost.

```bash
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://localhost:8080/. Bundled fonts, screenshots, documentation, motion dependencies, and code run from the local folder.

| Destination | What to try |
| --- | --- |
| `dist/create/index.html` | Original VELORYZ creator with quick or detailed briefs, one question per screen and the studio planner. Save a planning estimate and export the editable brief. |
| `dist/agency-experience.html` | The 8B Creative Agency template with VELORYZ content. |
| `dist/design-experience.html` | The ONDA layout, with scroll-driven work cards, the official V and the scarf sequence. |
| `dist/motion/rooms/index.html` | Navigate the VELORYZ corridor with room buttons, drag or arrows. |
| `dist/design/reel/index.html` and `dist/design/orbit/index.html` | The linear and circular upstream galleries. Both also appear on the landing page. |
| `dist/transitions/index.html` | Choose from eleven upstream seam effects. |
| `dist/source-map.html` | Thirty motion reference destinations. [SOURCES.md](SOURCES.md) lists which features use upstream code and which adapt a technique. |

The catalog contains 110 records and the documentation contains 169 guides. Use **All public pages** in the footer for the 54 public destinations. The homepage pairs six featured design references with three guides on planning, responsive review, and motion quality. Use the header’s Docs link or open Menu for project tools, guides, and support. Menu supports keyboard dismissal and gives focus back to its opener. Click and tap feedback distinguishes a deliberate press from a pan, swipe, or drag. The scarf plays its original 222 images while visible. Scrolling, dragging, and the range control can take over the timeline. A pause control stops autoplay. Touch keeps native scroll inertia and pinch zoom. The desktop pointer changes over navigation and drag surfaces.

## Drafts and estimates

The editable brief and saved planning range can be downloaded as JSON. The browser also keeps the non-contact draft and most recent saved estimate in local storage for that site. Direct contact fields stay in session storage. Clearing site data removes the local copy. Save the JSON to retain the estimate across devices or after clearing a browser. The estimate uses the supplied planning table and catalog values. Final prices come from the studio’s written quote.

The preview prepares a local brief. Submit a real project by opening the live creator and importing the JSON. The live client portal, bookings and WhatsApp remain external destinations.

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

The hero and scarf study share a 500-frame canvas sequence at 720 × 405 pixels. FFmpeg motion interpolation derives these frames from the supplied 222-frame artwork. Ten WebP sheets hold 50 distinct frames each. The browser decodes sheets on demand, retains three, and suspends playback when its canvas is outside the viewport or the tab is hidden. Reduced-motion preferences disable automatic playback. The timeline supports direct frame inspection and horizontal dragging.

Library entries with a published `liveDemo` provide an embedded preview, device-width controls and an external demo link. The catalog currently contains 26 live-demo URLs. Other entries expose source details and available cover imagery. The original creators may restrict embedding.
