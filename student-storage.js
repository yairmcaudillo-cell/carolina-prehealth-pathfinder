import {careers,causes,activities} from './catalog.js';
import {leadershipSuggestions,leadershipDraft,progressKey} from './leadership-model.js';

export const questionnaireKey='pathfinder-usc-questionnaire-v1';
export const plansKey='pathfinder-usc-leadership-plans-v1';
export const initialProfile=()=>({careers:[],causes:[],activities:[],hours:'',schedule:'',budget:'unknown',travel:'unknown',level:'undergraduate'});
const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
const choices=(value,options)=>Array.isArray(value)?[...new Set(value.filter(v=>options.some(([id])=>id===v)))]:[];
const option=(value,allowed,fallback)=>allowed.includes(value)?value:fallback;
export function normalizeProfile(value){
 const input=object(value)?value:{},profile=initialProfile();
 profile.careers=choices(input.careers,careers);
 if(profile.careers.some(c=>c!=='exploring'))profile.careers=profile.careers.filter(c=>c!=='exploring');
 profile.causes=choices(input.causes,causes);profile.activities=choices(input.activities,activities);
 profile.hours=option(input.hours,['','1–2','3–5','6+'],'');
 profile.schedule=option(input.schedule,['','weekday daytime','weekday evenings','weekends'],'');
 profile.budget=option(input.budget,['unknown','free','flexible'],'unknown');
 profile.travel=option(input.travel,['unknown','campus','local','international'],'unknown');
 profile.level=option(input.level,['undergraduate','graduate'],'undergraduate');
 return profile;
}
function browserStorage(){try{return globalThis.localStorage;}catch{return null;}}
function read(storage,key){try{return JSON.parse(storage?.getItem(key)||'null');}catch{return null;}}
function write(storage,key,value){try{if(!storage)return false;storage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
export function loadQuestionnaire(storage=browserStorage()){
 const data=read(storage,questionnaireKey),profile=normalizeProfile(data?.version===1?data.profile:null);
 let step=data?.version===1&&Number.isInteger(data.step)?Math.max(0,Math.min(3,data.step)):0;
 if(step>0&&!profile.careers.length)step=0;
 else if(step>2&&!profile.activities.length)step=2;
 return {profile,step,
  completed:data?.version===1&&data.completed===true&&profile.careers.length>0&&profile.activities.length>0,
  restored:data?.version===1};
}
export function saveQuestionnaire(value,storage=browserStorage()){
 const profile=normalizeProfile(value.profile);
 return write(storage,questionnaireKey,{version:1,profile,step:Math.max(0,Math.min(3,Number.isInteger(value.step)?value.step:0)),completed:value.completed===true&&!!profile.careers.length&&!!profile.activities.length});
}
export function clearQuestionnaire(storage=browserStorage()){
 try{if(!storage)return false;storage.removeItem(questionnaireKey);return true;}catch{return false;}
}
export function resolvePlan(id,profile){
 const data=leadershipSuggestions(normalizeProfile(profile));
 return [...data.contribute,...data.start,...data.revive].find(p=>p.id===id)||null;
}
export const planKey=(id,profile)=>`${id}:${JSON.stringify(normalizeProfile(profile))}`;
export function readSavedPlans(storage=browserStorage()){
 const data=read(storage,plansKey);
 if(data?.version!==1||!Array.isArray(data.plans))return [];
 const seen=new Set();
 return data.plans.slice(0,100).flatMap(value=>{
  if(!object(value)||typeof value.id!=='string')return [];
  const profile=normalizeProfile(value.profile),plan=resolvePlan(value.id,profile);
  const key=planKey(value.id,profile);
  if(!plan||seen.has(key))return [];
  seen.add(key);
  const checked=Array.isArray(value.checked)?[...new Set(value.checked.filter(s=>plan.steps.includes(s)))]:[];
  return [{key,id:plan.id,plan,profile,checked,draft:typeof value.draft==='string'?value.draft.slice(0,12000):leadershipDraft(plan,profile),updatedAt:typeof value.updatedAt==='string'&&Number.isFinite(Date.parse(value.updatedAt))?value.updatedAt:''}];
 });
}
const serializePlan=({id,profile,checked,draft,updatedAt})=>({id,profile,checked,draft,updatedAt});
export function saveLeadershipPlan(plan,profile,{checked=[],draft}={},storage=browserStorage()){
 const normalized=normalizeProfile(profile),trusted=resolvePlan(plan?.id,normalized);
 if(!trusted)return false;
 const record={id:trusted.id,profile:normalized,checked:Array.isArray(checked)?[...new Set(checked.filter(s=>trusted.steps.includes(s)))]:[],draft:(draft===undefined?leadershipDraft(trusted,normalized):String(draft)).slice(0,12000),updatedAt:new Date().toISOString()};
 const records=readSavedPlans(storage).filter(p=>p.key!==planKey(record.id,normalized));
 if(records.length>=100)return false;
 const saved=write(storage,plansKey,{version:1,plans:[record,...records.map(serializePlan)]});
 // Remove the old index-only checklist after its checked steps are saved in the plan.
 // This prevents it from resurfacing after a saved plan is removed.
 if(saved){const legacy=read(storage,progressKey);if(object(legacy)&&Object.hasOwn(legacy,record.id)){delete legacy[record.id];write(storage,progressKey,legacy);}}
 return saved;
}
export function removeLeadershipPlan(key,storage=browserStorage()){
 return write(storage,plansKey,{version:1,plans:readSavedPlans(storage).filter(p=>p.key!==key).map(serializePlan)});
}
