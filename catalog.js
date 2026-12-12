import {organizations,historicalOrganizations,audit} from './catalog-data.js';
export const REVIEWED='December 11, 2026';
export const catalog=organizations;
export const historicalCatalog=historicalOrganizations;
export const allOrganizations=[...catalog,...historicalCatalog];
export const catalogAudit=audit;
export const careers=[
 ['medicine','Medicine','Physician & physician-scientist'],['dentistry','Dentistry','Oral health & dental care'],
 ['pa','Physician assistant','Patient care & team-based practice'],['nursing','Nursing','Care, advocacy & wellness'],
 ['pharmacy','Pharmacy','Medicines & patient education'],['rehab','Rehabilitation','Physical & occupational therapy'],
 ['genetics','Genetic counseling','Genetics & genomic health'],['publichealth','Public health','Prevention & community health'],
 ['veterinary','Veterinary medicine','Animal health & medicine'],['optometry','Optometry','Vision & eye care'],
 ['speech','Speech & audiology','Communication & hearing'],['anesthesia','Anesthesiologist assistant','Anesthesia care team'],
 ['nutrition','Nutrition','Food, nutrition & well-being'],['socialwork','Social work','Support, access & community'],
 ['exploring','Still exploring','Keep my options open']
];
export const causes=[['equity','Health equity'],['global','Global health'],['mental','Mental well-being'],['infectious','Infectious disease'],['technology','Health technology'],['animals','Animal well-being'],['children','Children & families'],['olderadults','Older adults'],['disability','Disability & inclusion'],['reproductive','Reproductive health'],['chronic','Chronic conditions'],['environment','Environment & health'],['basicneeds','Basic needs & access']];
export const activities=[['service','Community service'],['research','Research exploration'],['mentoring','Mentorship'],['career','Career exploration'],['community','Finding community'],['advocacy','Advocacy'],['leadership','Leadership development'],['creative','Creative expression']];
export const label=(options,id)=>options.find(x=>x[0]===id)?.[1]||id;
export const audienceLabel=org=>org.audience==='graduate'?'Graduate focus':org.audience==='professional'?'Professional-program focus':org.audience==='program'?'Program / selection focus':org.scope==='resource'?'Campus resource / program':org.scope==='health'?'Pre-health / undergraduate focus':'Related student opportunity';
export const scopeLabel=org=>org.scope==='health'?'Health & professions':org.scope==='resource'?'Campus resource':'Related research, service & well-being';
