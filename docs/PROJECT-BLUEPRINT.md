# Studio Blueprint project setup

The `/create/` page uses the selected three-column Studio Blueprint design: stage navigation, current form and live brief. It replaces the isolated V4 creator on this route, leaving V4 assets available for legacy exports and reference.

Seven stages: Project, Business, Design, Scope, Investment, Contact and Review. The responsive layout reduces to stage selection and an expandable brief on small screens. Existing policies remain linked at the bottom.

## Source and build

- `scripts/project_blueprint.py`: isolated page shell.
- `src/project-blueprint.js`: planner source; copy to `dist/project-blueprint.js` after changes.
- `dist/project-blueprint.css`: planner styling.
- `scripts/build_pages.py`: page generation.
- `assets/planner-icons`: Phosphor regular icons; original MIT licence included.

The planner uses the existing DOM-free planning rules and PDF proposal utility. Range calculations are illustrative. It does not treat selected third-party references as licensed assets or use arbitrary URL query prices.

## Storage and imports

Project answers are stored under `veloryz.blueprint.v5` in localStorage. Contact details, notes, reply preference and enquiry acknowledgement use sessionStorage. Contact details and acknowledgement are excluded from editable JSON downloads. A full text brief includes the contact details explicitly entered. Files are generated on the user's device.

JSON imports support version 5 Studio Blueprint and the previous version 1 `veloryz-project-brief` format. Imports are size-limited, normalised through an allowlist, reset the enquiry acknowledgement and require confirmation before replacing current answers. Legacy local drafts are offered for recovery rather than erased. Existing drafts are not sent to an external API.

## Handoff boundary

This Studio V2 site has no request-submission backend. The final action prepares a mailto draft for `contact@veloryz.online`. The client downloads the full brief, attaches it and sends through their email app. The interface does not display a submitted receipt, generate client IDs, issue access codes, create accounts or claim automatic email delivery. Those operations require a separately verified backend.

## Verification

Install the Python requirements to generate pages. For DOM integration tests, install `jsdom@26.1.0` in a development environment and run `node tools/test-project-blueprint.cjs`. Tests cover required fields and stage skipping, unsafe reference URLs, numeric allowance defaults, conditional features, budget/date/email validation, consent invalidation after edits, handoff text, persistence separation, PDF/JSON/text exports, restoration and safe rendering of imported text. Browser visual QA is separate from these tests.
