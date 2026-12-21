import {randomInt} from "node:crypto";
export const monsters=[
 {name:"Crystal Slime",art:0,hp:32,attack:6,behavior:"attack"},
 {name:"Clockwork Fox",art:1,hp:28,attack:8,behavior:"quick"},
 {name:"Fork Knight",art:2,hp:48,attack:9,behavior:"shield"},
 {name:"Jade Tide Serpent",art:3,hp:40,attack:7,behavior:"heal"},
 {name:"Lotus Shell Guardian",art:4,hp:56,attack:8,behavior:"shield"},
 {name:"Consensus Dragon",art:5,hp:110,attack:11,behavior:"enrage"},
 {name:"Storm Kirin",art:6,hp:36,attack:8,behavior:"drain"},
 {name:"Jade Bastion",art:7,hp:62,attack:8,behavior:"shield"},
 {name:"Coral Wisp",art:8,hp:38,attack:7,behavior:"pulse"}
];
export const allies=[
 {id:"fox-mechanic",name:"Fox Mechanic",ability:"Overcharge"},
 {id:"archivist",name:"Archivist",ability:"Restoration"},
 {id:"cartographer",name:"Cartographer",ability:"Ward"}
];
const scenes=["terrace","temple","archive"];
const routes={
 field:[[0,1],[0,3],[1,3],[6,0],[8,1],[6,8],[7,0]],
 dungeon:[[1,0],[7,3],[4,8]],
 boss:[[5,0]],
 story:[[0,1],[2,3]]
};
export function beginEncounter(s){
 let ids=s.mode==="field"?routes.field[randomInt(0,routes.field.length)]:routes[s.mode][s.stage];
 if(s.mode==="story"&&s.path==="protect")ids=s.stage===0?[1,0]:[4,1];
 const count=s.members.filter(m=>m.status==="accepted").length;
 s.enemies=ids.map(id=>{
  const m=monsters[id],hp=Math.ceil(m.hp*(1+Math.max(0,count-1)*.5));
  return {...m,hp,maxHp:hp,shield:0,burn:0};
 });
 s.scene=scenes[randomInt(scenes.length)];
 s.ally=randomInt(100)<45?{...allies[randomInt(allies.length)]}:null;
 s.lastAssist=null;
 s.lastHazard=null;
 for(const m of s.members){m.mana=3;m.guard=false;m.ward=0;}
 s.enemy=s.enemies[0];s.phase="combat";s.turn=0;s.round=1;
 s.log.push("Encounter: "+s.enemies.map(e=>e.name).join(", ")+".");
}
export const terrainEffects={
 terrace:{name:"Spirit Spring",description:"Every third round restores 4 HP to living explorers."},
 temple:{name:"Temple Resonance",description:"Every third round restores 1 MP to living explorers."},
 archive:{name:"Crystal Veil",description:"Every third round grants living explorers 3 ward."}
};
export function applyTerrain(s,list){
 if(s.round%3!==0)return;
 const effect=terrainEffects[s.scene];
 if(!effect)return;
 for(const m of list.filter(m=>m.hp>0)){
  if(s.scene==="terrace")m.hp=Math.min(m.maxHp,m.hp+4);
  if(s.scene==="temple")m.mana=Math.min(5,(m.mana??3)+1);
  if(s.scene==="archive")m.ward=(m.ward||0)+3;
 }
 s.lastHazard={name:effect.name,round:s.round};
 s.log.push(effect.name+" activated.");
}
export function applyAllySupport(s,list){
 if(!s.ally||(s.round-1)%3!==0)return;
 const ally=s.ally;
 let message="";
 if(ally.id==="fox-mechanic"){
  const enemy=s.enemies.find(e=>e.hp>0);
  if(!enemy)return;
  const damage=Math.min(enemy.hp,8+s.stage*2);
  enemy.hp-=damage;message=ally.name+" dealt "+damage+" to "+enemy.name+".";
 }else if(ally.id==="archivist"){
  const living=list.filter(m=>m.hp>0);
  if(!living.length)return;
  const target=living.reduce((a,b)=>a.hp/a.maxHp<b.hp/b.maxHp?a:b);
  const amount=Math.min(14,target.maxHp-target.hp);
  if(!amount)return;
  target.hp+=amount;message=ally.name+" restored "+amount+" HP to "+target.name+".";
 }else if(ally.id==="cartographer"){
  for(const m of list.filter(m=>m.hp>0))m.ward=5;
  message=ally.name+" granted the party a ward.";
 }else return;
 s.lastAssist={id:ally.id,name:ally.name,ability:ally.ability,message,round:s.round};
 s.log.push(message);
}
function enemyPhase(s,list){
 applyTerrain(s,list);
 applyAllySupport(s,list);
 for(const e of s.enemies.filter(e=>e.hp>0)){
  if(e.burn){e.hp=Math.max(0,e.hp-3);e.burn--;if(!e.hp){s.log.push(e.name+" fell to arcane burn.");continue;}}
  const alive=s.enemies.filter(x=>x.hp>0);
  if(e.behavior==="shield"&&s.round%2===0){e.shield=6;s.log.push(e.name+" raised a barrier.");continue;}
  if(e.behavior==="heal"&&s.round%3===0){const ally=alive.reduce((a,b)=>a.hp/a.maxHp<b.hp/b.maxHp?a:b);ally.hp=Math.min(ally.maxHp,ally.hp+8);s.log.push(e.name+" restored an enemy.");continue;}
  if(e.behavior==="pulse"&&s.round%3===0){
   for(const victim of list.filter(m=>m.hp>0)){
    const damage=Math.max(1,e.attack-victim.armor-(victim.guard?7:0)-(victim.ward||0));
    victim.hp=Math.max(0,victim.hp-damage);victim.ward=0;
    s.log.push(e.name+" pulsed for "+damage+" against "+victim.name+".");
   }
   continue;
  }
  const targets=list.filter(m=>m.hp>0);
  if(!targets.length)break;
  const victim=targets.length===1?targets[0]:targets[randomInt(targets.length)];
  const bonus=e.behavior==="enrage"&&e.hp<=e.maxHp/2?4:e.behavior==="quick"&&s.round%2===0?2:0;
  const damage=Math.max(1,e.attack+bonus-victim.armor-(victim.guard?7:0)-(victim.ward||0));
  victim.ward=0;
  if(e.behavior==="drain")victim.mana=Math.max(0,(victim.mana??3)-1);
  victim.hp=Math.max(0,victim.hp-damage);s.log.push(e.name+" dealt "+damage+" to "+victim.name+".");
 }
 for(const m of list){m.guard=false;m.ward=0;}
}
export function resolveTurn(s,me,action,target){
 if(!s.enemies)s.enemies=[{...s.enemy,art:0,behavior:"attack",shield:0,burn:0}];
 const list=s.members.filter(m=>m.status==="accepted");
 const current=list[s.turn];
 if(current?.id!==me.id||me.hp<=0)return "Wait for your turn.";
 me.mana??=3;
 if(!["strike","skill","guard","heal"].includes(action))return "Unknown action.";
 if((action==="skill"||action==="heal")&&me.mana<2)return "Not enough mana.";
 const index=target===undefined?s.enemies.findIndex(e=>e.hp>0):Number(target);
 const enemy=s.enemies[index];
 if(["strike","skill"].includes(action)&&(!Number.isInteger(index)||!enemy||enemy.hp<=0))return "Choose a living target.";
 if(action==="guard"){me.guard=true;me.mana=Math.min(5,me.mana+1);s.log.push(me.name+" guarded.");}
 else if(action==="heal"){me.mana-=2;const amount=Math.min(18,me.maxHp-me.hp);me.hp+=amount;s.log.push(me.name+" restored "+amount+" HP.");}
 else{
  const raw=me.power+(action==="skill"?8:0),blocked=Math.min(enemy.shield||0,raw);
  enemy.shield=(enemy.shield||0)-blocked;
  const damage=Math.max(1,raw-blocked);enemy.hp=Math.max(0,enemy.hp-damage);
  if(action==="skill"){me.mana-=2;enemy.burn=2;}else me.mana=Math.min(5,me.mana+1);
  s.log.push(me.name+" dealt "+damage+" to "+enemy.name+".");
 }
 if(s.enemies.every(e=>e.hp===0)){s.enemy=s.enemies[0];return "won";}
 let next=s.turn+1;
 while(next<list.length&&list[next].hp<=0)next++;
 if(next>=list.length){
  enemyPhase(s,list);
  if(s.enemies.every(e=>e.hp===0)){s.enemy=s.enemies[0];return "won";}
  if(!list.some(m=>m.hp>0)){s.phase="lost";s.log.push("The party withdrew.");return "lost";}
  s.round++;next=list.findIndex(m=>m.hp>0);
 }
 s.turn=next;s.enemy=s.enemies.find(e=>e.hp>0);return null;
}
