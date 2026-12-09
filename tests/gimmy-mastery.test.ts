import {describe,it,expect} from "vitest";
import {bugMastery,masteryCoins,BUG_THRESHOLDS} from "../src/gimmy/mastery";
describe("universal bug mastery",()=>{
it("uses all ten cumulative thresholds",()=>{BUG_THRESHOLDS.forEach((n,i)=>{expect(bugMastery(n).level).toBe(i+1);if(i>0)expect(bugMastery(n-1).level).toBe(i);});expect(bugMastery(100000).level).toBe(10);});
it("has consistent max bonuses",()=>{expect(bugMastery(1500)).toMatchObject({coinPercent:90,scorePercent:135,sleep:1.8,next:null,progress:1});expect(bugMastery(0)).toMatchObject({coinPercent:0,scorePercent:0,sleep:0});});
it("carries fractional coin bonuses without losing value",()=>{let rem=0,total=0;for(let i=0;i<5;i++){const r=masteryCoins(2,2,rem);total+=r.coins;rem=r.remainder;}expect(total).toBe(11);expect(rem).toBe(0);});
});