import {describe,it,expect} from "vitest";
import {bugMastery,masteryCoins,purchaseBugUpgrade,BUG_THRESHOLDS,BUG_UPGRADE_COSTS} from "../src/gimmy/mastery";
describe("paid universal bug mastery",()=>{
it("collection alone unlocks eligibility but never changes level",()=>{BUG_THRESHOLDS.forEach((n,i)=>{expect(bugMastery(n).eligible).toBe(i+1);expect(bugMastery(n).level).toBe(1);});});
it("requires count and coins, buys only one level",()=>{expect(purchaseBugUpgrade(9,1,1000)).toBeNull();expect(purchaseBugUpgrade(10,1,49)).toBeNull();expect(purchaseBugUpgrade(1500,1,50)).toEqual({level:2,coins:0});expect(purchaseBugUpgrade(1500,10,10000)).toBeNull();});
it("uses all nine increasing prices and caps the purchased level",()=>{for(let i=1;i<10;i++){const r=purchaseBugUpgrade(BUG_THRESHOLDS[i],i,BUG_UPGRADE_COSTS[i]);expect(r).toEqual({level:i+1,coins:0});expect(BUG_UPGRADE_COSTS[i]).toBeGreaterThan(BUG_UPGRADE_COSTS[i-1]);}});
it("has consistent bonuses only at paid levels",()=>{expect(bugMastery(1500,10)).toMatchObject({coinPercent:90,scorePercent:135,sleep:1.8,next:null,progress:1});expect(bugMastery(1500,1)).toMatchObject({coinPercent:0,scorePercent:0,sleep:0});});
it("carries fractional coin bonuses",()=>{let rem=0,total=0;for(let i=0;i<5;i++){const r=masteryCoins(2,2,rem);total+=r.coins;rem=r.remainder;}expect(total).toBe(11);expect(rem).toBe(0);});
});