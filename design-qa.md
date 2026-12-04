# Studio Blueprint QA — 4 December 2026

Source visual target: `/workspace/scratch/7d18d44fee44/generated_images/exec-ac5c5bb6-8417-4aba-963c-403ab74765f1.png` (1487 × 1058 image). User selected the first concept and authorised a light refinement.
Implementation: https://veloryzhere-prog.github.io/veloryz-studiov2/create/
Final screenshot: `/workspace/shared/blueprint-qa/final-desktop.jpg` (1363 × 936 CSS/browser pixels).
Combined visual comparison: `/workspace/shared/blueprint-qa/comparison-final.jpg`. Both images scaled proportionally to equal maximum width for composition review; height difference is recorded, rather than treated as an identical viewport.

## Comparison history

1. First desktop capture reproduced the intended three-column hierarchy, seven-stage rail, central questions and live brief without overlaps. [P1] The light logo variant lacked contrast on white. [P2] Continue sat below the first viewport.
2. Corrected the logo to the official dark wordmark. Made the action row sticky at the bottom of the form viewport. Refined left heading, selection typography and introductory line wrapping.
3. Post-fix browser capture shows the dark logo clearly and the action row fully visible (top 859, bottom 936, viewport height 936). No observed desktop horizontal overflow. No remaining actionable P0/P1/P2 desktop finding in the captured state.

## Fidelity surfaces

Typography: Arial/Helvetica sans-serif, near-black display text, readable form labels and gray supporting copy. No italic or serif fonts. Type weights and main display closely follow the selected direction; body copy is deliberately less dense than the old creator.
Spacing/layout: isolated planner stylesheet, 245px stage rail, flexible form column, 292px brief rail, ruled boundaries and 8px choice corners. Viewport height differences justify a sticky task footer rather than clipping controls. The right brief does not overlap the form.
Colors: white, very light gray rail, cobalt selected state and primary CTA. No decorative gradients or illustrations.
Assets: supplied official VELORYZ dark wordmark. Phosphor regular icons are self-hosted with original MIT licence, rather than handwritten approximations.
Copy/content: actual seven-stage workflow; contact@ for new projects, linked policies, explicit local save status, illustrative estimate labels and an email handoff. No claims of server submission, automatic email, account creation or approved pricing.
Focused regions inspected: header logo; selected and unselected choices; live brief; required-field feedback; action-row bounds and visibility; final review/handoff copy.

## Functional evidence

Browser: traversed Project → Business → Design → Scope → Investment → Contact → Review using local QA data. Required project-name feedback displayed. Booking checkbox revealed its detail selector. Estimate appeared after scope. All six prior stages displayed in review with edit controls. Missing acknowledgement blocked email preparation. The final dialog explicitly stated that nothing had been submitted; its mailto destination and subject were checked without sending email. PDF and editable JSON downloads completed. Reset removed the local QA draft while preserving the older creator draft.

DOM integration suite: verified stage-skipping checks, unsafe URL rejection, page-allowance defaults, conditional scope, budget/date/email validation, acknowledgement invalidation after edits, local/session separation, text/JSON/PDF generation, saved-draft restore, hostile text escaping, V5 and legacy V1 import normalisation, and invalid-format rejection.

Console: inspected output contained browser-extension metadata errors, not an observed application-origin exception.

## Boundaries and coverage

The local terminal.local preview returned Site Unavailable. Actual published Studio V2 was used for desktop browser verification.
A browser file-chooser import check lost its transport connection; browser-level reimport remains unverified. The newly exported and legacy import paths passed DOM integration tests separately.
Responsive CSS is implemented for tablet and mobile (single-column forms, stage selector and collapsible brief), but an actual narrow-screen browser capture is outstanding. Do not represent full responsive visual QA as passed.
There is no request-submission backend on this static Studio V2 page. Users send the prepared email through their own mail app. Delivery, automatic onboarding and access-code issuance are not claimed or tested.

## Checklist

- [x] Selected layout refined and applied to all seven stages.
- [x] Core flow and validation tested in browser and DOM integration suite.
- [x] Visible desktop contrast/continuation issues fixed and recaptured.
- [x] PDF/JSON downloads tested in browser.
- [x] V5/V1 imports tested in DOM integration suite.
- [ ] Browser import round trip.
- [ ] Actual mobile visual comparison.

final result: blocked
