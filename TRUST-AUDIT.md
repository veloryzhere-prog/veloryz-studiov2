# VELORYZ Studio V2 pre-launch audit

## Results

| Check | Result |
| --- | --- |
| Internal links in the header, drawer and footer | 44,889 links scanned. Zero broken internal destinations. |
| Public page metadata | 470 HTML files checked for title, description and five required Open Graph fields. Zero missing fields. |
| Public identity and copy | Zero founder or review route files, visible filler text, founder name matches or corporate registration claims. The studio brand avatar is the geometric monogram. |
| Contact channels | 708 email links and 348 WhatsApp links checked against the studio contact configuration. |
| Design references | 110 credited records and 110 live HTML demos. 96 have the Open-Source Reference label and 14 have the Source Reference label because the catalog records restrictions, asset-specific terms or unverified rights. |
| Payments and workspace | No visitor data-entry forms on these routes. The payment page directs clients to a verified invoice supplied outside this site. |
| Project enquiry | Six allowed fields. Email and WhatsApp preparation confirmed without sending a message. Browser storage contains no submitted brief details. |
| Browser interaction | Verified homepage navigation and credits, the project tour, catalogue filtering and live preview, both studio concept demos, and mobile enquiry layout. |
| Mobile and reduced motion | Verified a reachable project CTA, usable room controls, a static track, a CSS light field and 25 manually selected scarf stills. The four mobile scenes initiated zero WebGL contexts. |

The public previews use VELORYZ-built interactive HTML demonstrations with sample data. Upstream author, license and asset notices remain linked in Source credits. The old local preview URLs lead to their corresponding demos. Historical third-party legal notices keep their original attribution language.

## Reproduce the checks

```bash
npm ci
python -m pip install -r requirements.txt
npm run build
python tools/audit-trust.py
```

For the JavaScript unit checks, make JSDOM available in Node's module search path and run `node tools/test-project-enquiry.cjs` and `node tools/test-native-interactions.cjs`.

The audit covers the built V2 site and connected controls. Browser testing used Chromium with touch and reduced-motion emulation. It did not send mail, contact the WhatsApp recipient, process a payment or verify access to a private workspace. Mobile hardware performance was not benchmarked.

The public GitHub proof link points to this V2 repository. Unconfigured social profile, booking and workspace URLs are omitted. The discovery call has a request-by-email fallback. The client workspace preserves the existing authenticated V1 destination. The full-brief intake remains in the backend and the public V2 form uses the email and WhatsApp handoff. Changes to supplier identification, payment providers and IP language in project-specific agreements remain part of the actual project paperwork.
