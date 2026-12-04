# Source and motion map

The homepage combines several source implementations with the official VELORYZ media, catalog and Lenis scroll controller from [VELORYZ Studio](https://github.com/veloryzhere-prog/veloryz-studio/tree/57906858cdf3115464d1cf209977d7195a33aa1c/VELORYZ-Studio). The complete 8B Creative Agency and ONDA templates are available as separate local experiences.

## On the homepage

| Section | Source contribution |
| --- | --- |
| [Hero](dist/index.html#hero) | Craféx poster choreography adapted from upstream. The original VELORYZ model uses Naresh Khatri’s input controller. The studio light shader draws on GIATS, and the handoff uses an Aitezaz-inspired curtain. |
| [Design library](dist/index.html#work) | Bizarro’s upstream infinite linear and circular media and shaders. Codrops Scroll-Based Layout Animations and Scroll3DGrid inform the project index. Six upstream Lookbook shaders run on project thumbnails that receive pointer hover. |
| [3D design carousel](dist/index.html#carousel) | Codrops’ upstream cell transforms with VELORYZ catalog images, Lenis-driven GSAP ScrollTrigger, and perspective text. |
| [Project guides](dist/index.html#notes) | GSAP Vault’s MIT Image Clip Reveal adapted for the three guide covers. |
| [Design previews](dist/index.html#work) | Upstream Pixel Transition and Kinetic Type animate different entry points. Image Expansion Typography informs the thumbnail-to-detail animation. |
| [Services](dist/index.html#services) | ONDA’s sticky card stack with VELORYZ service descriptions and real catalog previews. |
| [Scarf](dist/index.html#scarf) | Astro Immersive Starter–style pinned scroll with the original 222 frames. The Mist seam uses the upstream Codrops effect. |
| [Interactive studies](dist/index.html#motion) | ITom’s damped camera and door proximity, Bruno Simon’s wheel and suspension math, and a GIATS-inspired light study. The section heading adapts Codrops Text Character Animations. |
| [Studio process](dist/index.html#studio) | The upstream Muhammad Asad spline and a Content Layout Transition adaptation. |
| [Contact](dist/index.html#contact) | 8B Creative Agency’s contact desk grid and section dividers, with VELORYZ’s own support channels. |
| Site menu and scroll | Image Tiles Menu’s staggered thumbnail treatment, grouped menu entrances, the official bundled Lenis runtime, and Velox-inspired magnetic controls. |

**Upstream module** identifies code sourced from the named project and adjusted for the studio as described. **Adapted technique** identifies a locally implemented motion or interaction based on that reference. The directory below covers all 30 reference destinations across the build.

| # | Reference | Working location | Integration |
| --- | --- | --- | --- |
| 1 | [Bruno Simon Folio 2025](https://github.com/brunosimon/folio-2025) | [Test track](dist/drive.html) | Upstream vehicle, wheel, suspension, and input math power the local test course. |
| 2 | [GIATS](https://github.com/Giats2498/giats-portfolio) | [Shader field](dist/motion/field/index.html) | Adapted technique. The studio shader uses pointer-responsive wakes, bands, depth, and live intensity, alongside a reusable landing-page viewer. |
| 3 | [Lenis interaction model](https://lenis.dev/) | [Work](dist/work/index.html) | Lenis drives the site scroll clock and the work page uses its viewport rhythm for clipped title motion. |
| 4 | [ITom](https://github.com/ITomPoland/portfolio-itom) | [Corridor](dist/motion/rooms/index.html) | Adapted upstream door-glance envelope and damped camera across four original VELORYZ rooms with catalog art. |
| 5 | [8B ONDA Design Studio](https://github.com/8bsite/design-studio-website-template) | [ONDA experience](dist/design-experience.html) | Upstream GSAP template and scenes, with the official mark, catalog previews and studio links. |
| 6 | [Aitezaz Portfolio](https://github.com/aitezazdev/Portfolio) | [Journey](dist/journey/index.html) | Adapted technique. A two-part scroll curtain reveals the project journey, and the original overlap timing is adapted to the landing-page image handoff. |
| 7 | [Andrew Woan](https://github.com/andrewwoan/woan-minecraft-folio) | [Playground](dist/motion/index.html) | Adapted technique. Studio hotspots pan the scene toward a room and navigate to its working interaction. |
| 8 | [8B Creative Agency](https://github.com/8bsite/creative-agency-website-template) | [Agency experience](dist/agency-experience.html) | Upstream Sillage GSAP template, grid, letter scene, expertise stack, process, and footer, populated with VELORYZ content. |
| 9 | [Original VELORYZ Motion Hub](https://veloryz.online/motion-hub/) | [Motion Hub](dist/motion-hub/index.html) | Fourteen chapters ported from the original Studio repository, with V2 route, asset, navigation and native-pointer integration. |
| 10 | [TSROW Studio](https://github.com/TSROW-Studio/Portfolio) | [Tabler in motion](dist/design/wireframe/index.html) | Adapted technique. A pointer-responsive wireframe moves across the Tabler design. |
| 11 | [Muhammad Asad](https://github.com/Masad791/Portfolio) | [Process](dist/process/index.html) | Upstream harmonic SVG spline animates the outline on the process page. |
| 12 | [Velox](https://github.com/sadeniemela/velox) | [Create](dist/create/index.html) | Adapted technique. The project creator combines a clean workspace with the studio Lenis driver, a scroll-linked brand signal and a phased form. |
| 13 | [Astro Immersive Starter](https://github.com/ooeygg/astro-immersive-starter) | [Scarf](dist/motion/scarf/index.html) | Adapted technique. The pinned scarf section maps Lenis and ScrollTrigger progress onto the frame sequence. |
| 14 | [Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) | [Logo controls](dist/motion/controls/index.html) | Upstream input manager coordinates held keys and pointer controls for the official logo. |
| 15 | [Cinematic 3D Scroll Experiences](https://github.com/JosephASG/codrops-cinematic-scroll-animations) | [Scroll-led design](dist/design/scroll-study/index.html) | Adapted technique. Scroll progress changes the image scale, rotation, and perspective on the Svelte GSAP design. |
| 16 | [Seam Transitions](https://github.com/codrops/SeamTransitions) | [Seam transitions](dist/transitions/index.html) | Eleven upstream effects selectable in one place, with Mist wired into the homepage scarf transition. |
| 17 | [Scroll-Based Layout Animations](https://github.com/codrops/ScrollBasedLayoutAnimations) | [Design library](dist/design/index.html) | Adapted technique. GSAP Flip moves the catalog between grid and list and reflows the homepage work composition into a contact sheet. |
| 18 | [On-Scroll 3D Carousel](https://github.com/codrops/3DCarousel) | [Perspective](dist/design/perspective/index.html) | Upstream 3D cell layout on the homepage and image warp in the dedicated perspective study. |
| 19 | [On-Scroll Perspective Grid](https://github.com/codrops/Scroll3DGrid) | [Depth grid](dist/design/depth/index.html) | Adapted technique. Artwork enters with local perspective while links and project text remain stable. |
| 20 | [Infinite WebGL Gallery](https://github.com/bizarro/infinite-webl-gallery) | [Reel](dist/design/reel/index.html) | Upstream linear wrapping media and shaders on the landing and Reel pages. |
| 21 | [Infinite Circular WebGL Gallery](https://github.com/bizarro/infinite-circular-webgl-gallery) | [Circular gallery](dist/design/orbit/index.html) | Upstream circular shaders and Media on the landing, dedicated gallery and ONDA experience. |
| 22 | [Lookbook Hover Effects](https://github.com/codrops/LookbookHoverEffects) | [Grilli Restaurant](dist/design/restaurant-study/index.html) | Six upstream effects are distributed over the homepage work cards. The Grilli page also uses Glass. |
| 23 | [Content Layout Transition](https://github.com/codrops/ContentLayoutTransition) | [Studio guides](dist/docs/studio/index.html) | Adapted technique. Guide collections open from a staggered card stack. |
| 24 | [Text Character Animations](https://github.com/codrops/TextCharacterAnimations) | [Documentation](dist/docs/index.html) | Adapted technique. SplitText varies the timing between the gallery title swipe and documentation glyph resolve. |
| 25 | [3D Text Animation](https://github.com/davidfaure/3d-text-animation-codrops) | [Wren editorial](dist/design/editorial-study/index.html) | Adapted technique. Individual glyphs travel in perspective around the Wren editorial design. |
| 26 | [Image Expansion Typography](https://github.com/codrops/ImageExpansionTypography) | [Design studies](dist/design/featured/index.html) | Adapted technique. Selected artwork grows from thumbnail bounds or enters through a clipped reveal. |
| 27 | [Kinetic Type Page Transition](https://github.com/codrops/KineticTypePageTransition) | [Compare designs](dist/design/compare/index.html) | Upstream kinetic type timeline transitions between selected design directions. |
| 28 | [Superfluid Layout](https://github.com/codrops/SuperfluidLayout) | [Sitemap](dist/sitemap/index.html) | Upstream TextReveal animates directory links with masked and rotated lines. |
| 29 | [Pixel Transition](https://github.com/codrops/PixelTransition) | [Help Centre](dist/help/studio/index.html) | Upstream overlay on the Help Centre, with a fast adapted pixel pattern for gallery and file openings. |
| 30 | [Image Tiles Menu](https://github.com/codrops/ImageTilesMenu) | [Support](dist/support/index.html) | Adapted technique. Support pathway tiles arrive in a stagger and react when focused. |

## Runtime and brand

- Lenis 1.3.27, official `smooth-scroll.js` and motion clock come from VELORYZ Studio. Native touch remains enabled. GSAP ScrollTrigger subscribes to the same Lenis clock. The [Lenis site](https://lenis.dev/) informed the scroll progress indicator and the pacing of the pinned scarf chapter. Motion handles control feedback. Three.js and OGL handle the model and gallery rendering.
- The original wordmark, vector mark, GLB and official catalog JSON are included. The 222 scarf WebP frames retain the 1440 × 810 resolution of the original artwork and render as a scroll-driven sequence. The browser catalog imports every enabled entry from the supplied source snapshot. The runtime reduces the exact metadata to what the UI displays and caches existing screenshots where available. A VELORYZ mark stands in for records with no bundled screenshot.
- Manrope and Instrument Sans are the homepage display and reading typefaces, with IBM Plex Mono for technical metadata. Gabarito and Onest are bundled for the standalone source layouts.
- The archive includes notices where upstream code executes. Adapted techniques use VELORYZ presentation and assets.
