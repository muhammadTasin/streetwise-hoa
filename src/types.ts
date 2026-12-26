export const CATEGORIES = ['Landscaping','Trash & Debris','Parking','Exterior Paint','Unapproved Structure','Noise','Pet','Signage'] as const;
export const STATUSES = ['Reported','Notice Sent','Cure Period','Fined','Resolved','Appealed'] as const;
export const SEVERITIES = ['Low','Medium','High'] as const;
export type Category = typeof CATEGORIES[number];
export type Status = typeof STATUSES[number];
export type Severity = typeof SEVERITIES[number];
export interface Property {id:string;address:string;unit:string;ownerName:string;ownerEmail:string;phone:string;lotType:string;complianceScore:number}
export interface TimelineEvent {at:string;action:string;by:string}
export interface Violation {id:string;propertyId:string;category:Category;severity:Severity;status:Status;description:string;photoDataUrl?:string;aiConfidence?:number;analysisSource?:string;ruleCitation:string;reportedAt:string;cureDeadline:string;inspector:string;timeline:TimelineEvent[]}
export interface Notice {id:string;violationId:string;type:'Courtesy'|'Formal'|'Final'|'Fine';subject:string;body:string;sentAt:string;channel:'Email'|'Mail'|'Portal'}
export interface Fine {id:string;violationId:string;propertyId:string;amount:number;status:'Unpaid'|'Paid'|'Waived';issuedAt:string;dueAt:string}
export interface Inspection {id:string;date:string;area:string;inspector:string;status:'Scheduled'|'In Progress'|'Completed';propertyIds:string[];findings:string;checkedPropertyIds:string[]}
export interface Rule {id:string;section:string;title:string;text:string;defaultFine:number;cureDays:number;category:Category}
export interface HOAProfile {name:string;address:string;manager:string;email:string}
export interface StoreState {version:1;properties:Property[];violations:Violation[];notices:Notice[];fines:Fine[];inspections:Inspection[];rules:Rule[];profile:HOAProfile}
export interface Analysis {category:Category;severity:Severity;confidence:number;ruleCitation:string;suggestedFine:number;cureDays:number;description:string;source:'Local demo'|'Gemini';fallback?:boolean}
export type Tone = 'Friendly'|'Formal'|'Final Warning';
