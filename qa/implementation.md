# Editorial implementation and release checks

Base `bdf2c7c894bc72389cb26daf07cedd6b318aa8ea` from `veloryzhere-prog/veloryz-studiov2/main`. Draft branch `feat/v2-editorial-blueprint`. The branch does not publish the redesign. `qa/footer-proposal.html` puts the approved footer next to the approval-only proposal and is outside `dist/`.

## Route and build evidence

A fresh baseline build found 56 configured public pages, 26 current guide pages, 748 enabled products and 940 aliases, including legacy guide destinations, per-design viewer routes and old study routes. The branch adds one configured case study. The route audit parses 1,782 HTML documents, including standalone upstream and communication-design documents. It exposes link and asset findings by shell rather than treating source exports as public marketing routes.

The original homepage HTML is byte-identical. SHA-256 is `2a30c844320324a50b6e5ef6f989804b3fda99d386086403cccb64c17e6a31d7`. Chromium captured six widths in both motion modes with time-varying video masked. The full-build before/after browser dependency checks matched. Existing tracked homepage bundles were preserved because the Pages workflow serves them directly. The audited homepage style scope derives from the V2 surface attributes emitted only for non-home pages.

Run from the repository root:

```sh
npm ci
python -m pip install -r requirements.txt playwright
python scripts/build_pages.py --manifest marketplace-qa/generated.json
python tools/check_v2_generation.py marketplace-qa/generated.json
python tools/audit_v2_site.py --output marketplace-qa/routes.json
npm run build
node tools/test-design-marketplace.mjs
python tools/test_design_marketplace_browser.py
python tools/test_v2_editorial_browser.py
python tools/audit_original_previews.py
python tools/capture_v2.py dist marketplace-qa/screenshots
```

A system Chromium executable can be selected with `MARKETPLACE_CHROMIUM` or `--chromium` for the capture tool. The fixture suite serves labelled upstream documents. The separate upstream probe uses live requests, performs no submission, and records only a preliminary render signal.

| Priority | Implemented and verified | Remaining release evidence |
| --- | --- | --- |
| C01 | Generated Pages manifest and parity check, approved footer across eligible shells, cancellation output and Motion Hub links. | Content of third-party demo exports remains independently maintained. |
| C02 | Image-led Work index and three case studies. Existing motion and commerce concepts are still playable. | Independent design review and additional art direction signoff. |
| C03 | Exact 110 core preview routes in Chromium fixtures, 748 priced detail IDs in static checks, unknown ID state and isolated sources. | 20 render candidates, 73 unverified and 17 reference-only among the 110 records probed. Live source and asset status need human review. |
| C04 | Scoped editorial grid on standard, documentation and work shells. Existing specialist shells retain their controls. | Physical-device review and accessibility signoff. |
| H01 | Instrument Sans and Geist specimens in real UI captures, including responsive layouts. Local font notices. | Multilingual font matrix and formal contrast review. |
| H02 | All 748 records searchable by default, explicit core and saved scopes, shareable filters and keyboard removal controls. | Additional search and storage-denied review. |
| H03 | Single-column detailed cards on narrow screens, stable preview controls and accessible browse focus. | Physical iOS and Android confirmation. |
| H04 | Native cursor checks, local menu and drawer focus, image-scale and fill treatments, motion-aware and press feedback. | Firefox/WebKit, guided touch comparison and broader interaction traces. |
| H05 | Shared footer generation and unpublished policy-forward preview. | Owner approval for any integration of the proposal. |
| H06 | Existing seven stages, browser-size refinements, focused validation, connected transport exercised with fixtures, PDF and JSON tests. | Production transport and inbox require separately authorized QA. |
| H07 | Motion preference-aware scoped CSS, native fallback and on-page motion settings. | Field Core Web Vitals, real-device motion traces and full WCAG review. |
| M01 | Searchable handbook and chapter routes, responsive category rail and contents, legacy guide redirects. | Generated translation packs unavailable locally, so release verification is pending. |
| M02 | Service, process, contact and report layout, preview-before-email for reports. | Broader content review across all secondary routes. |
| M03 | Font and interaction provenance, audited route snapshots and published-source separation. | Independent design review and production QA. |

The older quick-enquiry test targets a form already replaced by the seven-stage planner on main. The trust audit reports pre-existing missing metadata in standalone communication-design exports and assumes that legacy quick-enquiry form. Legal locale verification requires the real translation packs generated by the Pages workflow. No production enquiry, payment, email or WhatsApp message was sent.
