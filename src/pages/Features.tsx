import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { useStore } from '../store/useStore';

const features = [
  { title: 'Photo intake with demo analysis + rule match', description: 'Upload a photo; filename and note keywords produce editable demo estimates and a matching CC&R rule. Gemini is optional.', route: '/report', tag: 'Photo intake' },
  { title: 'Notice generation in three tones', description: 'Draft friendly, formal or final warning notices from actual case records. Copy, print, or log a simulated send.', route: '/notices', tag: 'Communication' },
  { title: 'Violation lifecycle and audit timeline', description: 'Open a case to send a notice, record a fine, log an appeal, or resolve it with a dated activity trail.', route: '/violations', tag: 'Case management' },
  { title: 'Cure deadlines and overdue alerts', description: 'See approaching and overdue cure deadlines, then open the underlying case to take action.', route: '/#deadlines', tag: 'Follow-up' },
  { title: 'Fine ledger, payment records and CSV export', description: 'Issue fines from a case, record a demo payment or waiver, and download your ledger as CSV.', route: '/fines', tag: 'Finance' },
  { title: 'Inspection scheduling and field checklists', description: 'Choose properties, schedule a route, check each visit, and quick-log new violations in the field.', route: '/inspections', tag: 'Fieldwork' },
  { title: 'Property compliance scores and history', description: 'See scores calculated from open violations and inspect each property’s case and fine history.', route: '/properties', tag: 'Property records' },
  { title: 'HOA Copilot over live community data', description: 'Ask about overdue fines, street-level violations, compliance, or CC&R sections using current records.', route: '/assistant', tag: 'Copilot' },
  { title: 'Community KPIs and violation analytics', description: 'Explore open cases, outstanding fines, category distribution and eight weeks of reported and resolved activity.', route: '/', tag: 'Analytics' },
  { title: 'Rule-based generated community insights', description: 'Read concise findings calculated from your live community data, including common categories and overdue work.', route: '/#insights', tag: 'Insights' },
  { title: 'CC&R rules, fines and cure periods', description: 'Browse the community rule library with the default fine and cure period for every rule.', route: '/settings#rules', tag: 'Governance' },
  { title: 'Responsive workspace, no API key needed', description: 'Use core workflows on desktop or mobile with local demo analysis and browser-persisted data.', route: '/settings', tag: 'Workspace' },
];
export default function Features() {
  const { state } = useStore();
  const lifecycleRoute = state.violations.length ? `/violations/${state.violations[0].id}` : '/report';
  return <div className="page-stack"><PageHeader title="A complete community workflow" description="Twelve things you can do in StreetWise. Open any workflow and try it with live demo records." /><section className="flex flex-wrap items-center justify-between gap-5 rounded-xl border border-emerald-200 bg-emerald-50 p-6"><div className="flex items-start gap-3"><ShieldCheck size={24} className="mt-1 shrink-0 text-emerald-700" /><div><h2 className="font-semibold text-emerald-950">Built to work from the first visit</h2><p className="mt-1 max-w-xl text-sm leading-6 text-emerald-800">Fictional Willow Creek records are ready to explore. Changes stay in this browser, and you can reset the demo at any time.</p></div></div><Link className="btn-primary" to="/report"><Sparkles size={18} />Try photo intake</Link></section>
    <ol className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">{features.map((f, index) => <li key={f.title} className="grid gap-3 p-5 sm:grid-cols-[42px_1fr_auto] sm:items-center sm:gap-5 sm:p-6"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold tabular-nums text-slate-500">{String(index + 1).padStart(2, '0')}</span><div><p className="mb-1 text-xs font-medium text-emerald-700">{f.tag}</p><h2 className="font-semibold text-slate-900">{f.title}</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">{f.description}</p></div><Link className="btn justify-self-start whitespace-nowrap" to={index === 2 ? lifecycleRoute : f.route} aria-label={`Try ${f.title}`}>Try it<ArrowUpRight size={16} /></Link></li>)}</ol>
    <p className="muted flex items-start gap-2 text-xs leading-5"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />Local photo analysis uses filenames and notes, not image recognition. Notices and payments are simulated demo records. Your decisions remain yours.</p>
  </div>;
}
