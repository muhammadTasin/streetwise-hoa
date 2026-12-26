import type {ReactNode} from 'react';
import {Inbox} from 'lucide-react';
export function EmptyState({title,description,action}:{title:string;description?:string;action?:ReactNode}){return <div className="flex flex-col items-center justify-center gap-3 py-12 px-4 text-center"><span className="rounded-full bg-slate-100 p-4"><Inbox className="text-slate-500"/></span><h3 className="font-semibold">{title}</h3>{description&&<p className="muted max-w-sm">{description}</p>}{action}</div>}
export default EmptyState;
