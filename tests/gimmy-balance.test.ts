import {describe,it,expect} from "vitest";
import {CountdownRun} from "../src/gimmy/countdown";
import {CHALLENGES,challengeNatureDamage} from "../src/gimmy/challenges";
import {BEDS} from "../src/gimmy/collections";
function left(c:typeof CHALLENGES[number],bed:typeof BEDS[number]["id"]){const run=new CountdownRun(1,()=>{},true);const damage=challengeNatureDamage(c,bed,1);for(let t=0;t<c.duration*10;t++)run.step(.1,damage*.1);return run.sleep;}
describe("weather-only balance",()=>{it("best bed leaves positive sleep in every scenario",()=>{for(const c of CHALLENGES)expect(Math.max(...BEDS.map(b=>left(c,b.id)))).toBeGreaterThan(0);});it("starter bed survives weather in first ten challenges",()=>{for(const c of CHALLENGES.slice(0,10))expect(left(c,"daun")).toBeGreaterThan(0);});});
