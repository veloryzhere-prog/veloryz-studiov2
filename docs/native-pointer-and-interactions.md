# Native pointer and interaction refresh — 4 December 2026

## Audit findings

The former `src/pointer-feedback.js` rendered a fixed-position SVG replacement, hid the native cursor with global `cursor:none!important` rules, and moved the SVG into the nearest open dialog. On the live homepage, opening the studio menu produced a dialog transform of `matrix(1,0,0,1,650,0)` while the replacement retained viewport coordinates near x=1248. The dialog's transformed containing block displaced/clipped that cursor. A high z-index cannot correct that coordinate mismatch. The native cursor remained hidden, which matches the reported invisible-pointer symptom.

Additional risks in that implementation:

- Global click flares used viewport coordinates inside transformed/clipped dialogs too.
- Mouse-to-touch/pen changes could bypass cursor cleanup because non-mouse events returned immediately.
- Several native controls and embedded content had different cursor exceptions; the library had a separate exception that did not cover the rest of the site.
- Generic SVG hover animation in navigation competed with page-specific feedback.

## Implemented behavior

Removed SVG cursor creation, cursor image URLs, cursor hiding, pointer-following RAF work, root cursor-mode switching, and page-level flare creation. The existing `pointer.js` URL now delivers element feedback only. A small startup cleanup removes stale custom-pointer DOM and attributes. Native text, range, canvas, embedded-frame and drag interaction remain browser-owned.

Press state clears on pointer-up, cancel, capture loss, viewport exit, excessive movement, scroll, focus loss, page hide, dialog closure, Escape, and removal of a control. No event is prevented and no pointer is captured. The standalone project planner now loads the same CSS and behavior.

## Interaction coverage

| Surface | Feedback | Timing |
| --- | --- | --- |
| Main CTAs | Anchored shadow and colour transition | 200–280 ms |
| Button icons | Small icon scale inside stable control | 300 ms |
| Design thumbnails | Image-only zoom and saturation | 350–650 ms |
| Menu preview tiles | Thumbnail zoom and underline edge | 300–650 ms |
| Guide cards | Border/shadow hover, staggered viewport entry | 250–440 ms |
| Information cards | Blue edge and shadow | 280 ms |
| Footer links | Growing underline | 300 ms |
| Editorial links | Growing underline | 300 ms |
| Hero directory | Accent edge | 280 ms |
| Services | Accent edge | 280 ms |
| Legal summaries | Accent edge and short reveal | 280–440 ms |
| Legal tabs and TOC | Local underline feedback | 220 ms |
| Policy links | Read-label emphasis | 200 ms |
| Planner choices | Border/shadow and icon feedback | 250–320 ms |
| Planner selected radio/step | Short selection settle | 300 ms |
| Planner chips and view buttons | Active inset indicator | 220 ms |
| Planner palette | Bounded swatch emphasis | 250 ms |
| Form fields and search | Focus border and halo | 200 ms |
| Planner stage content | Readable, short viewport reveal | 440 ms |
| Non-menu dialogs | Local opacity/translation entry | 260 ms |
| FAQ/details content | Short content entry | 340 ms |
| Toasts and assistant replies | Local arrival | 250 ms |
| Keyboard button activation | Brief brightness response | 180 ms |
| Validation summary | Short horizontal nudge | 300 ms |

The existing GSAP scenes, gallery transitions, 3D logo, scarf and menu choreography keep their owners. New feedback does not run perpetual cursor loops, move CTA hitboxes, or insert layers over controls. Content begins readable; IntersectionObserver and Web Animations are progressive enhancements. Newly added cards and planner rerenders are discovered, and removed observation targets are released.

OS reduced motion and the site's Motion setting disable added motion. Static focus, selection, hover colour and press states remain available. Explicit full-motion overrides continue to use the site's existing preference manager.

## Research and implementation provenance

Reviewed first-party libraries and documentation rather than importing every effect into the production payload:

- [Uiverse](https://uiverse.io/) — thousands of community UI elements; review source licensing on any copied element. The homepage listed 7,475 elements when researched.
- [Motion examples](https://motion.dev/examples) — button, dialog, layout, navigation and viewport examples. The gallery listed 551 patterns when researched; some examples require Motion+.
- [Motion hover](https://motion.dev/docs/hover) — gesture lifecycle and touch-safe hover behavior.
- [Motion reduced motion](https://motion.dev/docs/react-use-reduced-motion) — user preference handling.
- [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/) — responsive motion lifecycles and cleanup.
- [Codrops tutorials](https://tympanus.net/codrops/category/tutorials/) — editorial reveals, image transitions and kinetic typography.
- [Animista](https://animista.net/) — timing, entrance and emphasis references.

The new feedback code is authored for VELORYZ using browser CSS/Web Animations APIs. No claim is made that thousands of separate animations were copied, integrated, individually reviewed or tested. Existing upstream source credits remain in SOURCES.md.

## Verification

- JavaScript syntax and planner generator compilation pass.
- `tools/test-native-interactions.cjs` verifies native-pointer cleanup, press cleanup, dialog lifecycle, offscreen movement, touch pan, multi-pointer cancellation, native fields/canvas/range, disabled controls, keyboard activation, dynamic content, removed observers and reduced motion.
- Existing planner regression suite passes, including seven stages, validation, consent, draft privacy, imports and exports.
- Source/distribution feedback modules match exactly.

Run tests with `jsdom` available on NODE_PATH or installed locally:

```
node tools/test-native-interactions.cjs
node tools/test-project-blueprint.cjs
```

Live post-deployment checks are recorded separately below once completed.

### Live verification

Both production deployment runs succeeded (47264520441 and 47264689985). Browser checks confirmed `cursor:auto` on page/dialog surfaces, `cursor:pointer` on links, `cursor:text` in assistant/planner inputs, and zero `.studio-pointer`, `.atlas-touch` or `.touchx-mark` nodes after interaction.

Checked the homepage, studio menu open/close, Studio Desk open/close, planner Help open/close, Privacy, Terms, Refunds, documentation and design library. Verified card/CTA transition rules in the actual browser. In Reduced motion, the CTA transition computed to `none`; switching back to Full motion retained the native cursor. Touch cancellation and viewport-exit cleanup were covered by the automated event tests, not a physical touch-device test. Third-party source previews were not individually audited.
