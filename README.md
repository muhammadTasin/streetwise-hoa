# StreetWise HOA

A community operations workspace for HOA managers: track property concerns from inspection to resolution, draft resident notices, manage a fine ledger, and understand community compliance. It opens with fictional Willow Creek records and works without an account or API key. All changes are stored in the current browser.

## Twelve working features

1. Photo intake with editable **filename/note-based demo analysis**, estimates, and rule matching; optional Gemini image analysis.
2. Notice generation in Friendly, Formal, and Final Warning tones, with copy, print, and simulated delivery.
3. Violation lifecycle stepper and dated audit timeline.
4. Cure deadlines with overdue alerts and case links.
5. Fine issuance, simulated payment/waiver records, and CSV export.
6. Inspection scheduling, persisted field checklists, notes, and quick violation logging.
7. Property compliance scores and per-property violation/fine history.
8. HOA Copilot answers over current community records.
9. Dashboard KPIs, category distribution, and weekly reported/resolved analytics.
10. Rule-based community insights generated from live records.
11. Fictional CC&R library linked to default fines and cure periods.
12. Responsive keyboard-accessible workspace with browser persistence and reset.

The public `/features` page links to each workflow. Photo analysis in local mode does **not** recognize image contents. Estimate percentages are deterministic demo values. Notices are not delivered externally and ledger payments do not move money. Community rules and all resident data are fictional. Verify every finding with a person before taking action.

## Run

Requires a current supported Node.js version (Node 24 used for verification).

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

Stack: Vite, React 18, TypeScript, Tailwind CSS 3, React Router 6, Lucide, Recharts. No backend or login service. The seed has 24 properties, 30 violations, 12 notices, 10 fines, 6 inspections and 10 rules. Dates are relative to the first visit/reset. Settings → Reset demo data restores all collections and the community profile together.

## Optional Gemini

Default mode requires no configuration. For a private development experiment, set `VITE_GEMINI_API_KEY` in an ignored `.env.local`, then restart Vite. The adapter uses the requested `gemini-2.0-flash` REST endpoint; provider errors, retirement or malformed responses fall back explicitly to local mode. It accepts real image input for photo analysis and a current data snapshot for Copilot.

**Vite variables are public browser code. Never configure a secret Gemini key in a publicly deployed build.** A production Gemini integration needs a server-side secret proxy, outside this no-backend demo's scope. No key is set in the public deployment. Optional Gemini requests send the selected fictional records/photo to Google; the default local engine performs no such request.

## Deployment and rollback

`vercel.json` rewrites SPA deep links to the entry point. `public/_redirects` provides the Netlify equivalent. Deploy with `npx vercel --prod --yes`; the output directory is `dist`. Roll back hosting to the previous deployment from the provider dashboard. Browser-local records are independent of hosting versions.

## Verification and security notes

Build/type checking and interactive browser smoke checks are used; no automated test framework was added, as requested by the competition brief. Dependency versions are pinned by `package-lock.json`. Uploads are restricted to PNG/JPEG/WebP and 1 MB. Storage failures show a persistent warning rather than claiming durable saves. CSV strings are quoted and protected against formula injection.

The required React Router 6 currently retains upstream npm audit advisories. This app does not use SSR hydration or user-supplied redirect destinations. A strict short-path allowlist runs before initial router matching and in capture-phase history navigation, and persisted route IDs/references are validated to mitigate the reachable trailing-slash matching advisory. The complete upstream dependency fix requires moving to Router 7, which conflicts with the fixed competition stack. This limitation remains visible in `npm audit`; the app is a demo, not a production compliance system.
