import {describe,it,expect} from "vitest";
import {calculateGoals} from "./world-goals.js";
describe("world goals",()=>{
 it("tracks modes and daily goals independently",()=>{const goals=calculateGoals({all:10,today:2,dungeon:3,boss:1,story:0});
 expect(goals.find(g=>g.id==="daily")).toMatchObject({progress:2,unlocked:false});
 expect(goals.find(g=>g.id==="dungeon").unlocked).toBe(true);
 expect(goals.find(g=>g.id==="veteran").unlocked).toBe(true);
 expect(goals.find(g=>g.id==="story").unlocked).toBe(false);
 });
 it("caps progress and handles new players",()=>{expect(calculateGoals({}).every(g=>!g.unlocked)).toBe(true);
 expect(calculateGoals({all:99})[0].progress).toBe(1);});
});
