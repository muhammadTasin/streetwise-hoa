import type {Status} from '../types';
import {Check} from 'lucide-react';
export function Stepper({status}:{status:Status}){const steps=['Reported','Notice Sent','Cure Period','Fined','Resolved'];const current=steps.indexOf(status);return <div><ol className="stepper">{steps.map((step,i)=><li key={step} className={i<=current?'complete':''}><span className="step-circle">{i<current?<Check/>:i+1}</span><span>{step}</span></li>)}</ol>{status==='Appealed'&&<p className="text-violet-700 text-sm mt-4">An appeal is under review. The full case history is preserved below.</p>}</div>}
export default Stepper;
