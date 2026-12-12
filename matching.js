import {catalog,careers,causes,activities,label} from './catalog.js';
export function rankOrganizations(profile, items=catalog) {
 const selected=(profile.careers||[]).filter(c=>c!=='exploring');
 return items.flatMap(org=>{
  if(org.listingState==='historical') return [];
  if(profile.level!=='graduate' && ['graduate','professional'].includes(org.audience)) return [];
  if(['campus','local'].includes(profile.travel) && org.travel==='international') return [];
  if(profile.budget==='free' && ['dues','program'].includes(org.cost)) return [];
  if(org.limitedTo && selected.length && !selected.some(c=>org.limitedTo.includes(c))) return [];
  const career=selected.filter(c=>org.tracks.includes(c));
  const cause=(profile.causes||[]).filter(c=>org.causes.includes(c));
  const activity=(profile.activities||[]).filter(a=>org.activities.includes(a));
  const broad=org.tracks.includes('all');
  const exploring=selected.length===0;
  const score=(career.length?8:0)+Math.min(cause.length*3,6)+Math.min(activity.length*2,6)+(broad?2:0)+(exploring?1:0)-(org.scope==='resource'?3:0)-(org.audience==='program'?1:0);
  if(score<=0) return [];
  const reasons=[];
  if(career.length) reasons.push(`Its listed focus connects with your interest in ${career.map(c=>label(careers,c).toLowerCase()).join(' and ')}.`);
  else if(broad) reasons.push('Its public listing welcomes students across pre-health interests.');
  if(cause.length) reasons.push(`You selected ${cause.map(c=>label(causes,c).toLowerCase()).join(' and ')}; these themes appear in its public mission.`);
  if(activity.length) reasons.push(`Its description includes ${activity.map(a=>label(activities,a).toLowerCase()).join(', ')}.`);
  if(!reasons.length) reasons.push('An option for exploring a different area of healthcare.');
  return [{org,score,reasons,connection:career.length?'Career connection':broad?'Across pre-health':cause.length||activity.length?'Interest connection':'Explore an interest'}];
 }).sort((a,b)=>b.score-a.score||a.org.name.localeCompare(b.org.name));
}
export function outreach(profile,org) {
 const track=(profile.careers||[]).filter(c=>c!=='exploring').map(c=>label(careers,c).toLowerCase()).join(' and ')||'healthcare careers';
 const questions=['Are you currently meeting and welcoming new members?','What is the joining process, and am I eligible?'];
 if(profile.hours) questions.push(`I can typically commit ${profile.hours} hours per week. Would that work for your group?`);
 if(profile.schedule) questions.push(`My preferred meeting time is ${profile.schedule}. When do you usually meet?`);
 if(profile.budget==='free') questions.push('I am looking for participation without required dues. Are there no-cost options or fee waivers?');
 else questions.push('What dues or other participation costs should I expect?');
 if(profile.travel==='campus') questions.push('Can I participate entirely on campus or online?');
 if(profile.travel==='local') questions.push('Are there local opportunities, and is transportation required?');
 if((profile.activities||[]).includes('leadership')) questions.push('How can a new member develop leadership experience over time?');
 return `Hello ${org.short} team,\n\nI’m a USC Columbia student interested in ${track}, and I’d like to learn more about ${org.name}.\n\n${questions.map(q=>`• ${q}`).join('\n')}\n\nThank you!\n[Your name]`;
}
