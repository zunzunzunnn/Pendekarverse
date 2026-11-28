import { describe, it, expect } from "vitest";
import { CountdownRun } from "../src/gimmy/countdown";
import { ObstacleDirector } from "../src/gimmy/director";
describe("endless survival", () => {
  it("continues beyond old deadline, banks recurring rewards", () => {
    const r = new CountdownRun(1, () => {}, true);
    for(let i=0;i<600;i++){r.change(100);r.step(1);}
    expect(r.outcome).toBe("playing");
    expect(r.points).toBe(100);
    expect(r.seconds).toBe(600);
  });
  it("protects early sleep and eventually fails", () => {
    const r = new CountdownRun(1, () => {}, true);
    r.step(30,12);
    expect(r.sleep).toBeGreaterThan(40);
    for(let i=0;i<1000 && !r.awake;i++)r.step(1,12);
    expect(r.awake).toBe(true);
  });
  it("spawns threats faster later", () => {
    const d = new ObstacleDirector(1, () => 0.5, true);
    d.update(12, []);
    const early=d.nextThreat-12;
    d.update(600, []);
    expect(d.nextThreat-600).toBeLessThan(early);
  });
});