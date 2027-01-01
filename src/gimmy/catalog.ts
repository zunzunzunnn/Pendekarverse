import type {BedId} from "./collections";
export type BugCategory="flyer"|"crawler"|"jumper"|"invader";
export const BUG_CATEGORY={moth:"flyer",fly:"flyer",mosquito:"flyer",bee:"flyer",wasp:"flyer",dragonfly:"flyer",firefly:"flyer",ant:"crawler",termite:"crawler",caterpillar:"crawler",snail:"crawler",beetle:"crawler",cockroach:"crawler",grasshopper:"jumper",cricket:"jumper",spider:"invader",stag:"invader",mantis:"invader",stinkbug:"invader"} as const satisfies Record<string,BugCategory>;
export type BugKey=keyof typeof BUG_CATEGORY;
export const PREDATORS={frog:{eats:["flyer","jumper"] as BugCategory[],hunger:3},gecko:{eats:["flyer","crawler"] as BugCategory[],hunger:5}};
export const NATURE=["rain","wind","heat","cold"] as const;
export type Nature=typeof NATURE[number];
export const INTENSITY={none:0,low:.25,medium:.5,high:.75,extreme:1};
export type Weather=Partial<Record<Nature,keyof typeof INTENSITY>>;
export const BED_DEFENSE:Record<BedId,Nature[]>={daun:["rain"],ranting:["wind"],bunga:["heat"],kasur:["cold"],daun2:["rain","cold"],kelapa:["rain","wind"],hamok:["wind","heat"],jamur:["rain","heat"],goa:["rain","wind","heat"],pohon:["rain","wind","cold"]};
export function categoryPower(levels:Partial<Record<BugKey,number>>){const power:Record<BugCategory,number>={flyer:0,crawler:0,jumper:0,invader:0};for(const [key,level] of Object.entries(levels)){const c=Object.prototype.hasOwnProperty.call(BUG_CATEGORY,key)?BUG_CATEGORY[key as BugKey]:undefined;if(c&&typeof level==="number"&&Number.isFinite(level))power[c]+=Math.max(0,Math.min(10,level))*10;}return power;}
export const bugReduction=(power:number)=>.45*Math.max(0,power)/(Math.max(0,power)+150);
export function bedReduction(bed:BedId,level:number,nature:Nature){const types=BED_DEFENSE[bed];return types?.includes(nature)?Math.min(.7,[0,.5,.36,.28,.22][types.length]!*(1+.05*(Math.max(1,Math.min(5,level))-1))):0;}
export function recommendBeds(owned:{id:BedId;level:number}[],weather:Weather){const total=NATURE.reduce((s,n)=>s+INTENSITY[weather[n]??"none"],0);return owned.map(b=>({...b,score:total?NATURE.reduce((s,n)=>s+INTENSITY[weather[n]??"none"]*bedReduction(b.id,b.level,n),0)/total:0})).sort((a,b)=>b.score-a.score);}
