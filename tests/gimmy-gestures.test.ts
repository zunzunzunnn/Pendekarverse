import { describe,it,expect } from "vitest";
import {gestureFor,gestureMatches} from "../src/gimmy/gestures";
describe("disturbance gestures",()=>{
it("spider accepts only downward swipe",()=>{const g=gestureFor("spider");expect(gestureMatches(g,0,0,100)).toBe(false);expect(gestureMatches(g,0,-70,100)).toBe(false);expect(gestureMatches(g,70,0,100)).toBe(false);expect(gestureMatches(g,8,70,100)).toBe(true);});
it("uses distinct motions",()=>{expect(gestureMatches(gestureFor("frog"),0,0,900)).toBe(true);expect(gestureMatches(gestureFor("frog"),0,0,100)).toBe(false);expect(gestureMatches(gestureFor("termite"),0,-60,100)).toBe(true);expect(gestureMatches(gestureFor("leaf"),-60,5,100)).toBe(true);expect(gestureMatches(gestureFor("ant"),60,0,100)).toBe(false);});
});