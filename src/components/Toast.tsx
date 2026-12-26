import {createContext,useContext,useState,type ReactNode} from 'react';
import {CheckCircle2,X} from 'lucide-react';
const ToastContext=createContext<(message:string)=>void>(()=>{});
export function ToastProvider({children}:{children:ReactNode}){const [items,setItems]=useState<{id:number;text:string}[]>([]);const toast=(text:string)=>{const id=Date.now()+Math.random();setItems(items=>[...items,{id,text}]);setTimeout(()=>setItems(items=>items.filter(item=>item.id!==id)),4500)};return <ToastContext.Provider value={toast}>{children}<div className="toast-stack" role="status" aria-live="polite">{items.map(item=><div className="toast" key={item.id}><CheckCircle2 className="text-emerald-700 shrink-0"/><span>{item.text}</span><button aria-label="Dismiss notification" onClick={()=>setItems(items=>items.filter(i=>i.id!==item.id))}><X/></button></div>)}</div></ToastContext.Provider>}
export const useToast=()=>useContext(ToastContext);
