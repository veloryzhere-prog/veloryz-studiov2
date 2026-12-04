# Architectural milestone documents

The static Start a Project and seven-stage planner offer a local PDF download, using the same model and renderer prepared for the backend email attachment. The generated document is A4, white (#fff), charcoal (#111), with #e5e5e5 hairlines, an unchanged official V silhouette rendered in monochrome, embedded Noto body/bold fonts and Courier tracking metadata.

Short briefs occupy one page; longer briefs occupy two pages maximum. Page one contains studio/client identification, scope and design reference, proposed deliverables, timeline, an exact 30/35/35 payment schedule and four trust notes. Page two summarizes additional client requirements. Complete original UTF-8 wording is embedded as original-brief.txt; truncation in summaries uses ellipses and the document explains where the full brief is retained. Generated invitation credentials are never passed to the PDF renderer.

## Identity and commercial status

The existing backend VZ-… registration remains authoritative. A deterministic display alias VLZ-YYYY-[12 hex characters] and ORD-MMDD-[same suffix] are derived from it. Keeping 12 characters avoids the severe collisions of a three-digit annual counter generated independently in static browsers. The original VZ reference is printed in the footer and retained in the email. Client tracking IDs use 12 hex characters from the normalized email digest; they grant no access. Private invitations remain the existing separately generated 128-bit single-use codes.

Before registration, local preview IDs are explicitly prefixed DRAFT and cannot imply a saved backend record. A successfully registered identity is reused only when the current brief exactly matches the stored submitted snapshot. Editing a brief returns the PDF to a local draft identity. Reference and order identifiers, client code, issue date and 14-day review date are generated from one shared model, so the matching email and PDF agree.

Public inputs never assert agreed commercial scope, payment status, a final invoice or completed human review. Specific client budget preferences can illustrate the 30/35/35 split; range/discussion budgets keep all amounts to be confirmed. Amounts are computed in integer minor units and the final milestone absorbs the rounding remainder. No deposit is due until the studio confirms scope and fee in writing. Gateways are named only once configured; no fictitious payment URL, tax registration, tax calculation, revision allowance or signature is invented. Ownership terms cover agreed custom work, with third-party licences preserved.

## Build, privacy and verification

The 2.4 MB uncompressed PDF engine is self-hosted and lazy-loaded only when the user requests a PDF. It includes fonts and does not upload the brief or fetch fonts from third parties. The existing application build regenerates the bundle from src/documents/browser-entry.js and copies its tiny loader to dist/vendor/creator/creator-proposal.js. Locked dependencies: pdf-lib 1.17.1, @pdf-lib/fontkit 1.1.1, regenerator-runtime 0.14.1. A print-optimized HTML template is also provided in the design preview.

Tests cover deterministic tracking identity, exact rounding (including odd totals), unspecified budgets, one/two-page limits, original Unicode attachment retention, HTML escaping, false review/payment claims, quick-form download integration, planner validation/import/export/consent, safe retries and popup accessibility. Rendered sample pages are visually inspected with Poppler. The sample preview is fictional; its demonstration login code is invalid.

The frontend can be deployed independently. The backend email/PDF replacement is staged in V1 draft PR #85 and remains subject to the earlier automatic-approval production-deployment block. It is not represented as live until explicitly approved, deployed and verified. The current sender remains the existing configured Gmail mailbox; contact@veloryz.online cannot be claimed as an authenticated From address without configuring and verifying its outbound sender. No new mail is sent by downloading a local PDF.

## References

- PDF-LIB APIs for custom fonts and embedded original files: https://pdf-lib.js.org/docs/api/classes/pdfdocument
- CBIC tax invoice guidance: https://cbic-gst.gov.in/gst-invoice-rules.html — a draft budget summary is not represented as a compliant tax invoice.
- MIT licence conditions: https://opensource.org/license/mit — third-party copyright/licence notices remain applicable.
- Noto Sans source and SIL OFL: https://github.com/notofonts/noto-fonts ; licence included at src/documents/OFL.txt. The regular face combines Noto Sans and Noto Sans Devanagari. The fixed-heading bold face is a retained-glyph-ID Latin subset of Noto Sans Bold.
