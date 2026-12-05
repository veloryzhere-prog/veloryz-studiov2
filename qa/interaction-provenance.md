# Typography and interactions

| Source | Revision or local owner | Applied use | License |
| --- | --- | --- | --- |
| [Instrument Sans](https://github.com/Instrument/instrument-sans) | Existing unmodified `dist/assets/type/instrument-sans.woff2` from V2 base | Editorial display and case-study titles | SIL OFL 1.1, notice in `dist/licenses/instrument-sans-OFL.txt` |
| [Geist Sans and Geist Mono](https://github.com/vercel/geist-font/tree/ef2597cfc42f4797676df105517ccc0a1cfa6569) | Upstream variable WOFF2 files at `ef2597cfc42f4797676df105517ccc0a1cfa6569` | UI and document body, and code in document articles | SIL OFL 1.1, notice in `dist/licenses/geist-OFL.txt` |
| [Codrops ButtonHoverStyles](https://github.com/codrops/ButtonHoverStyles/tree/3976fa1b65dced5d330db43c51081787c3e7b46e) | `3976fa1b65dced5d330db43c51081787c3e7b46e` | Reviewed the directional fill and underline techniques. The V2 CSS is independently implemented. | MIT upstream, no source code or assets imported |
| Native browser and existing V2 interactions | `dist/editorial.css`, `dist/design-market.css`, `dist/studio-preview.css`, existing `src/pointer-feedback.js` and motion preferences | Fixed hit areas, visible focus, immediate tap feedback, image-only scale and standard disclosure/dialog behavior | Repository license applies to authored changes |

Local public pages and publisher frames retain their own type and layout. The English non-home editorial styles load only the faces they use. Font fallback uses the platform's script coverage. The legal readers preserve their specialized styles and translation mechanism.
