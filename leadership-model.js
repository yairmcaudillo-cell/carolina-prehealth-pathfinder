import {catalog,historicalCatalog,careers,causes,label,REVIEWED} from './catalog.js';
import {rankOrganizations} from './matching.js';

export const leadershipSources={
 directory:'https://garnetgate.sa.sc.edu/organizations',
 start:'https://sc.edu/about/offices_and_divisions/leadership_and_service_center/student_organizations/start_an_organization/index.php',
 center:'https://sc.edu/about/offices_and_divisions/leadership_and_service_center/student_organizations/index.php'
};
export const progressKey='pathfinder-usc-leadership-progress-v1';
const concepts={
 equity:['Health access listening project','Ask a community partner which access barrier students could help address, then design one small, partner-approved project.'],
 global:['Ethical global health discussion circle','Explore a campus-based discussion or education project with an existing global health group; ask partners what would be useful.'],
 mental:['Peer well-being resource project','Explore a student-led resource event with a campus well-being partner; keep clinical advice and counseling with qualified staff.'],
 infectious:['Prevention education collaboration','Ask a campus health partner whether students could help with an approved prevention education event.'],
 technology:['Accessible health technology project','Bring health and technology students together to explore a partner-defined accessibility problem using non-sensitive examples.'],
 animals:['Animal well-being service team','Ask an animal welfare partner about an unmet volunteer task and test a small, supervised team project.'],
 children:['Family-friendly health resource project','Ask a youth-serving partner what would help families, and confirm training and supervision before involving children.'],
 olderadults:['Intergenerational connection project','Ask an older-adult-serving partner about an appropriate, supervised connection or accessibility project.'],
 disability:['Campus accessibility collaboration','Invite disability-led groups to define a useful accessibility project and decide together whether students can help.'],
 reproductive:['Reproductive health resource dialogue','Explore an evidence-based resource discussion with an established campus health partner; use partner-approved information.'],
 chronic:['Chronic condition awareness project','Ask a condition-focused organization what education or support task students could help coordinate.'],
 environment:['Environment and health action circle','Explore one local environment-and-health project with an existing sustainability or public health group.'],
 basicneeds:['Basic needs resource partnership','Ask a food or basic-needs partner which task is useful before organizing a collection, event, or referral project.']
};
const eligibleGroups=(profile,items)=>rankOrganizations(profile,items).filter(r=>r.org.audience==='undergraduate'&&r.org.scope!=='resource');
const logistics='Confirm eligibility, dues or waivers, location, training, and a realistic weekly commitment before agreeing.';
const reasonsFor=(profile)=>[
 ...(profile.careers||[]).filter(x=>x!=='exploring').map(x=>label(careers,x)),
 ...(profile.causes||[]).map(x=>label(causes,x))
];
function projectRole(profile,org){
 const selected=(profile.activities||[]).filter(a=>org.activities.includes(a));
 if(selected.includes('mentoring'))return ['Coordinate a peer welcome session','Offer to help welcome new members or organize a peer Q&A, with the group’s approval.'];
 if(selected.includes('research'))return ['Organize a research conversation','Offer to coordinate a research-pathways discussion or journal conversation with an appropriate speaker.'];
 if(selected.includes('advocacy'))return ['Help coordinate an awareness event','Offer to organize one mission-aligned education or advocacy event using information approved by the group.'];
 if(selected.includes('service'))return ['Coordinate one service project','Ask what an existing partner needs, then offer to coordinate a small, supervised volunteer task.'];
 if(selected.includes('creative'))return ['Create an outreach resource','Offer to help create an accessible, mission-aligned resource or event with the group’s approval.'];
 return ['Lead one small project','Ask the group about a useful task you could own, such as welcoming members or coordinating a discussion.'];
}
export function leadershipSuggestions(profile={},items=catalog,history=historicalCatalog){
 const ranked=eligibleGroups(profile,items);
 const contribute=ranked.slice(0,3).map(({org,reasons})=>{const [role,description]=projectRole(profile,org);return {
  id:`contribute-${org.id}`,kind:'contribute',title:role,subtitle:org.name,description,
  reasons,orgs:[org],evidence:`Public listing reviewed ${REVIEWED}. Its mission supports exploring this collaboration; no leadership vacancy is verified.`,
  uncertainty:'Project idea to discuss. Current operations, membership, and leadership openings are unverified.',
  steps:[`Check ${org.name} on Garnet Gate for current details.`,
   'Contact its current team: ask whether it is operating, welcoming students, and interested in this project idea.',logistics,
   'Agree on one small task, a point of contact, a date, and what a useful result would look like.',
   'Complete the task, ask for feedback, and discuss a continuing role or the group’s leadership selection process.']
 };});
 const selectedCauses=(profile.causes||[]).filter(x=>concepts[x]);
 const tracks=(profile.careers||[]).filter(x=>x!=='exploring'&&careers.some(c=>c[0]===x));
 const seeds=selectedCauses.length?selectedCauses.slice(0,3).map(c=>({id:c,cause:c,title:concepts[c][0],description:concepts[c][1],reason:`You selected ${label(causes,c).toLowerCase()}.`})):
 tracks.length?tracks.slice(0,3).map(c=>({id:`career-${c}`,track:c,title:`${label(careers,c)} exploration circle`,description:'Test a peer discussion or mentoring project with an existing group before deciding whether a separate club would help.',reason:`You selected ${label(careers,c).toLowerCase()}.`})):
 [{id:'explore',title:'Pre-health peer connection project',description:'Ask other students and existing pre-health groups whether a small peer connection project would be useful.',reason:'A starting example while you explore; complete the questionnaire for suggestions based on your interests.'}];
 const start=seeds.map(seed=>{
  const related=eligibleGroups({...profile,careers:seed.track?[seed.track]:(profile.careers||[]),causes:seed.cause?[seed.cause]:[],activities:[]},items)
   .filter(r=>seed.cause?r.org.causes.includes(seed.cause):seed.track?r.org.tracks.includes(seed.track):true).slice(0,3).map(r=>r.org);
  return {id:`start-${seed.id}`,kind:'start',title:seed.title,subtitle:'Test an initiative before starting a club',description:seed.description,reasons:[seed.reason],orgs:related,
   evidence:related.length?'These related public listings are places to check for overlap or collaboration. Their current activity is unverified.':'No eligible related listing was found by these tags and preferences. Search the full directory and ask LSC; this does not establish a missing club.',
   uncertainty:'Idea to validate. Student demand, community need, and the absence of an existing club or chapter have not been established.',
   steps:['Search the full Garnet Gate directory for similar names, missions, and national chapters; ask LSC about unlisted groups.',
    'Talk with interested students and a relevant campus or community partner. Ask what is already offered and what would actually help.',
    'Approach related groups first. Propose one joint event or small project, then decide whether a separate organization is useful.',
    'If a new club is justified, confirm recognition and any national affiliation requirements with LSC and the national organization before using a chapter name.',
    'Use USC’s current start-an-organization guide: submit the intent form, follow the emailed guides, and prepare the application, training, and roster (at least seven members including two officers).',
    'Choose a sustainable first activity, check costs and accessibility, and plan who will carry the group forward.']};
 });
 // Only historical visibility evidence creates a possible-restart investigation.
 // Old metadata on a currently listed group must never become an inactivity verdict.
 const revive=history.filter(o=>o.listingState==='historical'&&(profile.causes||[]).some(c=>o.causes.includes(c)))
  .filter(o=>rankOrganizations(profile,[{...o,listingState:'listed'}]).length)
  .map(org=>({id:`revive-${org.id}`,kind:'revive',title:`Investigate ${org.name}`,subtitle:'Possible restart research · standing unconfirmed',
   description:'Find out whether this group still operates, changed names, or has a successor before discussing a restart.',
   reasons:[`Your interest in ${(profile.causes||[]).filter(c=>org.causes.includes(c)).map(c=>label(causes,c).toLowerCase()).join(' and ')} overlaps its historical public mission.`],orgs:[org],
   evidence:`The public page was outside the reviewed directory on ${REVIEWED}, while its platform label was “${org.platformStatus}”. Profile metadata was modified ${org.profileModifiedAt?.slice(0,10)||'on an unknown date'}; this is not a last-event date.`,
   uncertainty:'Inactivity is not confirmed. This is an investigation lead, not an available chapter or verified restart opportunity.',
   alternatives:ranked.filter(r=>r.org.causes.some(c=>org.causes.includes(c))).slice(0,3).map(r=>r.org),
   steps:['Check the historical page and search Garnet Gate for renamed groups, related organizations, and possible successors.',
    'Ask the current contact and LSC whether the group operates, its recognition standing, and whether students may help. Do not treat an old profile as proof of inactivity.',
    'If it is operating, discuss supporting its current team. If LSC confirms a restart is appropriate, ask for the correct renewal or reactivation process.',
    'Confirm any national organization requirements, existing affiliations, resources, training, costs, and permission to use its name.',
    'Only after confirmation, gather interested students and build a sustainable first activity and leadership handover plan.']
  }));
 return {contribute,start,revive,interests:reasonsFor(profile)};
}
export function leadershipDraft(plan,profile={}){
 const interests=reasonsFor(profile).join(', ')||'pre-health involvement';
 const greeting=plan.kind==='contribute'?`${plan.subtitle} team`:'Leadership and Service Center team';
 const request=plan.kind==='contribute'?`I would like to discuss this idea: ${plan.title.toLowerCase()}. Are you currently operating and welcoming students? Is there a useful small project I could help lead, and how are leadership roles selected?`:
 plan.kind==='start'?`I am exploring an idea called “${plan.title}”. I have not established a need for a new club. Could you help me find existing groups or chapters, check for overlap, and decide whether a partnership or a new organization makes sense?`:
 `I found a historical public page for ${plan.orgs[0].name}, but its current standing is unconfirmed. Is it operating, renamed, or succeeded by another group? If a restart is appropriate, what process and permissions would be needed?`;
 return `Hello ${greeting},\n\nI’m a USC Columbia student interested in ${interests}.\n\n${request}\n\n${profile.hours?`I can discuss a commitment of ${profile.hours} hours per week. `:''}${profile.schedule?`My preferred time is ${profile.schedule}. `:''}Could we also confirm eligibility, costs or waivers, location, and any training requirements?\n\nThank you!\n[Your name]`;
}
export function leadershipPlanText(plan,profile={},checked=[]){
 return `PATHFINDER · STUDENT LEADERSHIP PLAN\n${plan.title}\n${plan.subtitle}\n\n${plan.description}\n\nWhy explore this\n${plan.reasons.join('\n')}\n\nEvidence\n${plan.evidence}\n${plan.uncertainty}\n\nNext steps\n${plan.steps.map((s,i)=>`${checked.includes(i)?'[x]':'[ ]'} ${i+1}. ${s}`).join('\n')}\n\nPublic listings\n${[...plan.orgs,...(plan.alternatives||[])].map(o=>`${o.name}: ${o.url}`).join('\n')}\nDirectory: ${leadershipSources.directory}\nUSC guidance: ${leadershipSources.start}\n\nEditable outreach draft\n${leadershipDraft(plan,profile)}\n\nIndependent prototype. No messages sent or applications submitted.\n`;
}
