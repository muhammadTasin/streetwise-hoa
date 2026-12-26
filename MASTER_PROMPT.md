# Domain: AI HOA & Property Violation Management System ("StreetWise HOA")

Why this one: few entities (properties, violations, notices, fines), clear workflow, AI is easy to demo, no legal or medical risk, and it shows well visually.

---

## MASTER PROMPT FOR CODEX (paste as ONE message)

```
You are a senior full-stack engineer working in a timed competition. You have 35 MINUTES to ship a polished, working, PUBLICLY DEPLOYED web app. Speed matters most. Do not ask me questions: make reasonable choices and keep going. I can only click Approve/Continue, so run every command yourself without stopping, including install, build, git, and deploy. Ship working features before nice-to-haves. If something blocks you for more than 2 minutes, pick a simpler approach and keep moving.

# PRODUCT
"StreetWise HOA": an AI-powered property governance platform for HOA managers and municipal code inspectors. It automates inspection workflows, AI violation detection from photos, resident notices, fine management, and compliance tracking.

# STACK (fixed, do not change)
- Vite + React 18 + TypeScript + Tailwind CSS v3 + react-router-dom v6 + lucide-react icons + recharts for charts.
- No backend. All data lives in a typed in-memory store persisted to localStorage, seeded with realistic demo data on first load. Add a "Reset demo data" button in Settings.
- "AI" layer: src/lib/ai.ts. Default mode is a deterministic local engine (keyword and rule based, with a simulated 600–900 ms "Analyzing…" delay) so the demo ALWAYS works with no API key. If import.meta.env.VITE_GEMINI_API_KEY exists, call the Gemini REST API (gemini-2.0-flash) instead, and fall back to local mode on any error. Never hardcode keys.
- SPA routing on Vercel: add vercel.json with {"rewrites":[{"source":"/(.*)","destination":"/"}]}.
- No login wall. The app opens straight to the dashboard as the demo user "Alex Morgan, HOA Manager, Willow Creek HOA".

# DATA MODEL (src/types.ts)
Property {id, address, unit, ownerName, ownerEmail, phone, lotType, complianceScore 0-100}
Violation {id, propertyId, category: 'Landscaping'|'Trash & Debris'|'Parking'|'Exterior Paint'|'Unapproved Structure'|'Noise'|'Pet'|'Signage', severity: 'Low'|'Medium'|'High', status: 'Reported'|'Notice Sent'|'Cure Period'|'Fined'|'Resolved'|'Appealed', description, photoDataUrl?, aiConfidence?, ruleCitation, reportedAt, cureDeadline, inspector, timeline: {at, action, by}[]}
Notice {id, violationId, type: 'Courtesy'|'Formal'|'Final'|'Fine', subject, body, sentAt, channel:'Email'|'Mail'|'Portal'}
Fine {id, violationId, propertyId, amount, status:'Unpaid'|'Paid'|'Waived', issuedAt, dueAt}
Inspection {id, date, area, inspector, status:'Scheduled'|'In Progress'|'Completed', propertyIds[], findings}
Rule {id, section, title, text, defaultFine, cureDays}
Seed data: 24 properties, 30 violations spread across every status, 12 notices, 10 fines, 6 inspections, and 10 CC&R rules (for example "§4.2 Lawn height must not exceed 6 inches", "§7.1 Trash bins must be stored out of street view"). Use realistic US addresses in a fictional "Willow Creek, Austin TX". Dates are relative to today, so some deadlines are overdue, some are due soon, and some are in the future.

# PAGES / ROUTES
1. /  Dashboard: 4 KPI cards (Open Violations, Overdue Cure Deadlines, Fines Outstanding $, Community Compliance %) with trend chips; a bar chart of violations by category; a line chart of violations reported vs resolved over the last 8 weeks; an "Upcoming deadlines" list; and an "AI Insights" card with 3 generated insights (for example "Landscaping violations up 40% this month, mostly on Maple Ct").
2. /violations  Data table with search, filters (status, category, severity), sortable columns, colored status badges, and a "New Violation" button. Clicking a row opens /violations/:id.
3. /violations/:id  Detail page with photo, AI analysis box, rule citation, a status stepper (Reported → Notice Sent → Cure Period → Fined → Resolved), a vertical timeline, and actions: "Generate Notice (AI)", "Issue Fine", "Mark Resolved", "Log Appeal". Each action updates the status, appends to the timeline, and shows a toast.
4. /report  "AI Violation Detection": a drag-and-drop or click photo upload (FileReader → dataURL, with preview), a property selector, and an optional note. Clicking "Analyze with AI" shows a scanning animation over the image, then returns: detected category, severity, confidence %, matching CC&R rule, suggested fine, cure days, and a plain-English description. The local engine bases its result on the file name and note keywords, falling back to a hash. The user can edit any field, then "Create Violation".
5. /notices  List of notices. The "Notice Composer" picks a violation and a tone (Friendly / Formal / Final Warning), then AI generates the subject and body with property, rule, deadline, and fine filled in. Includes Copy, a "Send" button (simulated, logged to the timeline), and Print (window.print with print CSS).
6. /fines  Fines ledger with totals (outstanding, collected, waived), Mark Paid / Waive actions, and CSV export.
7. /inspections  Upcoming route schedule as cards, "Schedule Inspection" in a modal, and a "Start inspection" checklist mode where you tick properties and quick-log a violation.
8. /properties  Property grid with compliance score ring, violation count, and a detail drawer showing that property's history.
9. /assistant  "HOA Copilot" chat: answers questions over the store (for example "Which properties have overdue fines?", "Summarize Maple Ct violations", "What does §4.2 say?"). Local mode uses intent matching over real store data, and Gemini mode is given a JSON snapshot. Show 4 suggested prompt chips.
10. /features  REQUIRED, public. Numbered feature claims (1–12), each with a one-line description and a "Try it →" link to the exact route. Judges will test 3 at random, so every claim MUST work.
11. /settings  HOA profile, fine schedule from the rules, AI mode indicator (Local vs Gemini), and Reset demo data.

# UI / UX SPEC (follow strictly: modern SaaS, not generic AI slop)
- Layout: fixed left sidebar (240px, collapsible to icons under 1024px, becomes a bottom-sheet drawer on mobile) + top bar with global search, a "Report Violation" primary button, a notification bell, and an avatar.
- Palette: background slate-50, surfaces white, text slate-900/600, primary emerald-600 (hover emerald-700), accent indigo-500 for AI features only (AI elements get a subtle indigo gradient border and a Sparkles icon). Status colors: Reported=slate, Notice Sent=blue, Cure Period=amber, Fined=red, Resolved=emerald, Appealed=violet. Severity uses dots, not big blocks.
- Typography: Inter (Google Fonts). Page titles text-2xl font-semibold tracking-tight; numbers use tabular-nums. Use an 8px spacing grid, rounded-xl cards, 1px slate-200 borders, shadow-sm only.
- Every list has a real empty state (icon + message + CTA), a loading skeleton during AI calls, and toasts for every action (build a tiny toast context; no heavy libs).
- Accessibility: semantic HTML, labeled inputs, focus-visible rings, 4.5:1 contrast, keyboard-navigable modals (Esc closes), aria-live on AI results.
- Responsive: test at 375px, 768px, and 1440px. Tables become stacked cards on mobile.
- Motion: 150–200ms transitions only, with a scan-line animation on AI analysis. Respect prefers-reduced-motion.
- Use lucide icons, never emojis as icons. Use consistent icon size 18px.
- Format money with Intl.NumberFormat USD. Dates use relative labels ("in 3 days", "2 days overdue" in red).

# FOLDER STRUCTURE
src/{types.ts, data/seed.ts, store/useStore.tsx (Context + reducer + localStorage), lib/{ai.ts, format.ts, csv.ts}, components/{Layout, Sidebar, Topbar, KpiCard, StatusBadge, Stepper, Timeline, Modal, Toast, EmptyState, DataTable}, pages/*}

# EXECUTION ORDER (stick to the time boxes)
1. (3 min) Scaffold: npm create vite@latest . -- --template react-ts, install deps, set up Tailwind, add vercel.json.
2. (8 min) Types, seed, store, layout, sidebar, routing.
3. (10 min) Dashboard, Violations list + detail, Report (AI detection), Notices composer.
4. (6 min) Fines, Inspections, Properties, Assistant, Features, Settings.
5. (3 min) Run `npm run build` and fix ALL TypeScript errors until it passes cleanly.
6. (5 min) Deploy, in this order:
   - git init, add a .gitignore (node_modules, dist, .env*), commit "feat: StreetWise HOA MVP".
   - gh repo create streetwise-hoa --public --source=. --push
   - npx vercel --prod --yes (if Vercel isn't linked, fall back to: npx netlify-cli deploy --prod --dir=dist).
   - Print the final Live URL, GitHub URL, and the /features URL.
7. Write a README.md with: one-paragraph pitch, feature list (same as /features), tech stack, how to run, and how to enable Gemini (VITE_GEMINI_API_KEY).

# QUALITY BAR
- Zero console errors, `npm run build` passes, and no TODOs or placeholder lorem ipsum.
- Every button does something real (updates state + toast). No dead links.
- Never commit secrets.
- Do not over-engineer: no tests, no auth, no backend.

When done, reply with ONLY: Live URL, GitHub URL, /features URL, and the list of 12 feature claims.
```

---

## Feature claims Codex should publish at /features (for reference)
1. AI photo violation detection with confidence + rule match
2. One-click AI notice generation in 3 tones
3. Violation lifecycle stepper with full audit timeline
4. Automatic cure-deadline tracking with overdue alerts
5. Fine issuance, payment/waiver tracking + CSV export
6. Inspection scheduling and in-field checklist mode
7. Property compliance scores + per-property history
8. HOA Copilot chat over live community data
9. Dashboard KPIs + category and trend analytics
10. AI-generated community insights
11. CC&R rule library linked to fines and cure periods
12. Fully responsive, accessible, works with no API key

---

## REVIEW PROMPT (for Gemini and Opus, run in parallel while Codex deploys)

```
Review this repo (StreetWise HOA, Vite+React+TS) for a timed hackathon. You have 5 minutes. Report ONLY blocking issues, ranked by severity:
1. Any /features claim that doesn't actually work (open each "Try it" route mentally and trace the code).
2. Build/TypeScript errors, runtime crashes, broken routes, SPA rewrite missing.
3. Secrets committed or API keys hardcoded.
4. Obvious UI breakage at 375px, missing empty/loading states, contrast or focus problems.
For each issue give: file:line, problem, and an exact minimal fix (code diff). No style nitpicks.
```

> Rule reminder: after the master prompt you can only click Approve/Continue. Use your one Optional Prompt (−1 point) only to pass along a review fix that is truly blocking.
