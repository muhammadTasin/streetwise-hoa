import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDownUp, ChevronRight, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../store/useStore';
import { PageHeader } from '../components/ui';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { CATEGORIES, SEVERITIES, STATUSES } from '../types';
import { date, relative } from '../lib/format';

type SortKey = 'property' | 'category' | 'severity' | 'status' | 'reportedAt' | 'cureDeadline';
export default function Violations() {
  const { state } = useStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [status, setStatus] = useState(params.get('status') || '');
  const urlQuery = params.get('q') || ''; const urlStatus = params.get('status') || '';
  useEffect(() => { setQuery(urlQuery); setStatus(urlStatus); }, [urlQuery, urlStatus]);
  const [category, setCategory] = useState('');
  const [severity, setSeverity] = useState('');
  const [sort, setSort] = useState<SortKey>('reportedAt');
  const [ascending, setAscending] = useState(false);
  const propertyMap = useMemo(() => new Map(state.properties.map(p => [p.id, p])), [state.properties]);
  const rows = useMemo(() => state.violations.filter(v => {
    const p = propertyMap.get(v.propertyId);
    return (!status || v.status === status) && (!category || v.category === category) && (!severity || v.severity === severity) && `${v.id} ${p?.address} ${p?.ownerName} ${v.category} ${v.description}`.toLowerCase().includes(query.toLowerCase());
  }).sort((a, b) => {
    let result = 0;
    if (sort === 'property') result = (propertyMap.get(a.propertyId)?.address || '').localeCompare(propertyMap.get(b.propertyId)?.address || '');
    else if (sort === 'severity') result = SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity);
    else result = a[sort].localeCompare(b[sort]);
    return ascending ? result : -result;
  }), [state.violations, propertyMap, status, category, severity, query, sort, ascending]);
  const sortBy = (key: SortKey) => { if (sort === key) setAscending(!ascending); else { setSort(key); setAscending(true); } };
  const clear = () => { setQuery(''); setStatus(''); setCategory(''); setSeverity(''); };
  const column = (label: string, key: SortKey) => <th scope="col" aria-sort={sort === key ? ascending ? 'ascending' : 'descending' : 'none'}><button type="button" className="inline-flex items-center gap-2 text-left" onClick={() => sortBy(key)}>{label}<ArrowDownUp size={14} className={sort === key ? 'text-emerald-600' : 'text-slate-400'} /></button></th>;
  return <div className="page-stack">
    <PageHeader title="Violations" description="A clear record of every concern, from first report to resolution."><Link to="/report" className="btn-primary"><Plus size={18} />New violation</Link></PageHeader>
    <section className="card !p-0 overflow-hidden" aria-label="Violation records">
      <div className="p-5 border-b border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Community cases <span className="ml-2 text-sm font-normal text-slate-500">{state.violations.length} total</span></h2><span className="text-sm text-slate-500">{rows.length} matching records</span></div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex-1 min-w-[210px]"><span className="label">Search records</span><span className="relative block"><Search size={18} className="absolute left-3 top-3 text-slate-400" /><input className="input !pl-10" placeholder="Address, resident, category…" value={query} onChange={e => setQuery(e.target.value)} /></span></label>
          <label className="min-w-[150px] flex-1"><span className="label">Status</span><select className="input" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></label>
          <label className="min-w-[150px] flex-1"><span className="label">Category</span><select className="input" value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
          <label className="min-w-[120px] flex-1"><span className="label">Severity</span><select className="input" value={severity} onChange={e => setSeverity(e.target.value)}><option value="">All severities</option>{SEVERITIES.map(s => <option key={s}>{s}</option>)}</select></label>
          {(query || status || category || severity) && <button type="button" className="btn" onClick={clear}>Clear filters</button>}
        </div>
      </div>
      {rows.length ? <div className="table-wrap"><table className="data-table"><thead><tr>{column('Property', 'property')}{column('Category', 'category')}{column('Severity', 'severity')}{column('Status', 'status')}{column('Reported', 'reportedAt')}{column('Cure deadline', 'cureDeadline')}<th scope="col"><span className="sr-only">View case</span></th></tr></thead><tbody>{rows.map(v => {
        const p = propertyMap.get(v.propertyId); const overdue = v.status !== 'Resolved' && new Date(v.cureDeadline).getTime() < Date.now();
        return <tr key={v.id} className="cursor-pointer hover:bg-slate-50" onClick={() => navigate(`/violations/${v.id}`)}><td data-label="Property"><Link to={`/violations/${v.id}`} className="font-semibold text-slate-900 hover:text-emerald-700" onClick={e => e.stopPropagation()}>{p?.address || 'Unknown property'}</Link><div className="text-xs text-slate-500 mt-1">{p?.ownerName} · {v.id}</div></td><td data-label="Category">{v.category}</td><td data-label="Severity"><span className="inline-flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${v.severity === 'High' ? 'bg-red-500' : v.severity === 'Medium' ? 'bg-amber-500' : 'bg-slate-400'}`} />{v.severity}</span></td><td data-label="Status"><StatusBadge status={v.status} /></td><td data-label="Reported">{date(v.reportedAt)}</td><td data-label="Cure deadline"><span className={overdue ? 'text-red-700 font-medium' : 'text-slate-600'}>{v.status === 'Resolved' ? 'Completed' : relative(v.cureDeadline)}</span><div className="text-xs text-slate-400 mt-1">{date(v.cureDeadline)}</div></td><td data-label="Case"><Link className="icon-button" to={`/violations/${v.id}`} aria-label={`View ${v.category} case at ${p?.address}`} onClick={e => e.stopPropagation()}><ChevronRight size={18} /></Link></td></tr>;
      })}</tbody></table></div> : <div className="p-8"><EmptyState title="No violations match" description="Try another address or adjust your filters to find a case." action={<button className="btn" onClick={clear}><SlidersHorizontal size={18} />Clear filters</button>} /></div>}
    </section>
  </div>;
}
