export type MissionMetric="coins"|"cleared"|"moth"|"cricket"|"beetle"|"cockroach"|"spider"|"ant"|"termite"|"caterpillar"|"grasshopper";
export type Mission={id:string;metric:MissionMetric;goal:number;title:string;coins:number;gems:number;legacy?:boolean};
const names:Record<MissionMetric,string>={coins:"Coin",cleared:"gangguan",moth:"Ngengat",cricket:"Jangkrik",beetle:"Kumbang",cockroach:"Kecoak",spider:"Laba-laba",ant:"Semut",termite:"Rayap",caterpillar:"Ulat",grasshopper:"Belalang"};
const metrics:MissionMetric[]=["coins","moth","cleared","beetle","spider","cricket","ant","cockroach","termite","caterpillar","grasshopper"];
const starters:Mission[]=[{id:"earn100",metric:"coins",goal:100,title:"Kumpulkan 100 Coin",coins:50,gems:0,legacy:true},{id:"catch10roach",metric:"cockroach",goal:10,title:"Tangkap 10 Kecoak",coins:75,gems:0,legacy:true},{id:"clear30",metric:"cleared",goal:30,title:"Usir 30 gangguan",coins:0,gems:3,legacy:true}];
export const MISSION_LANES=starters.map((first,lane)=>[first,...Array.from({length:119},(_,j):Mission=>{
  const step=j+1,metric=metrics[(j+lane*4)%metrics.length],tier=Math.floor(j/11);
  const goal=metric==="coins"?100+tier*40:metric==="cleared"?20+tier*5:8+tier*2;
  const verb=metric==="coins"?"Kumpulkan":metric==="cleared"||["spider","ant","termite","caterpillar","grasshopper"].includes(metric)?"Usir":"Tangkap";
  return {id:`mission-${lane}-${step}`,metric,goal,title:`${verb} ${goal} ${names[metric]}`,coins:step%5===0?0:40+tier*10,gems:step%5===0?2+Math.floor(tier/3):0};
})]);
export function activeMissions(claims:readonly string[]){return MISSION_LANES.map(l=>l.find(m=>!claims.includes(m.id))??null);}
