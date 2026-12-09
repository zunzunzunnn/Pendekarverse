export const BUG_THRESHOLDS=[0,10,50,100,200,350,500,750,1000,1500] as const;
export function bugMastery(count:number){
  let level=1;
  for(let i=1;i<BUG_THRESHOLDS.length;i++)if(count>=BUG_THRESHOLDS[i])level=i+1;
  const n=level-1,start=BUG_THRESHOLDS[n],next=BUG_THRESHOLDS[level]??null;
  return {level,coinPercent:n*10,scorePercent:n*15,sleep:n/5,next,progress:next===null?1:Math.max(0,Math.min(1,(count-start)/(next-start)))};
}
// Integer tenths preserve small coin bonuses across individual catches and reloads.
export function masteryCoins(base:number,level:number,remainder:number){
  const tenths=base*(10+level-1)+remainder;
  return {coins:Math.floor(tenths/10),remainder:tenths%10};
}
