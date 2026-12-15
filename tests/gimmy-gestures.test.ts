import { describe,it,expect } from "vitest";
import {gestureFor,gestureMatches} from "../src/gimmy/gestures";
describe("disturbance gestures",()=>{
it("spider accepts only downward swipe",()=>{const g=gestureFor("spider");expect(gestureMatches(g,0,0,100)).toBe(false);expect(gestureMatches(g,0,-70,100)).toBe(false);expect(gestureMatches(g,70,0,100)).toBe(false);expect(gestureMatches(g,8,70,100)).toBe(true);});
it("branch insects accept horizontal swipes in either direction only",()=>{for(const type of ["ant","termite","caterpillar","leaf"]){const g=gestureFor(type);expect(gestureMatches(g,60,0,100)).toBe(true);expect(gestureMatches(g,-60,5,100)).toBe(true);expect(gestureMatches(g,0,-60,100)).toBe(false);expect(gestureMatches(g,0,0,100)).toBe(false);}});
it("grasshopper accepts upward swipe",()=>{expect(gestureMatches(gestureFor("grasshopper"),0,-60,100)).toBe(true);expect(gestureMatches(gestureFor("grasshopper"),60,0,100)).toBe(false);});
});
