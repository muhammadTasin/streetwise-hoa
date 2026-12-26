import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Wallet, Check, X, ArrowUpRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useToast } from '../components/Toast';
import { PageHeader } from '../components/ui';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { date, dayDiff, money, relative } from '../lib/format';
import { downloadCsv } from '../lib/csv';

export default function Fines() {
  const { state, settleFine } = useStore();
  const toast = useToast();
  const [filter, setFilter] = useState('All');
  const fines = state.fines.filter(f => filter === 'All' || f.status === filter);
  const total = (status: string) => state.fines.filter(f => f.status === status).reduce((sum, f) => sum + f.amount, 0);
  function exportLedger() {
    downloadCsv('streetwise-fines.csv', [['Fine ID', 'Property', 'Violation', 'Amount USD', 'Status', 'Issued', 'Due'], ...fines.map(f => [f.id, state.properties.find(p => p.id === f.propertyId)?.address || f.propertyId, f.violationId, f.amount, f.status, date(f.issuedAt), date(f.dueAt)])]);
    toast('Fine ledger exported');
  }
  return <div className="page-stack">
    <PageHeader title="Fines & payments" description="A clear record of community charges and their resolution."><button className="btn" onClick={exportLedger} disabled={!fines.length}><Download size={18} />Export CSV</button></PageHeader>
    <div className="grid gap-4 sm:grid-cols-3">{[['Outstanding', 'Unpaid', 'text-slate-900'], ['Collected', 'Paid', 'text-emerald-700'], ['Waived', 'Waived', 'text-slate-500']].map(([label, status, color]) => <div className="card" key={status}><p className="muted text-sm">{label}</p><p className={`mt-2 text-3xl font-semibold tabular-nums ${color}`}>{money(total(status))}</p><p className="muted mt-2 text-xs">{state.fines.filter(f => f.status === status).length} fine records</p></div>)}</div>
    <section className="card !p-0 overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5"><h2 className="flex items-center gap-2 font-semibold"><Wallet size={18} />Fine ledger</h2><label className="flex items-center gap-2 text-sm text-slate-600">Status<select className="input !w-auto" value={filter} onChange={e => setFilter(e.target.value)}>{['All', 'Unpaid', 'Paid', 'Waived'].map(s => <option key={s}>{s}</option>)}</select></label></div>
    {fines.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Property / case</th><th>Amount</th><th>Due date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{fines.map(f => <tr key={f.id}><td data-label="Property / case"><Link className="font-medium text-slate-900 hover:text-emerald-700" to={`/violations/${f.violationId}`}>{state.properties.find(p => p.id === f.propertyId)?.address || 'Property record'}<ArrowUpRight className="ml-1 inline" size={14} /></Link><div className="muted mt-1 text-xs">{f.id} · Issued {date(f.issuedAt)}</div></td><td data-label="Amount" className="font-semibold tabular-nums">{money(f.amount)}</td><td data-label="Due date"><div>{date(f.dueAt)}</div>{f.status === 'Unpaid' && <div className={`mt-1 text-xs ${dayDiff(f.dueAt) < 0 ? 'text-red-700' : 'text-slate-500'}`}>{relative(f.dueAt)}</div>}</td><td data-label="Status"><StatusBadge status={f.status} /></td><td data-label="Actions">{f.status === 'Unpaid' ? <div className="flex flex-wrap gap-2"><button className="btn !px-3 !py-2 !text-xs" onClick={() => { settleFine(f.id, 'Paid'); toast('Payment recorded in demo ledger'); }}><Check size={14} />Mark paid</button><button className="btn !px-3 !py-2 !text-xs" onClick={() => { settleFine(f.id, 'Waived'); toast('Fine waived'); }}><X size={14} />Waive</button></div> : <span className="muted text-xs">Recorded</span>}</td></tr>)}</tbody></table></div> : <EmptyState title="No fines in this view" description="Try another status or issue a fine from a violation." action={<button className="btn" onClick={() => setFilter('All')}>Show all fines</button>} />}</section>
    <p className="muted text-xs">Payments and waivers are demo records. No money is collected through StreetWise.</p>
  </div>;
}
