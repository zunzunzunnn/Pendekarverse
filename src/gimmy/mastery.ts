export const BUG_THRESHOLDS=[0,10,50,100,200,350,500,750,1000,1500] as const;
export const BUG_UPGRADE_COSTS=[0,50,150,300,500,800,1200,1800,2600,4000] as const;
export function bugMastery(count:number, purchasedLevel=1){
  let eligible=1;
  for(let i=1;i<BUG_THRESHOLDS.length;i++)if(count>=BUG_THRESHOLDS[i])eligible=i+1;
  const level=Math.min(eligible,Math.max(1,Math.floor(purchasedLevel)||1));
  const n=level-1,start=BUG_THRESHOLDS[n],next=BUG_THRESHOLDS[level]??null;
  const cost=BUG_UPGRADE_COSTS[level]??null;
  return {level,eligible,coinPercent:n*10,scorePercent:n*15,sleep:n/5,next,cost,canUpgrade:next!==null&&count>=next,progress:next===null?1:Math.max(0,Math.min(1,(count-start)/(next-start)))};
}
export function purchaseBugUpgrade(count:number,level:number,coins:number){
  const m=bugMastery(count,level);
  if(!m.canUpgrade||m.cost===null||coins<m.cost)return null;
  return {level:m.level+1,coins:coins-m.cost};
}
// Integer tenths preserve small coin bonuses across individual catches and reloads.
export function masteryCoins(base:number,level:number,remainder:number){
  const tenths=base*(10+level-1)+remainder;
  return {coins:Math.floor(tenths/10),remainder:tenths%10};
}
