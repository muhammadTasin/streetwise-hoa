import {createContext,useContext,useReducer,useEffect,useState,type ReactNode} from 'react';
import type {StoreState,Violation,Status,Notice,Inspection,HOAProfile,Fine} from '../types';
import {STATUSES,CATEGORIES,SEVERITIES} from '../types';
import {createSeed} from '../data/seed';
import {uid,isoAfter} from '../lib/format';
const KEY='streetwise-hoa-v1';
type Action = {type:'create';input:Violation}|{type:'transition';id:string;status:Status;action:string}|{type:'notice';input:Notice}|{type:'fine';id:string;amount?:number}|{type:'settle';id:string;status:'Paid'|'Waived'}|{type:'inspection';input:Inspection}|{type:'updateInspection';id:string;patch:Partial<Inspection>}|{type:'profile';patch:Partial<HOAProfile>}|{type:'reset'};
function event(action:string){return {at:new Date().toISOString(),action,by:'Alex Morgan'}}
function reducer(state:StoreState,action:Action):StoreState {
 let next=state;
 switch(action.type){
 case 'create':if(!state.properties.some(p=>p.id===action.input.propertyId))return state;next={...state,violations:[action.input,...state.violations]};break;
 case 'transition':next={...state,violations:state.violations.map(v=>v.id===action.id?{...v,status:action.status,timeline:[...v.timeline,event(action.action)]}:v)};break;
 case 'notice':{const v=state.violations.find(v=>v.id===action.input.violationId);if(!v||v.status==='Resolved')return state;next={...state,notices:[action.input,...state.notices],violations:state.violations.map(item=>item.id===v.id?{...item,status:['Reported','Notice Sent'].includes(item.status)?'Notice Sent':item.status,timeline:[...item.timeline,event(`${action.input.type} notice sent via simulated ${action.input.channel}`)]}:item)};break;}
 case 'fine':{const v=state.violations.find(v=>v.id===action.id);if(!v||v.status==='Resolved'||state.fines.some(f=>f.violationId===v.id&&f.status==='Unpaid'))return state;const rule=state.rules.find(r=>r.section===v.ruleCitation);const amount=action.amount??rule?.defaultFine??75;if(!Number.isFinite(amount)||amount<=0)return state;const fine:Fine={id:uid('F'),violationId:v.id,propertyId:v.propertyId,amount,status:'Unpaid',issuedAt:isoAfter(0),dueAt:isoAfter(30)};next={...state,fines:[fine,...state.fines],violations:state.violations.map(item=>item.id===v.id?{...item,status:'Fined',timeline:[...item.timeline,event(`Fine issued: $${amount}`)]}:item)};break;}
 case 'settle':{const f=state.fines.find(f=>f.id===action.id);if(!f||f.status!=='Unpaid')return state;next={...state,fines:state.fines.map(item=>item.id===f.id?{...item,status:action.status}:item),violations:state.violations.map(v=>v.id===f.violationId?{...v,timeline:[...v.timeline,event(`Fine ${f.id} ${action.status.toLowerCase()} (demo ledger)`)]}:v)};break;}
 case 'inspection':next={...state,inspections:[action.input,...state.inspections]};break;
 case 'updateInspection':next={...state,inspections:state.inspections.map(i=>i.id===action.id?{...i,...action.patch,id:i.id}:i)};break;
 case 'profile':next={...state,profile:{...state.profile,...action.patch}};break;
 case 'reset':return createSeed();
 }
 return {...next,properties:next.properties.map(p=>({...p,complianceScore:Math.max(0,100-next.violations.filter(v=>v.propertyId===p.id&&v.status!=='Resolved').reduce((sum,v)=>sum+({Low:5,Medium:12,High:20}[v.severity]),0))}))};
}
function load():StoreState {
 try{const raw=localStorage.getItem(KEY);if(!raw)return createSeed();const s=JSON.parse(raw) as StoreState;
 if(s.version!==1||!Array.isArray(s.properties)||!s.properties.every(p=>/^[A-Za-z0-9-]{1,80}$/.test(p.id)&&typeof p.address==='string')||!Array.isArray(s.violations)||!s.violations.every(v=>/^[A-Za-z0-9-]{1,80}$/.test(v.id)&&STATUSES.includes(v.status)&&CATEGORIES.includes(v.category)&&SEVERITIES.includes(v.severity)&&Array.isArray(v.timeline)&&s.properties.some(p=>p.id===v.propertyId))||!['notices','fines','inspections','rules'].every(k=>Array.isArray(s[k as keyof StoreState]))||!s.profile)throw new Error('Invalid saved data');
 const safeId=(id:string)=>typeof id==='string'&&/^[A-Za-z0-9-]{1,80}$/.test(id);
 const hasViolation=(id:string)=>safeId(id)&&s.violations.some(v=>v.id===id);
 const hasProperty=(id:string)=>safeId(id)&&s.properties.some(p=>p.id===id);
 if(!s.notices.every(n=>safeId(n.id)&&hasViolation(n.violationId)&&typeof n.body==='string'&&typeof n.subject==='string')||!s.fines.every(f=>safeId(f.id)&&hasViolation(f.violationId)&&hasProperty(f.propertyId)&&Number.isFinite(f.amount)&&f.amount>0&&['Unpaid','Paid','Waived'].includes(f.status))||!s.inspections.every(i=>safeId(i.id)&&Array.isArray(i.propertyIds)&&i.propertyIds.every(hasProperty)&&Array.isArray(i.checkedPropertyIds)&&i.checkedPropertyIds.every(hasProperty))||!s.rules.every(r=>safeId(r.id)&&typeof r.section==='string'&&CATEGORIES.includes(r.category)))throw new Error('Invalid related records');
 return s;
 }catch{return createSeed()}
}
interface StoreAPI {state:StoreState;createViolation:(input:Omit<Violation,'id'|'timeline'>)=>string;transitionViolation:(id:string,status:Status,action?:string)=>void;sendNotice:(input:Omit<Notice,'id'|'sentAt'>)=>void;issueFine:(id:string,amount?:number)=>void;settleFine:(id:string,status:'Paid'|'Waived')=>void;scheduleInspection:(input:Omit<Inspection,'id'|'checkedPropertyIds'>)=>void;updateInspection:(id:string,patch:Partial<Inspection>)=>void;updateProfile:(patch:Partial<HOAProfile>)=>void;resetDemo:()=>void;storageError:string}
const Context=createContext<StoreAPI|null>(null);
export function StoreProvider({children}:{children:ReactNode}){
 const [state,dispatch]=useReducer(reducer,undefined,load);const [storageError,setStorageError]=useState('');
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(state));setStorageError('')}catch{setStorageError('Browser storage is full or unavailable. Changes are kept for this session, but may not survive a reload. Use smaller photos or reset demo data in Settings.')}},[state]);
 const value:StoreAPI={state,storageError,createViolation:input=>{const id=uid('V');dispatch({type:'create',input:{...input,id,timeline:[event('Violation reported')]}});return id},transitionViolation:(id,status,action)=>dispatch({type:'transition',id,status,action:action??`Status updated to ${status}`}),sendNotice:input=>dispatch({type:'notice',input:{...input,id:uid('N'),sentAt:isoAfter(0)}}),issueFine:(id,amount)=>dispatch({type:'fine',id,amount}),settleFine:(id,status)=>dispatch({type:'settle',id,status}),scheduleInspection:input=>dispatch({type:'inspection',input:{...input,id:uid('I'),checkedPropertyIds:[]}}),updateInspection:(id,patch)=>dispatch({type:'updateInspection',id,patch}),updateProfile:patch=>dispatch({type:'profile',patch}),resetDemo:()=>dispatch({type:'reset'})};
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useStore(){const value=useContext(Context);if(!value)throw new Error('StoreProvider missing');return value}
