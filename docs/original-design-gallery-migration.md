# V2 original design gallery migration

Ported the expanded inventory from V1 commit bb8f26d1b9ffe392d9d2f014b6c99066813a65d6 into V2. V2 remains the browser UI and catalogue owner; the existing V1 source relay at https://veloryz.online is a dependency for archived/pinned HTML. No V1 changes are included. Publisher URLs can be tagged or retried untagged; cross-origin frame load is not evidence of a successful visual render. The build now redirects legacy fictional-demo routes to the original gallery. Run npm ci, install Python requirements, npm run build and browser-test before deployment. Existing generated detail/credit pages for added records require rebuild; direct gallery deep links work from the expanded catalogue. No production deployment performed.

A V2 review dialog provides per-record browser-local feedback drafts and JSON export. Legacy generated demo URLs are redirected to the correct record without dropping its ID. These are not synced with the V1 review database.
