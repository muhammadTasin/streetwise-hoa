import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Plus, MapPin, Play, CheckCircle2, ClipboardCheck, ArrowUpRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useToast } from '../components/Toast';
import { PageHeader } from '../components/ui';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { date } from '../lib/format';

export default function Inspections() {
  const { state, scheduleInspection, updateInspection } = useStore();
  const toast = useToast();
  const [showSchedule, setShowSchedule] = useState(false);
  const [area, setArea] = useState('');
  const [inspectionDate, setInspectionDate] = useState(new Date().toISOString().slice(0, 10));
  const [inspector, setInspector] = useState(state.profile.manager);
  const [propertyIds, setPropertyIds] = useState<string[]>([]);
  const [filter, setFilter] = useState('Active');
  const inspections = [...state.inspections].filter(i => filter === 'All' || (filter === 'Active' ? i.status !== 'Completed' : i.status === 'Completed')).sort((a, b) => a.date.localeCompare(b.date));
  function schedule(e: FormEvent) {
    e.preventDefault();
    if (!area.trim() || !inspector.trim()) { toast('Enter a route name and inspector'); return; }
    if (!propertyIds.length) { toast('Select at least one property for this route'); return; }
    scheduleInspection({ date: new Date(`${inspectionDate}T09:00:00`).toISOString(), area: area.trim(), inspector: inspector.trim(), status: 'Scheduled', propertyIds, findings: '' });
    setShowSchedule(false); setArea(''); setPropertyIds([]); toast('Inspection scheduled');
  }
  return <div className="page-stack">
    <PageHeader title="Inspection routes" description="Plan a route, walk the properties, and record what needs attention."><button className="btn-primary" onClick={() => setShowSchedule(true)}><Plus size={18} />Schedule inspection</button></PageHeader>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="muted text-sm">{state.inspections.filter(i => i.status === 'Scheduled').length} scheduled · {state.inspections.filter(i => i.status === 'In Progress').length} in progress</p><label className="flex items-center gap-2 text-sm">Show<select className="input !w-auto" value={filter} onChange={e => setFilter(e.target.value)}>{['Active', 'Completed', 'All'].map(s => <option key={s}>{s}</option>)}</select></label></div>
    {inspections.length ? <div className="grid items-start gap-5 xl:grid-cols-2">{inspections.map(i => {
      const checked = i.checkedPropertyIds || [];
      const completed = i.status === 'Completed';
      return <article className="card" key={i.id}><div className="flex items-start justify-between gap-3"><div><p className="muted mb-2 flex items-center gap-2 text-xs"><CalendarDays size={16} />{date(i.date)}</p><h2 className="text-lg font-semibold">{i.area}</h2><p className="muted mt-1 text-sm">{i.inspector} · {i.propertyIds.length} properties</p></div><StatusBadge status={i.status} /></div>
      {i.status === 'Scheduled' ? <><div className="my-5 space-y-2 border-y border-slate-100 py-4">{i.propertyIds.slice(0, 3).map(id => <p key={id} className="flex items-center gap-2 text-sm text-slate-600"><MapPin size={16} />{state.properties.find(p => p.id === id)?.address || id}</p>)}{i.propertyIds.length > 3 && <p className="muted pl-6 text-xs">+ {i.propertyIds.length - 3} more properties on this route</p>}</div><button className="btn-primary w-full" onClick={() => { updateInspection(i.id, { status: 'In Progress' }); toast('Inspection started. Check each property as you go.'); }}><Play size={16} />Start inspection</button></> : <div className="mt-5"><div className="mb-3 flex justify-between text-xs text-slate-600"><span>Route checklist</span><span className="tabular-nums">{checked.length} / {i.propertyIds.length} visited</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-emerald-600" style={{ width: `${i.propertyIds.length ? checked.length / i.propertyIds.length * 100 : 0}%` }} /></div><ul className="my-4 divide-y divide-slate-100">{i.propertyIds.map(id => <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-3"><label className="flex min-w-0 items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={checked.includes(id)} disabled={completed} onChange={e => updateInspection(i.id, { checkedPropertyIds: e.target.checked ? [...checked, id] : checked.filter(p => p !== id) })} />{state.properties.find(p => p.id === id)?.address || id}</label>{!completed && <Link to={`/report?property=${id}`} className="text-xs font-medium text-emerald-700 hover:underline">Quick log<ArrowUpRight className="ml-1 inline" size={13} /></Link>}</li>)}</ul><label className="label" htmlFor={`findings-${i.id}`}>Inspection notes</label><textarea id={`findings-${i.id}`} className="input min-h-20" value={i.findings} disabled={completed} placeholder="Record route findings and follow-up details…" onChange={e => updateInspection(i.id, { findings: e.target.value })} />{!completed ? <button className="btn-primary mt-4 w-full" disabled={checked.length !== i.propertyIds.length} onClick={() => { updateInspection(i.id, { status: 'Completed' }); toast('Inspection completed and checklist saved'); }}><ClipboardCheck size={18} />Complete inspection</button> : <p className="mt-4 flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 size={16} />Route complete. Checklist saved.</p>}{!completed && checked.length !== i.propertyIds.length && <p className="muted mt-2 text-xs">Visit each property to complete this route.</p>}</div>}</article>;
    })}</div> : <EmptyState title="No inspection routes here" description="Schedule a route to keep your community review on track." action={<button className="btn-primary" onClick={() => setShowSchedule(true)}>Schedule inspection</button>} />}
    {showSchedule && <Modal title="Schedule an inspection" onClose={() => setShowSchedule(false)}><form className="space-y-4" onSubmit={schedule}><div><label className="label" htmlFor="route-area">Route / area name</label><input id="route-area" className="input" required value={area} onChange={e => setArea(e.target.value)} placeholder="e.g. Maple Court weekly review" /></div><div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="route-date">Inspection date</label><input id="route-date" className="input" type="date" required value={inspectionDate} onChange={e => setInspectionDate(e.target.value)} /></div><div><label className="label" htmlFor="route-inspector">Inspector</label><input id="route-inspector" className="input" required value={inspector} onChange={e => setInspector(e.target.value)} /></div></div><fieldset><legend className="label">Properties ({propertyIds.length} selected)</legend><div className="max-h-52 space-y-2 overflow-auto rounded-lg border border-slate-200 p-3">{state.properties.map(p => <label className="flex items-center gap-3 py-1 text-sm" key={p.id}><input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={propertyIds.includes(p.id)} onChange={e => setPropertyIds(e.target.checked ? [...propertyIds, p.id] : propertyIds.filter(id => id !== p.id))} />{p.address}</label>)}</div></fieldset><div className="flex justify-end gap-2"><button className="btn" type="button" onClick={() => setShowSchedule(false)}>Cancel</button><button className="btn-primary" type="submit"><CalendarDays size={18} />Schedule inspection</button></div></form></Modal>}
  </div>;
}
