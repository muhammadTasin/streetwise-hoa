export const money=(value:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(value);
export const date=(value:string)=>new Date(value).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
export const dayDiff=(value:string)=>{const target=new Date(value);target.setHours(0,0,0,0);const today=new Date();today.setHours(0,0,0,0);return Math.round((target.getTime()-today.getTime())/86400000)};
export const relative=(value:string)=>{const days=dayDiff(value);return days<0?`${Math.abs(days)} day${days===-1?'':'s'} overdue`:days===0?'Due today':`in ${days} day${days===1?'':'s'}`};
export const isoAfter=(days:number)=>{const d=new Date();d.setDate(d.getDate()+days);return d.toISOString()};
export const uid=(prefix:string)=>`${prefix}-${crypto.randomUUID().slice(0,8)}`;
