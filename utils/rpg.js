import { randomInt } from "node:crypto";

export const classes = {
  mage: { name: "Protocol Mage", hp: 100, power: 19, armor: 4, skill: "Consensus Surge", bonus: 10 },
  ranger: { name: "Block Ranger", hp: 90, power: 22, armor: 3, skill: "Hash Burst", bonus: 12 },
  warden: { name: "Ledger Warden", hp: 120, power: 15, armor: 8, skill: "Merkle Pulse", bonus: 8 },
};
export const gear = [
  {key:"pirate-coat",name:"Grand Fleet Captain Coat",slot:"body",cost:0,gems:100,rarity:"Legendary",armor:6},
  {key:"pirate-hat",name:"Grand Fleet Straw Hat",slot:"head",cost:0,gems:55,rarity:"Epic",power:3},
  {key:"shinobi-jacket",name:"Hidden Village Shinobi Jacket",slot:"body",cost:0,gems:95,rarity:"Legendary",armor:5},
  {key:"shinobi-visor",name:"Shinobi Tactical Visor",slot:"head",cost:0,gems:50,rarity:"Epic",power:3},
  {key:"soul-robe",name:"Soul Reaper Robe",slot:"body",cost:0,gems:115,rarity:"Mythic",armor:7},
  {key:"soul-greaves",name:"Soul Reaper Greaves",slot:"legs",cost:0,gems:55,rarity:"Epic",armor:4},
  {key:"ember-aura",name:"Ember Spirit Aura",slot:"aura",cost:0,gems:65,rarity:"Legendary",hp:8},
  {key:"astral-aura",name:"Astral Orbit Aura",slot:"aura",cost:0,gems:75,rarity:"Mythic",power:3},
  {key:"frost-aura",name:"Glacier Halo Aura",slot:"aura",cost:0,gems:65,rarity:"Legendary",armor:2},
  {key:"cyber-visor",name:"Cyber Knight Visor",slot:"head",cost:0,gems:45,rarity:"Legendary",power:2},
  {key:"cyber-greaves",name:"Cyber Knight Greaves",slot:"legs",cost:0,gems:50,rarity:"Legendary",armor:3},
  {key:"crimson-visor",name:"Crimson Knight Visor",slot:"head",cost:0,gems:55,rarity:"Mythic",power:3},
  {key:"crimson-greaves",name:"Crimson Knight Greaves",slot:"legs",cost:0,gems:60,rarity:"Mythic",armor:4},
  {key:"aurora-wings",name:"Aurora Seraph Wings",slot:"wings",cost:0,gems:80,rarity:"Legendary",armor:2},
  {key:"inferno-wings",name:"Inferno Phoenix Wings",slot:"wings",cost:0,gems:100,rarity:"Mythic",power:4},
  {key:"void-wings",name:"Void Oracle Wings",slot:"wings",cost:0,gems:120,rarity:"Mythic",hp:20},
  {key:"cyber-knight",name:"Cyber Knight Cosplay",slot:"body",cost:0,gems:90,rarity:"Legendary",armor:7},
  {key:"crimson-knight",name:"Crimson Knight Cosplay",slot:"body",cost:0,gems:110,rarity:"Mythic",power:6},
  {key:"crystal-drake",name:"Crystal Drake Companion",slot:"pet",cost:0,gems:70,rarity:"Legendary",hp:15},
  {key:"solar-drake",name:"Solar Drake Companion",slot:"pet",cost:0,gems:95,rarity:"Mythic",power:5},
  { key:"apprentice-hood", name:"Apprentice Hood", slot:"head", cost:0, rarity:"Common", armor:1 },
  { key:"field-coat", name:"Field Coat", slot:"body", cost:0, rarity:"Common", armor:2 },
  { key:"field-trousers", name:"Field Trousers", slot:"legs", cost:0, rarity:"Common", armor:1 },
  { key:"field-boots", name:"Field Boots", slot:"feet", cost:0, rarity:"Common", armor:1 },
  { key:"spark-focus", name:"Spark Focus", slot:"focus", cost:0, rarity:"Common", power:2 },
  { key:"block-charm", name:"Block Charm", slot:"charm", cost:0, rarity:"Common", hp:5 },
  { key:"oracle-crown", name:"Oracle Crown", slot:"head", cost:160, rarity:"Epic", power:4 },
  { key:"nebula-coat", name:"Nebula Coat", slot:"body", cost:180, rarity:"Epic", armor:6 },
  { key:"validator-greaves", name:"Validator Greaves", slot:"legs", cost:110, rarity:"Rare", armor:3 },
  { key:"comet-boots", name:"Comet Boots", slot:"feet", cost:120, rarity:"Rare", power:3 },
  { key:"aurora-focus", name:"Aurora Focus", slot:"focus", cost:240, rarity:"Legendary", power:8 },
  { key:"lucky-dog", name:"Lucky Dog Charm", slot:"charm", cost:130, rarity:"Rare", hp:18 },
  { key:"penguin-cap", name:"Penguin Parade Cap", slot:"head", cost:95, rarity:"Rare", armor:3 },
  { key:"pixel-robe", name:"Pixel Parade Robe", slot:"body", cost:210, rarity:"Legendary", armor:4, hp:12 },
  { key:"fork-visor", name:"Fork Visor", slot:"head", cost:125, rarity:"Rare", power:3 },
  { key:"harbor-mantle", name:"Harbor Mantle", slot:"body", cost:145, rarity:"Rare", armor:4 },
  { key:"prism-leggings", name:"Prism Leggings", slot:"legs", cost:190, rarity:"Epic", armor:4, hp:6 },
  { key:"pudding-shoes", name:"Pudding Shoes", slot:"feet", cost:90, rarity:"Rare", armor:2, hp:5 },
  { key:"genesis-crystal", name:"Genesis Crystal", slot:"focus", cost:190, rarity:"Epic", power:6 },
  { key:"sleepy-block", name:"Sleepy Block Charm", slot:"charm", cost:110, rarity:"Rare", hp:12 },
];
export const cards = [
  { key:"restore", name:"Recovery Packet", cost:40, description:"Restore 30 health in battle." },
  { key:"scroll", name:"Prism Spell Scroll", cost:100, description:"Learn Prism Wave, a reusable battle skill." },
];
const slots = ["head","body","legs","feet","focus","charm"];
const species = ["human","fox","automaton"];
const skin = ["#f3d2af","#d9a278","#a96f4f","#704735","#53362d"];
const hair = ["#302b42","#75452f","#e5bd70","#e2e6ef","#5a72c7","#b85b91"];
const faces = ["oval","round","angular"];
const eyeColors = ["#44c9bd","#6389e8","#b47ae8","#e6ad47","#69af69"];
const styles = ["swept","short","long"];
const builds = ["slim","average","broad"];
const presentations = ["feminine","masculine","neutral"];
const starters = gear.filter(x=>x.cost===0 && !x.gems);
export function normalize(raw = {}) {
  return {
    revision:0, classKey:"mage",
    appearance:{ species:"human", presentation:"neutral", skin:skin[1], hair:hair[0], style:"swept", build:"average", face:"oval", eyes:eyeColors[0] },
    owned:starters.map(x=>x.key), equipped:Object.fromEntries(starters.map(x=>[x.slot,x.key])),
    cards:{restore:1,scroll:0}, learned:[], claimedLevel:1, cleared:[], battle:null,
    ...raw,
  };
}
const equipmentSets = [
  ["pirate-hat","pirate-coat"],
  ["shinobi-visor","shinobi-jacket"],
  ["soul-robe","soul-greaves"],
  ["cyber-visor","cyber-knight","cyber-greaves"],
  ["crimson-visor","crimson-knight","crimson-greaves"],
  ["oracle-crown","nebula-coat","prism-leggings"],
  ["fork-visor","harbor-mantle","validator-greaves"],
  ["penguin-cap","pixel-robe","pudding-shoes"],
];
export function stats(profile) {
  const base = classes[profile.classKey] || classes.mage;
  const items = gear.filter(x=>profile.equipped[x.slot]===x.key && profile.owned.includes(x.key));
  const counts=equipmentSets.map(set=>set.filter(key=>items.some(x=>x.key===key)).length);
  return Object.fromEntries(["hp","power","armor"].map(k=>[k,
    (base[k]||0)+items.reduce((n,x)=>n+(x[k]||0),0)
    +(k==="armor"?counts.filter(n=>n>=2).length*2:0)
    +(k==="power"?counts.filter(n=>n>=3).length*5:0)
  ]));
}
export function publicProfile(p) {
  const x = normalize(p);
  return { classKey:x.classKey, appearance:x.appearance, equipped:x.equipped, stats:stats(x) };
}
export function validAppearance(a) {
  return a && species.includes(a.species) && presentations.includes(a.presentation) &&
    skin.includes(a.skin) && hair.includes(a.hair) && styles.includes(a.style) && builds.includes(a.build) &&
    (a.face === undefined || faces.includes(a.face)) && (a.eyes === undefined || eyeColors.includes(a.eyes));
}
export const choices = { species, skin, hair, styles, builds, presentations, faces, eyeColors };
export function grantLevels(p, level) {
  const rewards = [];
  for (let n=p.claimedLevel+1; n<=level; n++) {
    if (n%3===0) { p.cards.restore++; rewards.push("Recovery Packet"); continue; }
    const pool = gear.filter(g=>g.cost>0 && !p.owned.includes(g.key));
    if (!pool.length) { p.cards.restore++; rewards.push("Recovery Packet"); continue; }
    const item = pool[randomInt(pool.length)];
    p.owned.push(item.key); rewards.push(item.name);
  }
  p.claimedLevel = Math.max(p.claimedLevel, level);
  return rewards;
}
export const enemies = [
  { name:"Glitch Wisp", location:"Genesis Harbor", hp:68, power:10 },
  { name:"Fork Sentinel", location:"Forked Archive", hp:95, power:14 },
  { name:"Consensus Guardian", location:"Validator Citadel", hp:125, power:17 },
];
export function beginBattle(p, stage) {
  const s=stats(p);
  p.battle={stage, hp:s.hp, mana:3, enemyHp:enemies[stage].hp, turn:0, status:"active", log:["Entered "+enemies[stage].location+"."]};
}
export function takeTurn(p, action) {
  const b=p.battle, s=stats(p), enemy=enemies[b.stage];
  let damage=0, guard=false;
  if (action==="pulse") damage=s.power;
  else if (action==="skill" && b.mana>=2) { damage=s.power+classes[p.classKey].bonus; b.mana-=2; if(p.classKey==="warden") b.hp=Math.min(s.hp,b.hp+12); if(p.classKey==="mage") b.mana++; }
  else if (action==="prism" && b.mana>=2 && p.learned.includes("prism")) { damage=s.power+8; b.mana-=2; }
  else if (action==="guard") guard=true;
  else if (action==="restore" && p.cards.restore>0) { p.cards.restore--; b.hp=Math.min(s.hp,b.hp+30); }
  else return false;
  b.enemyHp=Math.max(0,b.enemyHp-damage);
  const log=damage ? "Your spell dealt "+damage+" damage." : guard ? "Shield raised." : "Recovery Packet restored health.";
  b.turn++;
  b.mana=Math.min(5,b.mana+1);
  if (!b.enemyHp) {
    b.status="won";
    if (!p.cleared.includes(b.stage)) { p.cleared.push(b.stage); p.cards.restore++; }
    b.log=[...b.log,log,enemy.name+" cleared."].slice(-6);
    return true;
  }
  const hit=Math.max(1,enemy.power-s.armor-(guard?8:0));
  b.hp=Math.max(0,b.hp-hit);
  if (!b.hp) b.status="lost";
  b.log=[...b.log,log,enemy.name+" returned "+hit+" damage."].slice(-6);
  return true;
}
