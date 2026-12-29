import {describe,it,expect} from "vitest";
import {beginEncounter,resolveTurn,monsters} from "./world-combat.js";
const state=()=>({mode:"boss",stage:0,members:[{id:1,name:"A",status:"accepted",hp:100,maxHp:100,power:20,armor:4}],log:[],turn:0});
describe("world combat",()=>{
 it("creates a boss and a companion",()=>{const s=state();beginEncounter(s);expect(s.enemies).toHaveLength(2);expect(s.enemies[0].art).toBe(5);});
 it("rejects invalid targets and insufficient mana",()=>{const s=state();beginEncounter(s);s.members[0].mana=0;expect(resolveTurn(s,s.members[0],"skill",0)).toMatch(/mana/);expect(resolveTurn(s,s.members[0],"strike",99)).toMatch(/target/);});
 it("applies skill burn, guard and healing",()=>{const s=state();beginEncounter(s);s.ally=null;s.scene="terrace";const p=s.members[0];resolveTurn(s,p,"skill",0);expect(s.enemies[0].burn).toBe(1);const hp=p.hp;resolveTurn(s,p,"guard");expect(p.hp).toBeGreaterThan(hp-20);p.mana=3;resolveTurn(s,p,"heal");expect(p.mana).toBe(1);});
 it("ends when every target is defeated",()=>{const s=state();beginEncounter(s);s.ally=null;s.scene="terrace";for(const e of s.enemies)e.hp=1;expect(resolveTurn(s,s.members[0],"strike",0)).toBe(null);expect(resolveTurn(s,s.members[0],"strike",1)).toBe("won");});
 it("has distinct monster behaviors",()=>{expect(new Set(monsters.map(m=>m.behavior)).size).toBeGreaterThan(3);});
 it("waits for the party before enemies act",()=>{const s=state();s.members.push({...s.members[0],id:2,name:"B"});beginEncounter(s);const [a,b]=s.members;resolveTurn(s,a,"guard");expect(s.turn).toBe(1);expect(s.round).toBe(1);expect(a.hp).toBe(100);expect(a.guard).toBe(true);expect(resolveTurn(s,a,"strike",0)).toMatch(/turn/);resolveTurn(s,b,"strike",0);expect(s.round).toBe(2);expect(s.turn).toBe(0);expect(a.guard).toBe(false);expect(a.hp+b.hp).toBeLessThan(200);});
});

import {applyAllySupport} from "./world-combat.js";
describe("NPC support",()=>{
 it("damages an enemy and records the companion",()=>{const s=state();beginEncounter(s);s.ally={id:"fox-mechanic",name:"Fox",ability:"Overcharge"};const hp=s.enemies[0].hp;applyAllySupport(s,s.members);expect(s.enemies[0].hp).toBe(hp-8);expect(s.lastAssist.id).toBe("fox-mechanic");});
 it("heals a wounded ally or grants a ward",()=>{const s=state();beginEncounter(s);s.members[0].hp=70;s.ally={id:"archivist",name:"Archivist",ability:"Restoration"};applyAllySupport(s,s.members);expect(s.members[0].hp).toBe(84);s.ally={id:"cartographer",name:"Cartographer",ability:"Ward"};applyAllySupport(s,s.members);expect(s.members[0].ward).toBe(5);});
 it("does not trigger support every round",()=>{const s=state();beginEncounter(s);s.round=2;s.ally={id:"fox-mechanic",name:"Fox"};const hp=s.enemies[0].hp;applyAllySupport(s,s.members);expect(s.enemies[0].hp).toBe(hp);});
});

import {applyTerrain} from "./world-combat.js";
describe("battle terrain",()=>{
 it("restores mana only on the third round",()=>{const s=state();s.scene="temple";s.round=2;s.members[0].mana=2;applyTerrain(s,s.members);expect(s.members[0].mana).toBe(2);s.round=3;applyTerrain(s,s.members);expect(s.members[0].mana).toBe(3);expect(s.lastHazard.name).toBe("Temple Resonance");});
 it("does not revive fallen explorers",()=>{const s=state();s.scene="terrace";s.round=3;s.members[0].hp=0;applyTerrain(s,s.members);expect(s.members[0].hp).toBe(0);});
});

describe("new monster mechanics",()=>{
 it("drains mana on a hit",()=>{
  const s=state();beginEncounter(s);s.enemies=[{...monsters[6],maxHp:36,shield:0,burn:0}];
  const p=s.members[0];p.mana=3;resolveTurn(s,p,"guard");expect(p.mana).toBe(3);
 });
 it("pulses against every living party member",()=>{
  const s=state();s.members.push({...s.members[0],id:2,name:"B"});beginEncounter(s);
  s.enemies=[{...monsters[8],maxHp:38,shield:0,burn:0}];s.round=3;
  resolveTurn(s,s.members[0],"guard");resolveTurn(s,s.members[1],"strike",0);
  expect(s.members[0].hp).toBeLessThan(100);expect(s.members[1].hp).toBeLessThan(100);
 });
});
