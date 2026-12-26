# StreetWise HOA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:dispatching-parallel-agents. Execute bounded ownership assignments, then fresh independent review and verification.

**Goal:** Ship the eleven-route StreetWise HOA demo and its twelve verifiable feature claims.
**Architecture:** Typed React context/reducer is the single owner of browser-persisted data. Pages call domain actions; selectors compute all summaries. Local demo analysis works without a key; optional Gemini falls back explicitly.
**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS v3, react-router-dom v6, lucide-react, recharts.
**Spec:** docs/superpowers/specs/2026-12-26-streetwise-design.md and MASTER_PROMPT.md.

## Global constraints
- No backend, auth, real transactions, committed credentials or automated test framework.
- Fictional 24 properties, 30 violations, 12 notices, 10 fines, six inspections and ten rules.
- All eleven routes and twelve features work; disclose deterministic local analysis.
- Preserve user prompt. Root owns scaffold, types, seed, store, shared UI, layout, dashboard, AI, CSS and integration.

## Tasks
- [ ] Root: research requested dependency versions, audit packages before publishing, scaffold and define types/API. Verify dependency install and TypeScript resolution.
- [ ] Worker A exclusively owns Violations.tsx, ViolationDetail.tsx, Report.tsx, Notices.tsx. Implement filters, lifecycle actions, upload/analyze/edit/create, three-tone composer and simulated delivery. Verify create→notice→fine→resolve through browser.
- [ ] Worker B exclusively owns Fines.tsx, Inspections.tsx, Properties.tsx, Assistant.tsx, Features.tsx, Settings.tsx. Implement actual data actions and linked claims. Verify ledger export, inspection checklist, property history, local chat and reset.
- [ ] Root: build shared components and dashboard analytics. Verify fresh npm run build, responsive screenshots, and empty/loading states.
- [ ] Fresh reviewers: inspect correctness/React/TypeScript and security, one consolidated pass each, no overlapping implementation ownership.
- [ ] Root: apply blockers, rerun build and browser smoke, dependency/secret scan; write README; commit and create requested public repo; deploy Vercel or Netlify and verify public deep routes. Return exact URLs and twelve qualified claims.

## Secret AI integration follow-up
- [ ] Worker: own api/ai.mjs; implement stateless validated task proxy, server-only secret, sanitized errors, bounded provider requests. Verify health and malformed task cases without provider calls.
- [ ] Root: remove direct browser Gemini adapter; send minimal task data to /api/ai; preserve local fallback. Update local database UI and documentation. Verify fresh build and no secret/provider-key strings in assets.
- [ ] Security and TypeScript reviewers: review new endpoint/client boundary and quota controls. Root: resolve concrete findings, verify deployed real notice/copilot generation, source/bundle credential absence, and all data stays browser-local.
