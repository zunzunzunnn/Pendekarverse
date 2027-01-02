import type {WorldId} from "./collections";
import {BUG_CATEGORY,INTENSITY,NATURE,bedReduction,type BugCategory,type BugKey,type Weather,type Nature} from "./catalog";
import type {BedId} from "./collections";
export type Challenge={id:string;map:WorldId;name:string;story:string;duration:number;bugs:BugKey[];weather:Weather;predator?:"frog"|"gecko";objective:"survive"|"collect"|"feed"|"perfect";target:number;reward:number};
const maps:WorldId[]=["forest","village","rainforest","canopy","dream"];
export const MAP_BUGS:Record<WorldId,BugKey[]>={forest:["cricket","ant","grasshopper","caterpillar","beetle"],village:["termite","cockroach","fly"],rainforest:["snail","mosquito","dragonfly"],canopy:["bee","wasp","spider","mantis","stag"],dream:["moth","stinkbug","firefly"]};
export const MAP_PREDATOR:Partial<Record<WorldId,"frog"|"gecko">>={village:"gecko",rainforest:"frog"};
const themes:[string,Nature|undefined,Challenge["objective"]][]=[["Sweet Nap",undefined,"survive"],["Little Visitors",undefined,"collect"],["Breezy Rest","wind","survive"],["Warm Afternoon","heat","perfect"],["Hungry Guest",undefined,"feed"],["Rainy Leaves","rain","survive"],["Cool Morning","cold","perfect"],["Bug Parade",undefined,"collect"],["Windy Branch","wind","collect"],["Quiet Shelter","rain","perfect"],["Feeding Time",undefined,"feed"],["Hot Day","heat","survive"],["Mist Garden","cold","collect"],["Busy Nest",undefined,"collect"],["Changing Weather","wind","perfect"],["Tropical Shower","rain","survive"],["Second Guest",undefined,"feed"],["Long Afternoon","heat","perfect"],["Chilly Dream","cold","survive"],["Grand Nap","rain","survive"]];
export const CHALLENGES:Challenge[]=maps.flatMap((map,mi)=>themes.map(([name,nature,objective],i)=>{const predator=objective==="feed"?MAP_PREDATOR[map]:undefined;const goal=objective==="feed"&&!predator?"collect":objective;const pool=MAP_BUGS[map];const unlocked=pool.slice(0,Math.min(pool.length,1+Math.floor(i/2)));const bugs=predator?pool.slice():[...unlocked.slice(i%unlocked.length),...unlocked.slice(0,i%unlocked.length)];const weather:Weather=nature?{[nature]:i>=15?"high":i>=5?"medium":"low"}:{};if(i===19)weather.wind="medium";return {id:map+"-"+(i+1),map,name,story:predator?"A hungry visitor arrives. Drag suitable bugs to feed it.":nature?"Gimiy finds a resting place, but "+nature+" may disturb the nap.":"Gimiy settles down while little visitors approach.",duration:45+mi*5+Math.floor(i/4)*10,bugs,weather,predator,objective:goal,target:goal==="feed"?(predator==="frog"?3:5):goal==="collect"?5+Math.floor(i/4):goal==="perfect"?45:0,reward:80+mi*30+i*10};}));
const forestStories:[string,string][]=[["Sweet Nap","Tap jangkrik untuk menjaga Gimiy tetap tertidur."],["Little Cricket","Berlatih mengetuk jangkrik sebelum waktu habis."],["Ant Invasion","Semut mulai datang. Geser ke samping untuk mengusirnya."],["Warm Noon","Terik siang menghangatkan sarang kecil Gimiy."],["Little Visitors","Ulat dan kumbang datang bergantian. Kumpulkan mereka."],["Light Drizzle","Tetesan hujan mulai membasahi daun."],["Cold Dew","Embun pagi membuat tempat tidur terasa dingin."],["Bug Parade","Jangkrik dan belalang memenuhi hutan."],["Windy Branch","Angin menggerakkan ranting dan membawa gangguan baru."],["Perfect Dream","Hujan turun. Jaga tidur Gimiy tetap nyenyak."]];
forestStories.forEach(([name,story],i)=>Object.assign(CHALLENGES[i]!,{name,story}));
Object.assign(CHALLENGES[0]!,{duration:20,objective:"collect",target:1,weather:{},reward:30});
Object.assign(CHALLENGES[1]!,{duration:30,objective:"collect",target:2,weather:{},reward:50});
Object.assign(CHALLENGES[2]!,{duration:35,objective:"survive",weather:{},reward:60});
export function unlockedMapBugs(map:WorldId,done:readonly string[]):BugKey[]{const list=CHALLENGES.filter(c=>c.map===map);const current=list.find(c=>!done.includes(c.id))??list[list.length-1];const index=Math.max(0,list.indexOf(current!));return MAP_BUGS[map].slice(0,Math.min(MAP_BUGS[map].length,1+Math.floor(index/2)));}
export function challengePassed(c:Challenge,seconds:number,sleep:number,collected:number,feeds:number){return seconds>=c.duration&&sleep>0&&(c.objective==="collect"?collected>=c.target:c.objective==="feed"?feeds>=c.target:c.objective==="perfect"?sleep>=c.target:true);}

export const MILESTONES=[10,25,50,75,100] as const;
export function bugComposition(ch:Challenge):Record<BugCategory,number>{
 const counts:Record<BugCategory,number>={flyer:0,crawler:0,jumper:0,invader:0};
 const first=BUG_CATEGORY[ch.bugs[0]!];
 for(const key of ch.bugs)counts[BUG_CATEGORY[key]]+=1;
 if(first)counts[first]+=Math.floor(ch.bugs.length/2)+1;
 const total=Object.values(counts).reduce((a,b)=>a+b,0);
 const entries=Object.entries(counts) as [BugCategory,number][];
 const result={flyer:0,crawler:0,jumper:0,invader:0};
 let remaining=100;
 const available=entries.filter(([,v])=>v>0);
 available.forEach(([key,v],i)=>{const p=i===available.length-1?remaining:Math.floor(v/total*100);result[key]=p;remaining-=p;});
 return result;
}
export function pickChallengeBug(ch:Challenge,random=Math.random):BugKey{
 const weights=bugComposition(ch);let roll=random()*100;
 const available=(Object.keys(weights) as BugCategory[]).filter(k=>weights[k]>0);
 const category=available.find(k=>(roll-=weights[k])<0)??available[available.length-1];
 const pool=ch.bugs.filter(k=>BUG_CATEGORY[k]===category);
 return pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]??ch.bugs[0]!;
}
export function challengeNatureDamage(ch:Challenge,bed:BedId,level:number){
 const rates:Record<Nature,number>={rain:1.2,wind:.8,heat:1.4,cold:1.3};
 return NATURE.reduce((sum,n)=>sum+INTENSITY[ch.weather[n]??"none"]*rates[n]*(1-bedReduction(bed,level,n)),0);
}
export function milestoneAvailable(done:readonly string[],claimed:readonly number[],n:number){
 return (MILESTONES as readonly number[]).includes(n)&&new Set(done.filter(id=>CHALLENGES.some(c=>c.id===id))).size>=n&&!claimed.includes(n);
}
