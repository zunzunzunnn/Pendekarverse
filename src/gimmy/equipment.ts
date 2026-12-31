import type { BedId, WorldId } from "./collections";
import accessoryPreviews from "./accessory-previews.json";
export const SLOTS=["hat","blanket","outfit","pillow","extra"] as const;
export type Slot=typeof SLOTS[number];
export type Accessory={id:string;slot:Slot;name:string;icon:string;price:number;effect:string;drain?:number;damage?:number;heal?:number;weather?:number;reaction?:number};
export const ACCESSORIES:Accessory[]=[
{id:"sleep-cap",slot:"hat",name:"Sleep Cap",icon:"🧢",price:120,effect:"−5% gangguan",damage:.05},
{id:"earmuffs",slot:"hat",name:"Cozy Earmuffs",icon:"🎧",price:450,effect:"−10% gangguan",damage:.10},
{id:"leaf-blanket",slot:"blanket",name:"Leaf Blanket",icon:"🍃",price:180,effect:"−5% Sleep drain",drain:.05},
{id:"cloud-blanket",slot:"blanket",name:"Cloud Blanket",icon:"☁️",price:600,effect:"−10% Sleep drain",drain:.10},
{id:"pajamas",slot:"outfit",name:"Cozy Pajamas",icon:"👕",price:250,effect:"−8% cuaca",weather:.08},
{id:"raincoat",slot:"outfit",name:"Rainy Pajamas",icon:"🧥",price:700,effect:"−18% cuaca",weather:.18},
{id:"moss-pillow",slot:"pillow",name:"Moss Pillow",icon:"🛏️",price:200,effect:"+8% Sleep recovery",heal:.08},
{id:"dream-pillow",slot:"pillow",name:"Dream Pillow",icon:"🌙",price:650,effect:"+16% Sleep recovery",heal:.16},
{id:"sleep-mask",slot:"extra",name:"Sleep Mask",icon:"😴",price:220,effect:"+5% waktu reaksi",reaction:.05},
{id:"dream-charm",slot:"extra",name:"Dream Charm",icon:"✨",price:750,effect:"+10% waktu reaksi",reaction:.10}
];
export const MAP_TRAITS:Record<WorldId,{label:string;drain:number;damage:number;heal:number;reaction:number;weatherInterval:number;weatherPool:("rain"|"wind"|"thunder")[]}>={
forest:{label:"Hutan tenang · −10% Sleep drain",drain:.9,damage:1,heal:1,reaction:1,weatherInterval:1,weatherPool:["rain","wind","thunder"]},
rainforest:{label:"+15% pemulihan · hujan lebih sering",drain:1,damage:1,heal:1.15,reaction:1,weatherInterval:.8,weatherPool:["rain","rain","wind","thunder"]},
village:{label:"−15% damage gangguan · cuaca normal",drain:1,damage:.85,heal:1,reaction:1,weatherInterval:1,weatherPool:["rain","wind","thunder"]},
canopy:{label:"+15% waktu reaksi · angin lebih sering",drain:1,damage:1,heal:1,reaction:1.15,weatherInterval:.9,weatherPool:["wind","wind","rain","thunder"]},
dream:{label:"−20% Sleep drain · +15% damage gangguan",drain:.8,damage:1.15,heal:1,reaction:1,weatherInterval:1.2,weatherPool:["rain","wind","thunder"]}
};
export const BED_COSTS=[0,100,250,500,1000] as const;
export function bedLevel(n:unknown){return typeof n==="number"&&Number.isFinite(n)?Math.max(1,Math.min(5,Math.floor(n))):1;}
export function bedUpgrade(level:number,coins:number){const lv=bedLevel(level),cost=BED_COSTS[lv];return cost===undefined||coins<cost?null:{level:lv+1,coins:coins-cost};}
const BED_SLEEP_BASE:Record<BedId,number>={daun:0,daun2:.08,ranting:.02,goa:.04,kasur:.06,hamok:.08,bunga:.09,kelapa:.10,jamur:.11,pohon:.12};
export function bedSleepBonus(id:BedId,level:number){return Math.round((BED_SLEEP_BASE[id]+(bedLevel(level)-1)*.05)*100);}
export function equipmentStats(bed:BedId,level:number,map:WorldId,owned:readonly string[],equipped:Partial<Record<Slot,string>>){
 const trait=MAP_TRAITS[map],items=ACCESSORIES.filter(a=>owned.includes(a.id)&&equipped[a.slot]===a.id);
 // Locked previews are deliberately excluded until the unlock system enables them.
 const previewItems=accessoryPreviews.filter(a=>!a.locked&&owned.includes(a.id)&&equipped[a.slot as Slot]===a.id);
 const sum=(key:"drain"|"damage"|"heal"|"weather"|"reaction")=>items.reduce((n,a)=>n+(a[key]??0),0)+previewItems.reduce((n,a)=>n+(a.ability.key===key?a.ability.amount/100:0),0);
 const base=BED_SLEEP_BASE;
 return {drain:Math.max(.55,trait.drain*(1-base[bed]-(bedLevel(level)-1)*.05-sum("drain"))),damage:Math.max(.6,trait.damage*(1-sum("damage"))),heal:Math.min(1.5,trait.heal+sum("heal")),weather:Math.max(.65,1-sum("weather")),reaction:Math.min(1.4,trait.reaction+sum("reaction"))};
}
