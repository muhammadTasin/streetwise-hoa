import type {Analysis,Rule,Violation,Property,Tone,StoreState,Category} from '../types';
import {CATEGORIES,SEVERITIES} from '../types';
import {money,date,dayDiff} from './format';
const remoteEnabled=import.meta.env.PROD;
export const AI_MODE=remoteEnabled?'Gemini enabled':'Local demo';
const pause=()=>new Promise(resolve=>setTimeout(resolve,750));
async function remote(task:'analyze'|'notice'|'copilot',data:unknown):Promise<string>{
 const response=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',signal:AbortSignal.timeout(16000),body:JSON.stringify({task,data})});
 if(!response.ok)throw new Error('Secure AI service unavailable');
 const result=await response.json();if(typeof result.text!=='string'||!result.text.trim())throw new Error('No response');return result.text;
}
function localAnalysis(filename:string,note:string,rules:Rule[]):Analysis{
 const text=`${filename} ${note}`.toLowerCase();
 const matches:[RegExp,Category][]=[[/lawn|grass|weed|tree|landscap|garden/,'Landscaping'],[/trash|bin|debris|rubbish|waste/,'Trash & Debris'],[/car|park|vehicle|driveway|sidewalk/,'Parking'],[/paint|peel|faded|exterior/,'Exterior Paint'],[/shed|fence|structure|addition|unapproved/,'Unapproved Structure'],[/noise|loud|music|sound/,'Noise'],[/dog|cat|pet|leash/,'Pet'],[/sign|banner/,'Signage']];
 const hash=[...text].reduce((sum,c)=>((sum<<5)-sum+c.charCodeAt(0))>>>0,0);
 const category=matches.find(([re])=>re.test(text))?.[1]??CATEGORIES[hash%CATEGORIES.length];const rule=rules.find(r=>r.category===category)!;
 return {category,severity:/danger|blocked|severe|repeat/.test(text)?'High':/minor|small/.test(text)?'Low':'Medium',confidence:82+hash%14,ruleCitation:rule.section,suggestedFine:rule.defaultFine,cureDays:rule.cureDays,description:note.trim()||`Possible ${category.toLowerCase()} concern reported in ${filename}. Confirm the condition against ${rule.section}: ${rule.text}`,source:'Local demo'};
}
export async function analyzePhoto(filename:string,note:string,rules:Rule[],photoDataUrl?:string):Promise<Analysis>{
 await pause();const local=localAnalysis(filename,note,rules);if(!remoteEnabled)return local;
 try{const raw=await remote('analyze',{filename,note,rules,photoDataUrl});const r=JSON.parse(raw);if(!CATEGORIES.includes(r.category)||!SEVERITIES.includes(r.severity)||!rules.some(rule=>rule.section===r.ruleCitation&&rule.category===r.category)||typeof r.description!=='string'||!Number.isFinite(r.confidence)||!Number.isFinite(r.suggestedFine)||r.suggestedFine<0||!Number.isFinite(r.cureDays)||r.cureDays<1)throw new Error('Invalid analysis');return {...r,confidence:Math.max(0,Math.min(100,r.confidence)),cureDays:Math.min(365,Math.round(r.cureDays)),source:'Gemini'}}catch{return {...local,fallback:true}}
}
export async function generateNotice(v:Violation,p:Property,rule:Rule,tone:Tone):Promise<{subject:string;body:string;source:string}>{
 await pause();
 const subject=`${tone==='Friendly'?'A friendly community reminder':tone==='Formal'?'Formal compliance notice':'Final compliance reminder'} — ${p.address}`;
 const body=`Dear ${p.ownerName},\n\n${tone==='Friendly'?"We appreciate the care you bring to our community. During a recent inspection, we noticed a concern at your property.":tone==='Formal'?'This notice records a community compliance concern at your property.':'This is a final reminder to address the community compliance concern below.'}\n\nProperty: ${p.address}, Willow Creek, Austin TX\nConcern: ${v.description}\nCommunity rule: ${rule.section} — ${rule.text}\nCure deadline: ${date(v.cureDeadline)}\nScheduled fine if unresolved: ${money(rule.defaultFine)}\n\nPlease address this concern by the deadline, or contact the HOA office to discuss an extension or appeal. A person will review the case before further action.\n\nThank you,\nAlex Morgan\nWillow Creek HOA`;
 if(remoteEnabled){try{const raw=await remote('notice',{violation:{description:v.description,ruleCitation:v.ruleCitation,cureDeadline:v.cureDeadline},property:{address:p.address,ownerName:p.ownerName},rule:{text:rule.text,section:rule.section,defaultFine:rule.defaultFine},tone});const r=JSON.parse(raw);if(typeof r.subject!=='string'||typeof r.body!=='string')throw new Error('Invalid notice');return {...r,source:'Gemini'}}catch{return {subject,body,source:'Local demo (Gemini unavailable)'}}}
 return {subject,body,source:'Local demo'};
}
export function communityInsights(s:StoreState):string[]{
 const open=s.violations.filter(v=>v.status!=='Resolved');
 const counts=CATEGORIES.map(category=>({category,count:open.filter(v=>v.category===category).length})).sort((a,b)=>b.count-a.count);
 const overdue=open.filter(v=>dayDiff(v.cureDeadline)<0).length;const outstanding=s.fines.filter(f=>f.status==='Unpaid').reduce((sum,f)=>sum+f.amount,0);
 return [`${counts[0].category} is the most common open concern: ${counts[0].count} of ${open.length} cases. Prioritize this category on your next inspection.`,`${overdue} open case${overdue===1?' has':'s have'} passed the cure deadline. Review the case history before taking further action.`,`${money(outstanding)} in fines is outstanding across ${s.fines.filter(f=>f.status==='Unpaid').length} accounts. Send a reminder after reviewing each ledger entry.`];
}
function localAnswer(question:string,s:StoreState):string{
 const q=question.toLowerCase();const citation=q.match(/(?:§\s*)?(\d+\.\d+)/)?.[1];
 if(citation){const rule=s.rules.find(r=>r.section===`§${citation}`);return rule?`${rule.section} · ${rule.title}\n${rule.text}\nDefault fine: ${money(rule.defaultFine)}. Cure period: ${rule.cureDays} days. These are fictional demo community rules.`:`I couldn't find §${citation} in the ten demo rules. Open Settings → CC&R library to see all sections.`}
 if(/fine|unpaid|outstanding|payment/.test(q)){const fines=s.fines.filter(f=>f.status==='Unpaid'&&(!/overdue/.test(q)||dayDiff(f.dueAt)<0));return fines.length?`${fines.length} ${/overdue/.test(q)?'overdue ':''}unpaid fine${fines.length===1?'':'s'}, totaling ${money(fines.reduce((n,f)=>n+f.amount,0))}:\n${fines.map(f=>`${s.properties.find(p=>p.id===f.propertyId)?.address}: ${money(f.amount)}, due ${date(f.dueAt)} (${f.id})`).join('\n')}`:'No matching unpaid fines. The ledger is up to date for this query.'}
 const street=['maple','willow bend','oakridge','cedar'].find(street=>q.includes(street));const addressProperty=s.properties.find(p=>q.includes(p.address.toLowerCase()));
 if(street||addressProperty){const properties=s.properties.filter(p=>addressProperty?p.id===addressProperty.id:p.address.toLowerCase().includes(street!));const items=s.violations.filter(v=>properties.some(p=>p.id===v.propertyId));return `${addressProperty?.address??`${street} neighborhood`}: ${properties.length} properties, ${items.length} recorded violations (${items.filter(v=>v.status!=='Resolved').length} open).\n${items.map(v=>`${s.properties.find(p=>p.id===v.propertyId)?.address}: ${v.category} — ${v.status} (${v.id})`).join('\n')||'No violations recorded.'}`}
 if(/overdue|deadline|due soon/.test(q)){const items=s.violations.filter(v=>v.status!=='Resolved'&&dayDiff(v.cureDeadline)<(/soon/.test(q)?4:0));return items.length?`${items.length} cases need deadline review:\n${items.map(v=>`${s.properties.find(p=>p.id===v.propertyId)?.address}: ${v.category}, due ${date(v.cureDeadline)} (${v.id})`).join('\n')}`:'No open cases match that deadline query.'}
 if(/inspection|schedule|route/.test(q)){const upcoming=s.inspections.filter(i=>i.status!=='Completed');return `${upcoming.length} inspection routes are active or scheduled:\n${upcoming.map(i=>`${i.area} — ${date(i.date)}, ${i.inspector}, ${i.status}`).join('\n')||'No upcoming routes. Schedule one from Inspections.'}`}
 if(/rule|cc&r|section/.test(q))return `The CC&R library has ${s.rules.length} fictional rules. Ask about a section, such as “What does §4.2 say?”\n${s.rules.map(r=>`${r.section} ${r.title}: ${money(r.defaultFine)}, ${r.cureDays} days to cure`).join('\n')}`;
 if(/summary|summar|community|overview|status|insight|violation/.test(q))return communityInsights(s).join('\n\n');
 return 'I can summarize current community records, find overdue fines or cure deadlines, list inspections, explain a CC&R section, or review violations on a named street. Try “Summarize Maple Ct violations” or “Which properties have overdue fines?”';
}
export async function askCopilot(question:string,state:StoreState):Promise<{text:string;source:string}>{
 await pause();if(remoteEnabled){try{return {text:await remote('copilot',{question:question.slice(0,1500),snapshot:{properties:state.properties.map(p=>({id:p.id,address:p.address,ownerName:p.ownerName,complianceScore:p.complianceScore})),violations:state.violations.map(({photoDataUrl,...v})=>v),fines:state.fines,inspections:state.inspections,rules:state.rules}}),source:'Gemini'}}catch{return {text:localAnswer(question,state),source:'Local demo (Gemini unavailable)'}}}return {text:localAnswer(question,state),source:'Local demo'};
}
