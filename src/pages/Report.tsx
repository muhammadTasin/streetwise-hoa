import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, ImagePlus, Loader2, Sparkles, UploadCloud, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useToast } from '../components/Toast';
import { PageHeader } from '../components/ui';
import { CATEGORIES, SEVERITIES, type Analysis, type Category, type Severity } from '../types';
import { analyzePhoto } from '../lib/ai';
import { isoAfter, money } from '../lib/format';

export default function Report() {
  const { state, createViolation } = useStore(); const toast = useToast(); const navigate = useNavigate(); const [params] = useSearchParams(); const fileInput = useRef<HTMLInputElement>(null);
  const [propertyId, setPropertyId] = useState(params.get('property') || ''); const [note, setNote] = useState(''); const [filename, setFilename] = useState(''); const [photo, setPhoto] = useState(''); const [busy, setBusy] = useState(false); const [reading, setReading] = useState(false); const [dragging, setDragging] = useState(false); const [error, setError] = useState(''); const [analysis, setAnalysis] = useState<Analysis | null>(null); const readingVersion = useRef(0); const [created, setCreated] = useState(false);
  const loadFile = (file?: File) => {
    if (!file) return; setError('');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { setError('Choose a PNG, JPEG, or WebP image.'); return; }
    if (file.size > 1024 * 1024) { setError('This image is too large. Choose an image no larger than 1 MB.'); return; }
    const version = ++readingVersion.current; setReading(true); setAnalysis(null); setPhoto(''); setFilename('');
    const reader = new FileReader(); reader.onload = () => { if (version !== readingVersion.current) return; const value = reader.result; if (typeof value !== 'string') { setError('Could not read this photo. Choose another image.'); setReading(false); return; } setPhoto(value); setFilename(file.name); setReading(false); };
    reader.onerror = () => { if (version === readingVersion.current) { setError('Could not read this photo. Choose another image.'); setReading(false); } }; reader.readAsDataURL(file);
  };
  const upload = (event: ChangeEvent<HTMLInputElement>) => { loadFile(event.target.files?.[0]); event.target.value = ''; };
  const drop = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); setDragging(false); if (!busy) loadFile(event.dataTransfer.files[0]); };
  const analyze = async () => {
    if (!photo || !propertyId || busy) return; setBusy(true); setError(''); setAnalysis(null);
    try { const result = await analyzePhoto(filename, note, state.rules, photo); setAnalysis(result); toast('Analysis ready for your review'); } catch { setError('Analysis could not be completed. Please try again.'); } finally { setBusy(false); }
  };
  const patch = (value: Partial<Analysis>) => setAnalysis(current => current ? { ...current, ...value } : current);
  const selectedProperty = state.properties.find(p => p.id === propertyId);
  return <div className="page-stack">
    <PageHeader title="AI violation detection" description="Upload evidence, review the finding, and create a clear case record."><Link to="/violations" className="btn"><ArrowLeft size={18} />All violations</Link></PageHeader>
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <section className="card space-y-6"><div><h2 className="font-semibold">Inspection evidence</h2><p className="text-sm text-slate-500 mt-1">Start with a photo and the property you inspected.</p></div>
        <div onDragOver={e => { e.preventDefault(); if (!busy) setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop} className={`relative rounded-xl border-2 border-dashed overflow-hidden ${dragging ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
          {photo ? <div className="relative"><img src={photo} alt="Uploaded inspection evidence" className="w-full h-64 object-contain" />{busy && <div className="absolute inset-0 bg-indigo-900/10 overflow-hidden"><div className="scan-line absolute left-0 right-0 h-1 bg-indigo-500 shadow-lg" /></div>}<button disabled={busy} type="button" className="icon-button absolute right-3 top-3 bg-white" aria-label="Remove photo" onClick={() => { readingVersion.current++; setPhoto(''); setFilename(''); setAnalysis(null); }}><X size={18} /></button></div> : <button type="button" disabled={busy || reading} className="w-full min-h-64 p-8 flex flex-col items-center justify-center text-center" onClick={() => fileInput.current?.click()}><span className="p-4 bg-white border border-slate-200 rounded-xl text-emerald-700 mb-4"><UploadCloud size={30} /></span><span className="font-semibold">{reading ? 'Reading your photo…' : 'Drop an inspection photo here'}</span><span className="text-sm text-slate-500 mt-2">or click to browse · PNG, JPEG, WebP · up to 1 MB</span></button>}
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Upload evidence photo" onChange={upload} disabled={busy || reading} />
        </div>
        {filename && <div className="flex justify-between items-center gap-3 text-sm"><span className="text-slate-600 truncate">{filename}</span><button type="button" className="text-emerald-700 font-medium shrink-0" disabled={busy} onClick={() => fileInput.current?.click()}>Change photo</button></div>}
        <label className="block"><span className="label">Property</span><select className="input" value={propertyId} disabled={busy} required onChange={e => setPropertyId(e.target.value)}><option value="">Select a property</option>{state.properties.map(p => <option key={p.id} value={p.id}>{p.address} — {p.ownerName}</option>)}</select></label>
        <label className="block"><span className="label">Inspector note <span className="font-normal text-slate-400">(optional)</span></span><textarea className="input min-h-28" value={note} maxLength={2000} disabled={busy} onChange={e => { setNote(e.target.value); setAnalysis(null); }} placeholder="For example: tall grass along the front sidewalk, bins left by the curb…" /></label>
        {error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg p-3">{error}</p>}
        <button type="button" className="btn-ai w-full justify-center" disabled={!photo || !propertyId || busy || reading} onClick={analyze}>{busy ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}{busy ? 'Analyzing evidence…' : analysis ? 'Analyze again' : 'Analyze with AI'}</button>
        <p className="text-xs text-slate-500 leading-relaxed">Local demo analysis matches filenames and notes to community rules. It does not recognize the contents of a photo. Review every suggestion before creating a case.</p>
      </section>
      <section className={analysis || busy ? 'ai-card' : 'card'} aria-live="polite" aria-busy={busy}>
        <div className="flex items-center gap-2 mb-5"><Sparkles size={18} className="text-indigo-600" /><h2 className="font-semibold">Review finding</h2>{analysis && <span className="ml-auto text-xs font-medium text-indigo-700 bg-indigo-50 px-2 py-1 rounded">{analysis.source}</span>}</div>
        {busy ? <div className="space-y-5"><p className="text-sm text-indigo-700">Checking the evidence against your community rules…</p><div className="skeleton h-44 rounded-lg" /><div className="skeleton h-10 rounded-lg" /><div className="skeleton h-24 rounded-lg" /><p className="sr-only">Analysis in progress</p></div> : analysis ? <form onSubmit={e => {
          e.preventDefault(); if (created || !selectedProperty) return;
          if (!analysis.description.trim() || !analysis.ruleCitation.trim()) { setError('Add a description and a rule citation before creating the case.'); return; }
          setCreated(true);
          const id = createViolation({ propertyId, category: analysis.category, severity: analysis.severity, status: 'Reported', description: analysis.description.trim(), photoDataUrl: photo, aiConfidence: analysis.confidence, analysisSource: analysis.source, ruleCitation: analysis.ruleCitation.trim(), reportedAt: new Date().toISOString(), cureDeadline: isoAfter(analysis.cureDays), inspector: state.profile.manager });
          toast('Violation created with evidence and a cure deadline'); navigate(`/violations/${id}`);
        }} className="space-y-5">
          <div className="rounded-lg bg-white/80 border border-indigo-100 p-3 text-sm text-indigo-900">{analysis.confidence}% {analysis.source === 'Local demo' ? 'demo estimate — based on filename and notes' : 'model estimate — inspector review required'}{analysis.fallback && <p className="mt-1">The online model was unavailable. Local demo analysis was used.</p>}</div>
          <div className="grid sm:grid-cols-2 gap-4"><label><span className="label">Category</span><select className="input" value={analysis.category} onChange={e => { const category = e.target.value as Category; const rule = state.rules.find(r => r.category === category); patch({ category, ...(rule ? { ruleCitation: rule.section, suggestedFine: rule.defaultFine, cureDays: rule.cureDays } : {}) }); }}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label><label><span className="label">Severity</span><select className="input" value={analysis.severity} onChange={e => patch({ severity: e.target.value as Severity })}>{SEVERITIES.map(s => <option key={s}>{s}</option>)}</select></label></div>
          <label className="block"><span className="label">Finding description</span><textarea className="input min-h-32" required maxLength={3000} value={analysis.description} onChange={e => patch({ description: e.target.value })} /></label>
          <label className="block"><span className="label">Matching CC&R rule</span><select className="input" value={analysis.ruleCitation} onChange={e => { const rule = state.rules.find(r => r.section === e.target.value); patch({ ruleCitation: e.target.value, ...(rule ? { category: rule.category, suggestedFine: rule.defaultFine, cureDays: rule.cureDays } : {}) }); }}>{!state.rules.some(r => r.section === analysis.ruleCitation) && <option value={analysis.ruleCitation}>{analysis.ruleCitation}</option>}{state.rules.map(r => <option key={r.id} value={r.section}>{r.section} — {r.title}</option>)}</select></label>
          <div className="grid grid-cols-2 gap-4"><label><span className="label">Cure period (days)</span><input type="number" className="input" min="1" max="365" required value={analysis.cureDays} onChange={e => patch({ cureDays: Number(e.target.value) })} /></label><label><span className="label">Suggested fine ($)</span><input type="number" className="input" min="0" max="10000" step="0.01" required value={analysis.suggestedFine} onChange={e => patch({ suggestedFine: Number(e.target.value) })} /></label></div>
          <label className="block"><span className="label">{analysis.source === 'Local demo' ? 'Demo estimate (%)' : 'Model estimate (%)'}</span><input className="input" type="number" min="0" max="100" required value={analysis.confidence} onChange={e => patch({ confidence: Number(e.target.value) })} /></label>
          <p className="text-xs text-slate-500">{money(analysis.suggestedFine)} is advisory. Creating this case does not issue a fine. Fines can be issued from the case detail using the community schedule or a custom amount.</p>
          <button type="submit" disabled={created || !propertyId} className="btn-primary w-full justify-center"><Check size={18} />Create violation</button>
        </form> : <div className="py-16 text-center"><div className="mx-auto rounded-xl bg-slate-50 w-16 h-16 flex items-center justify-center text-slate-400 mb-5"><ImagePlus size={30} /></div><h3 className="font-medium">Evidence first. A clear next step.</h3><p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto">Add a photo and property, then analyze to review the category, rule, and cure period here.</p></div>}
      </section>
    </div>
  </div>;
}
