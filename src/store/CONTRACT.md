# Shared implementation contract
Root owns types.ts, data/seed.ts, store/useStore.tsx, lib/*, components/*, CSS, Layout, Dashboard, App/main and config. Do not edit them.

`useStore()` imported from `../store/useStore` returns `{state, createViolation, transitionViolation, sendNotice, issueFine, settleFine, scheduleInspection, updateInspection, updateProfile, resetDemo, storageError}`.
- state: StoreState from ../types.
- createViolation(input: Omit<Violation,'id'|'timeline'>): string returns id, atomic append with timeline. Caller navigate.
- transitionViolation(id:string,status:Status,action?:string): void. Adds timeline.
- sendNotice(input: Omit<Notice,'id'|'sentAt'>): void. Creates notice, transitions to Notice Sent and appends timeline. This is SIMULATED delivery.
- issueFine(violationId:string, amount?:number): void. Atomic fine/status/timeline, prevents duplicate unpaid fine.
- settleFine(id:string,status:'Paid'|'Waived'): void. Atomic fine/timeline. Payment is a demo record.
- scheduleInspection(input: Omit<Inspection,'id'|'checkedPropertyIds'>): void.
- updateInspection(id:string,patch:Partial<Inspection>): void.
- updateProfile(patch:Partial<HOAProfile>):void.
- resetDemo():void.
`useToast()` from ../components/Toast returns `(message:string)=>void`.
`PageHeader` from ../components/ui props `{title:string,description?:string,children?:ReactNode,eyebrow?:string}`.
`EmptyState` from ../components/EmptyState props `{title:string,description?:string,action?:ReactNode}`.
`StatusBadge` from ../components/StatusBadge props `{status:string}`.
`Modal` from ../components/Modal props `{title:string,onClose:()=>void,children:ReactNode}`. Mount conditionally; dialog handles focus/Esc.
`Stepper` from ../components/Stepper props `{status:Status}`.
`Timeline` from ../components/Timeline props `{events:TimelineEvent[]}`.
`money`, `date`, `relative`, `dayDiff`, `isoAfter`, `uid` from ../lib/format.
`downloadCsv(filename:string,rows:(string|number)[][])` from ../lib/csv.
`analyzePhoto(filename:string,note:string,rules:Rule[],photoDataUrl?:string):Promise<Analysis>` from ../lib/ai.
`generateNotice(violation:Violation,property:Property,rule:Rule,tone:Tone):Promise<{subject:string,body:string,source:string}>`.
`askCopilot(question:string,state:StoreState):Promise<{text:string,source:string}>`.
`communityInsights(state:StoreState):string[]`.
`AI_MODE` string 'Local demo' | 'Gemini enabled'.

Use tailwind utilities plus global CSS classes: `card` padded 24px white bordered rounded12; `btn` secondary button; `btn-primary` green; `btn-ai` indigo; `btn-danger`; `input`; `label`; `muted`; `table-wrap`; `data-table`; `badge`; `page-stack`; `ai-card`; `eyebrow`; `skeleton`; `icon-button`. Cards do not need shadow class. Consistent lucide icons 18px. Use <Link className="btn..."> for route actions. Tables global responsive CSS stacks tr/td on mobile; add data-label on cells. Form labels visible, button type=button inside forms when not submitting. Empty filter result needs CTA. Busy AI states skeleton and aria-live. No invented photo-model certainty: local detection based on name/notes and confidence is demo estimate. No real notice delivery or payments. All profile/property data fictional. Use anchor id on features dashboard insights and deadlines, settings rules. Root will resolve imports if needed.
