import {catalog,historicalCatalog,allOrganizations,careers,label} from './catalog.js';
export const reviewStatuses=[['unreviewed','Not reviewed'],['contact-planned','Contact planned'],['awaiting-response','Awaiting response'],['operating-confirmed','Operating confirmed by advisor'],['needs-support','Operating; needs support'],['inactive-confirmed','Inactive confirmed by advisor'],['reactivation-proposed','Reactivation proposed'],['not-a-candidate','Not a reactivation candidate']];
export const asOf='2026-12-11';
export const storageKey='pathfinder-usc-advisor-reviews-v1';
export const dayAge=(value)=>{const timestamp=Date.parse(String(value||'').slice(0,10));return Number.isFinite(timestamp)?Math.max(0,Math.floor((Date.parse(asOf)-timestamp)/86400000)):null;};
export function evidenceSignals(org){
 const signals=[];
 if(org.listingState==='historical')signals.push({kind:'directory',weight:4,label:'Not in reviewed public directory',detail:'The public page exists but its directory flag is false. This is not confirmation of inactivity.'});
 const age=dayAge(org.profileModifiedAt);
 if(age!==null&&age>=730)signals.push({kind:'profile',weight:2,label:'Profile metadata over 2 years old',detail:`The public page metadata says modified ${org.profileModifiedAt.slice(0,10)}. This is not a last-event date.`});
 else if(age!==null&&age>=365)signals.push({kind:'profile',weight:1,label:'Profile metadata over 1 year old',detail:`The public page metadata says modified ${org.profileModifiedAt.slice(0,10)}. Verify whether the description is current.`});
 if(org.pandemicLanguage)signals.push({kind:'content',weight:1,label:'Pandemic-era language',detail:'The public description contains COVID, pandemic, or telebrigade language. Ask whether those details still apply.'});
 if(org.contentYears.length&&Math.max(...org.contentYears.map(Number))<2026)signals.push({kind:'content',weight:1,label:'Historical years in description',detail:`Years mentioned: ${org.contentYears.join(', ')}. References may be historical context, not stale programming.`});
 return signals;
}
export function careerCoverage(items=catalog){
 return careers.filter(([id])=>id!=='exploring').map(([id,name])=>{
  const linked=items.filter(o=>o.tracks.includes(id)&&o.listingState==='listed');
  const prehealth=linked.filter(o=>o.scope==='health'&&o.audience==='undergraduate');
  const other=linked.filter(o=>!prehealth.includes(o));
  return {id,name,prehealth,other,total:linked.length,signal:prehealth.length===0?'Coverage to investigate':prehealth.length<3?'Limited catalog coverage':'Several listings'};
 }).sort((a,b)=>a.prehealth.length-b.prehealth.length||a.name.localeCompare(b.name));
}
export function researchLeads(reviews={}){
 return allOrganizations.map(org=>({org,signals:evidenceSignals(org),review:reviews[org.id]||{status:'unreviewed'}}))
 .filter(row=>row.signals.length||['inactive-confirmed','reactivation-proposed','needs-support'].includes(row.review.status))
 .sort((a,b)=>(b.review.status==='inactive-confirmed')-(a.review.status==='inactive-confirmed')||b.signals.reduce((n,s)=>n+s.weight,0)-a.signals.reduce((n,s)=>n+s.weight,0)||a.org.name.localeCompare(b.org.name));
}
export function dashboardStats(reviews={}){
 const coverage=careerCoverage();
 return {listed:catalog.length,historical:historicalCatalog.length,thinCoverage:coverage.filter(r=>r.prehealth.length<3).length,researchLeads:researchLeads(reviews).length,reviewed:Object.values(reviews).filter(r=>r.status!=='unreviewed').length,confirmedInactive:Object.values(reviews).filter(r=>r.status==='inactive-confirmed').length,unknownCost:catalog.filter(o=>o.cost==='unknown').length};
}
export function validateReview(input){
 const status=reviewStatuses.some(s=>s[0]===input.status)?input.status:'unreviewed';
 const note=String(input.note||'').trim().slice(0,1200),url=String(input.evidenceUrl||'').trim().slice(0,1000),date=String(input.reviewedAt||'');
 if(url){try{if(!['http:','https:'].includes(new URL(url).protocol))return {error:'Use an http or https evidence link.'};}catch{return {error:'Enter a complete evidence URL.'};}}
 if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))return {error:'Use a valid review date in YYYY-MM-DD format.'};
 if(['operating-confirmed','inactive-confirmed','reactivation-proposed','needs-support'].includes(status)&&(!date||!url||note.length<10))return {error:'For a confirmed finding or proposal, add a review date, evidence link, and a short explanation of what you verified.'};
 return {value:{status,note,evidenceUrl:url,reviewedAt:date}};
}
export function csvCell(value){const text=String(value??'');return '"'+(/^[\s]*[=+\-@]/.test(text)?"'":'')+text.replace(/"/g,'""')+'"';}
export function prepareReviewImport(payload,current={},overwrite=false){
 if(!payload||payload.version!==1||!payload.reviews||typeof payload.reviews!=='object'||Array.isArray(payload.reviews))return {error:'Choose a Pathfinder review-backup JSON file (version 1).'};
 const entries=Object.entries(payload.reviews);if(entries.length>2000)return {error:'This backup contains too many records.'};
 const allowed=new Set(allOrganizations.map(o=>o.id)),merged={...current},stats={imported:0,conflicts:0,invalid:0,unknown:0};
 const valid=[];
 for(const [id,input] of entries){
  if(!allowed.has(id)){stats.unknown++;continue;}
  if(!input||typeof input!=='object'||Array.isArray(input)||!reviewStatuses.some(s=>s[0]===input.status)){stats.invalid++;continue;}
  const result=validateReview(input);if(result.error){stats.invalid++;continue;}
  valid.push({id,value:result.value});
  if(Object.prototype.hasOwnProperty.call(current,id)){stats.conflicts++;if(!overwrite)continue;}
  merged[id]=result.value;stats.imported++;
 }
 return {reviews:merged,stats,valid};
}
export function exportReviewCsv(reviews={}){
 const rows=[['Organization','Source URL','Public directory','Platform label','Profile modified metadata (not activity)','Research signals','Advisor review status','Review date','Evidence URL','Advisor note']];
 for(const o of allOrganizations){const r=reviews[o.id]||{status:'unreviewed'};rows.push([o.name,o.url,o.listingState==='listed'?'Listed':'Not in snapshot',o.platformStatus,o.profileModifiedAt||'',evidenceSignals(o).map(s=>s.label).join('; '),label(reviewStatuses,r.status),r.reviewedAt||'',r.evidenceUrl||'',r.note||'']);}
 return rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
}
export function proposalDraft(coverage){
 return `ADVISOR WORKING HYPOTHESIS — NOT A VERIFIED CAMPUS GAP\n\nTopic: ${coverage.name}\nPublic directory reviewed: December 11, 2026 (804 entries)\n\nCatalog signal: ${coverage.prehealth.length} pre-health-facing health listings and ${coverage.other.length} related/program-specific listings tagged to this career. Counts reflect editorial tags, not membership capacity or demand.\n\nExisting coverage:\n${[...coverage.prehealth,...coverage.other].map(o=>`- ${o.name}: ${o.url}`).join('\n')||'- No dedicated listing selected in this catalog. Search aliases and ask LSC before asserting an absence.'}\n\nBefore recommending a new organization:\n1. Verify current eligibility, recruitment, and capacity with the existing groups.\n2. Ask students whether there is unmet interest and what barrier they face.\n3. Check university programs and community partners outside this catalog.\n4. Consider a partnership, project, or expansion before a new chapter.\n5. Check the relevant national chapter directory and confirm with LSC. National chapter directories have not been assessed in this pilot.\n\nProposed response: [partner / expand / support restart / create]\nStudent demand evidence: [not collected]\nCommunity partner validation: [not collected]\nResources and continuity: [to assess]\nSuccess measure: [define with students and partners]\n\nFollow USC’s official registration or reactivation process after the evidence is reviewed.`;
}
