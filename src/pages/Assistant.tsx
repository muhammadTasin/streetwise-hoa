import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Sparkles, ArrowUp, RotateCcw, Bot, UserRound, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useToast } from '../components/Toast';
import { PageHeader } from '../components/ui';
import { AI_MODE, askCopilot } from '../lib/ai';

type Message = { role: 'user' | 'assistant'; text: string; source?: string };
const prompts = ['Which properties have overdue fines?', 'Summarize Maple Ct violations', 'What does §4.2 say?', 'Give me a community compliance summary'];
export default function Assistant() {
  const { state } = useStore();
  const toast = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => { bottom.current?.scrollIntoView({ block: 'nearest' }); }, [messages, busy]);
  async function ask(text: string) {
    if (!text.trim() || busy) return;
    setQuestion(''); setError(''); setMessages(current => [...current, { role: 'user', text: text.trim() }]); setBusy(true);
    try { const answer = await askCopilot(text.trim(), state); setMessages(current => [...current, { role: 'assistant', text: answer.text, source: answer.source }]); }
    catch { setError('Copilot could not answer. Try sending your question again.'); toast('Copilot could not answer. Please try again.'); }
    finally { setBusy(false); }
  }
  function submit(e: FormEvent) { e.preventDefault(); void ask(question); }
  return <div className="page-stack"><PageHeader title="HOA Copilot" description="Ask a question. Get an answer grounded in your current community records."><span className="badge !bg-indigo-50 !text-indigo-700"><Sparkles size={14} />{AI_MODE}</span></PageHeader>
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_260px]"><section className="ai-card overflow-hidden !p-0"><div className="flex items-center justify-between border-b border-indigo-100 p-5"><div className="flex items-center gap-3"><div className="rounded-lg bg-indigo-100 p-2 text-indigo-700"><Sparkles size={20} /></div><div><h2 className="font-semibold">Your community, in context</h2><p className="muted mt-1 text-xs">Live records from {state.profile.name}</p></div></div><button className="icon-button" disabled={!messages.length || busy} onClick={() => { setMessages([]); setError(''); toast('Conversation cleared'); }} aria-label="Clear conversation" title="Clear conversation"><RotateCcw size={18} /></button></div>
    <div className="min-h-[350px] max-h-[520px] space-y-5 overflow-y-auto p-5" aria-live="polite" aria-busy={busy}>{!messages.length && <div className="py-7"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Bot size={24} /></div><h3 className="text-xl font-semibold">What needs your attention?</h3><p className="muted mt-2 max-w-md text-sm leading-6">Find overdue fines, look up community rules, or get a quick picture of compliance. Start with a question below.</p><div className="mt-6 grid gap-2 sm:grid-cols-2">{prompts.map(p => <button key={p} onClick={() => void ask(p)} disabled={busy} className="rounded-lg border border-indigo-100 bg-white p-3 text-left text-sm text-indigo-800 transition-colors hover:bg-indigo-50">{p}</button>)}</div></div>}{messages.map((message, index) => <div key={index} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>{message.role === 'assistant' && <div className="mt-1 shrink-0 text-indigo-600"><Bot size={18} /></div>}<div className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'bg-slate-100 text-slate-900' : 'border border-indigo-100 bg-white'}`}><p className="whitespace-pre-wrap">{message.text}</p>{message.source && <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-indigo-700">{message.source} · Current community records</p>}</div>{message.role === 'user' && <UserRound size={18} className="mt-3 shrink-0 text-slate-400" />}</div>)}{busy && <div className="flex items-start gap-3"><Sparkles size={18} className="mt-2 text-indigo-600" /><div className="w-3/4 space-y-2 rounded-xl border border-indigo-100 bg-white p-4" role="status"><span className="text-xs text-indigo-700">Reviewing your community records…</span><div className="skeleton h-3 w-full" /><div className="skeleton h-3 w-3/4" /></div></div>}{error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}<div ref={bottom} /></div>
    <form onSubmit={submit} className="border-t border-indigo-100 bg-white p-4"><label htmlFor="copilot-question" className="sr-only">Ask HOA Copilot</label><div className="flex gap-2"><input id="copilot-question" className="input" value={question} onChange={e => setQuestion(e.target.value)} maxLength={1500} disabled={busy} placeholder="Ask about properties, fines, violations or rules…" /><button className="btn-ai !px-3" type="submit" disabled={busy || !question.trim()} aria-label="Send question"><ArrowUp size={20} /></button></div><p className="muted mt-2 text-xs">Answers describe demo records. Review rules and case details before taking action.</p></form></section>
    <aside className="space-y-4"><div className="card"><ShieldCheck size={22} className="text-emerald-700" /><h2 className="mt-3 font-semibold">Connected to your records</h2><p className="muted mt-2 text-sm leading-6">Copilot reads the current state of this demo, including your latest changes.</p><dl className="mt-5 space-y-3 text-sm">{[['Properties', state.properties.length], ['Violations', state.violations.length], ['Fine records', state.fines.length], ['CC&R rules', state.rules.length]].map(([label, value]) => <div key={label} className="flex justify-between"><dt className="text-slate-600">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}</dl></div><p className="muted px-1 text-xs leading-5">Local demo uses rule and intent matching. Gemini, when configured, receives a snapshot of these fictional community records.</p></aside></div>
  </div>;
}
