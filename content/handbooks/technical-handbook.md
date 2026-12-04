# VELORYZ Studio V2 — Technical and operations handbook

**Proposed engineering reference · 5 December 2026**

This is a verification-led guide, not a statement that every proposed integration is deployed. Public-facing instructions belong in the customer handbook. Sensitive runbooks, credentials and client-specific details belong in an access-controlled repository.

## 1. Architecture and source of truth

The inspected V2 repository contains a public route manifest and generated `dist` content. The current privacy notice identifies GitHub Pages, a private Supabase backend, Cloudflare email routing, a studio mailbox, browser storage, external payment providers and design previews. This is a source-level description; confirm the active deployment, processors, environment and ownership before changing the architecture.

| Component | Evidence or reference | Verification required |
|---|---|---|
| Route manifest | [content/routes.tsv](https://github.com/veloryzhere-prog/veloryz-studiov2/blob/main/content/routes.tsv) | Build and compare deployed routes |
| Site configuration | [content/siteConfig.json](https://github.com/veloryzhere-prog/veloryz-studiov2/blob/main/content/siteConfig.json) | Verify contacts, blank booking/social links and workspace URL |
| Generated docs | [dist/docs](https://github.com/veloryzhere-prog/veloryz-studiov2/tree/main/dist/docs) | Identify and modify the actual source generator, not only output |
| Static hosting | [GitHub Pages](https://docs.github.com/en/pages) | Deployment branch/artifact, custom domain, HTTPS |
| Backend | [Supabase documentation](https://supabase.com/docs) | Confirm project, region, RLS, roles and real endpoints |
| Mail routing | [Cloudflare Email Routing](https://developers.cloudflare.com/email-routing/) | Routing is not outbound transactional email delivery; test separately |

Keep a capability register containing route, product/version, feature, state (live/preview/planned/retired), evidence, owner and verified date. Do not list legacy V5 demonstrations as V2 production features. A route manifest proves intended navigation, not reachability.

## 2. Documentation standard

Use four content types: tutorials teach by doing; how-to guides solve a specific task; reference describes actual facts and contracts; explanations explain decisions. See [Diátaxis](https://diataxis.fr/) and [Google developer style guide](https://developers.google.com/style/).

Each article should have a stable ID and canonical URL, short task-focused title, intended role, product version, availability state, prerequisites, steps with expected outcomes, example or diagnostic, related links, owner and review date. Avoid a common giant handbook module embedded across unrelated articles. Link to it once instead. Use accessible headings, meaningful link labels and text alternatives for screenshots. Add real screenshots only after confirming the exact interface and redacting private information.

Build search from titles, summaries, aliases and headings; prioritise current applicable content, display product/version labels and provide a no-result support route. Provide a public changelog and archived versions. Update articles in the same release that changes their associated features.

## 3. Project intake and delivery semantics

Test intake using synthetic enquiries and the actual deployed interface. Distinguish draft created, user attempted send, server accepted (if applicable), reference assigned, notification queued, provider accepted, delivery failed, and human review. Never display a sent or booked state solely because an external email application opened.

For server-backed submissions, validate input on the server, minimise personal data, prevent duplicate writes with appropriate idempotency, and separate durable acceptance from email side effects. Test invalid input, double submission, network timeout, partial failure, provider retry and recovery. A non-secret project reference is not authentication. Avoid retrying ambiguous write operations without reconciliation.

## 4. API and integration reference template

The sampled existing API article mentions `/api/enquiries`, `/api/project-ai` and `/api/site` in historical source context. Their production contracts have not been confirmed. Do not publish them as usable public APIs without verifying the deployed implementation. For every confirmed API, record host, version, method/path, caller, authentication, permissions, request schema, examples, success and error schema, rate limits, idempotency, timeout, retry and deprecation. Document error examples from actual staging responses with fictional data. Keep private endpoints in restricted docs where appropriate.

Verify webhooks against the provider's signature and replay rules; reject unauthenticated callbacks. Separate server secrets from browser configuration. A frontend should not receive privileged service keys. [OpenAPI](https://spec.openapis.org/oas/latest.html) · [MDN HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP) · [OWASP API Security](https://owasp.org/API-Security/) · [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## 5. Identity, private workspaces and client data

Define roles and resource permissions separately. Anonymous visitors read published content; client access is limited to assigned resources; studio administration requires verified authorisation. Enforce checks on each protected request, not only the navigation menu. Invitations should be tested for intended recipient, expiry, reuse, wrong-project association and revocation. Check anonymous, correct member, unrelated member, revoked member and authorised admin. Use synthetic records. If a control is missing, log a release blocker rather than assuming it exists. Test reads, writes and storage objects independently.

Record access provisioning and removal, incident routes and credential rotation. Keep access tokens out of analytics, logs and support tickets. [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) · [Supabase Auth](https://supabase.com/docs/guides/auth).

## 6. Design systems, visual editing and media

Define tokens for typography, spacing, colour, surface, motion and focus. Make content reflow at narrow widths and browser zoom. Use semantic controls and responsive images. Validate sources and asset licences before import. Store attribution with the asset, including original URL, licence, author, modifications and restrictions. Test any available editor's preview/export against actual rendered output; undo, autosave, collaborative editing and publishing are not production claims until verified.

[MDN CSS](https://developer.mozilla.org/en-US/docs/Web/CSS) · [MDN responsive design](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design) · [GSAP docs](https://gsap.com/docs/v3/) · [Lenis](https://lenis.dev/) · [Three.js docs](https://threejs.org/docs/) · [LottieFiles](https://lottiefiles.com/).

## 7. Accessibility, animation and performance

Target WCAG 2.2 AA as an engineering acceptance baseline unless another requirement is agreed; do not claim conformance without testing. Review meaningful sequence, contrast, labels, keyboard use, visible focus, dialogs, zoom, reduced motion, alternatives to dragging, touch targets and errors. Test with keyboard and assistive technology, not only automated tools. Provide pause/stop controls where required; avoid motion that obscures essential interactions. Verify no scroll trapping or focus loss.

Use representative mobile hardware, throttled networks and realistic content. Track LCP, INP and CLS; recommended good thresholds are LCP ≤2.5 seconds, INP ≤200 ms and CLS ≤0.1 at the 75th percentile where field data exists. Lab results are not field measurements. Avoid unnecessary third-party requests, oversized assets and animation on hidden content. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Web Vitals](https://web.dev/articles/vitals) · [PageSpeed Insights](https://pagespeed.web.dev/) · [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion).

## 8. AI and assistance

The current privacy notice describes a local help guide; separate hosted AI functionality must have its own verified disclosure. Separate public retrieval, project assistance and private record access. Index approved material with version metadata and stable citations. Treat retrieved text as untrusted. Enforce allowed actions and authorisation outside the model. Require human approval for consequential decisions. Evaluate unsupported requests, fabricated quotes, prompt injection, privacy leaks, source relevance, multilingual questions and outage fallback. Never disclose provider keys or private prompts. [OWASP LLM project](https://genai.owasp.org/) · [OWASP prompt injection guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html).

## 9. Deployment, DNS, SEO and rollback

Determine the source build commands from the actual repository and reproduce them in a clean environment. Do not assume a framework command from an older studio repo. Build, run link checks, validate content, verify relative paths, deploy to a test environment and inspect the release before promoting. Record commit and artifact identifier. Verify DNS against the hosting provider's current instructions; check HTTPS and redirect behaviour. Generate sitemap entries only for canonical indexable public routes. Exclude private workspaces and internal drafts from discovery; robots.txt is not an access control.

Keep a tested previous release and a documented rollback process. Rollback of static content does not automatically roll back database migrations or external effects. Preserve evidence and obtain authorisation before destructive changes. [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site) · [Cloudflare DNS](https://developers.cloudflare.com/dns/) · [Google Search Central](https://developers.google.com/search/docs) · [Sitemaps](https://www.sitemaps.org/protocol.html).

## 10. Support and incident runbook

Triage by impact: suspected exposure or unauthorised payment requires urgent human assessment; broken core service requires priority investigation; individual functional issues need reproduction; cosmetic requests enter the normal backlog. Record affected route, environment, impact, start time, safe evidence and responsible owner. Do not publish unconfirmed outage or recovery dates. For suspected data incidents, contain access, preserve evidence securely, assess obligations under applicable laws, notify as required and document corrective action. Verify CERT-In applicability and reporting timelines separately; the incident clock is not reset by internal triage. [CERT-In](https://www.cert-in.org.in/) · [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/) · [GitHub status](https://www.githubstatus.com/) · [Cloudflare status](https://www.cloudflarestatus.com/) · [Supabase status](https://status.supabase.com/).

## 11. Commerce, promotions and analytics

Keep current quote configuration separate from illustrative historical pricing. Record total cost, tax status, currency, recurring charges, availability and terms. For promotions, record real price history, time window, eligibility and evidence. Do not fabricate scarcity, conceal fees, preselect paid extras or make cancellation unnecessarily difficult. Before enabling checkout, verify supplier identity, grievance details, licence delivery, payment reconciliation, refund trace and applicable e-commerce obligations. If the 2026 amendments apply, prepare for 1 January 2027 requirements including NCH convergence, complaint copies, sponsored labels and dark-pattern audits. Analytics should be configured according to the verified privacy and consent inventory.

## 12. Release evidence matrix

| Gate | Required evidence |
|---|---|
| Content | Route inventory, redirects, link results, version and owner |
| UI | Actual desktop/mobile screenshots and keyboard checks |
| Function | Synthetic test of each advertised action and failure path |
| Security | Authorisation matrix, secret scan, dependency review, incident plan |
| Accessibility | Automated and manual results with unresolved issues |
| Privacy | Provider and data inventory, consent/storage test, deletion test |
| Billing | Quote reconciliation, payment test, cancellation and refund workflow |
| Delivery | Build log, artifact, deployment check, rollback instructions |

Record pass, fail, not applicable or unverified. An unverified critical gate must not be relabelled as passed. Maintain the release record and update the public guide when a behaviour changes.
