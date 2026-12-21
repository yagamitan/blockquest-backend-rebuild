import {calculateGoals} from "#utils/world-goals";
import {beginEncounter,resolveTurn} from "#utils/world-combat";
import express from "express";
import {randomUUID,randomInt} from "node:crypto";
import db from "#db/client";
import requireUser from "#middleware/requireUser";
import {normalize,stats} from "#utils/rpg";

const router=express.Router();
router.use(requireUser);
const lootPool=["validator-greaves","fork-visor","harbor-mantle","genesis-crystal","oracle-crown"];
const lootChance={field:15,dungeon:45,boss:70,story:30};
const modes={
 field:[{name:"Dustlane Slime",hp:32,attack:6}],
 dungeon:[{name:"Archive Drone",hp:35,attack:7},{name:"Fork Knight",hp:48,attack:9},{name:"Vault Keeper",hp:64,attack:10}],
 boss:[{name:"Consensus Colossus",hp:95,attack:11}],
 story:[{name:"Signal Sentinel",hp:36,attack:7},{name:"Broken Record",hp:48,attack:9}]
};
async function member(id,status){
 const {rows:[u]}=await db.query("SELECT u.id,u.username,u.rpg_profile,t.title FROM users u LEFT JOIN world_titles t ON t.user_id=u.id WHERE u.id=$1",[id]);
 if(!u)return null;
 const s=stats(normalize(u.rpg_profile));
 return {id:u.id,name:u.username,title:u.title,status,hp:s.hp,maxHp:s.hp,power:s.power,armor:s.armor};
}
function begin(s){beginEncounter(s);}
function fighters(s){return s.members.filter(m=>m.status==="accepted");}
function advance(s){
 const list=fighters(s);
 do{s.turn=(s.turn+1)%list.length;}while(list[s.turn].hp<=0 && list.some(m=>m.hp>0));
}
function validId(id){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);}
router.get("/",async(req,res,next)=>{
 try{
  const {rows}=await db.query(`SELECT * FROM world_adventures WHERE state->'members' @> $1::jsonb
   ORDER BY updated_at DESC LIMIT 30`,[JSON.stringify([{id:req.user.id}])]);
  res.send({me:req.user.id,adventures:rows});
 }catch(e){next(e);}
});
async function loadGoals(userId){
 const {rows:[totals]}=await db.query(`SELECT COUNT(*)::int AS all,
  COUNT(*) FILTER (WHERE r.created_at >= (date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'))::int AS today,
  COUNT(*) FILTER (WHERE a.state->>'mode'='dungeon')::int AS dungeon,
  COUNT(*) FILTER (WHERE a.state->>'mode'='boss')::int AS boss,
  COUNT(*) FILTER (WHERE a.state->>'mode'='story')::int AS story
  FROM world_rewards r JOIN world_adventures a ON a.id=r.adventure_id WHERE r.user_id=$1`,[userId]);
 return calculateGoals(totals);
}
router.get("/goals",async(req,res,next)=>{
 try{
  const goals=await loadGoals(req.user.id);
  const {rows:[selected]}=await db.query("SELECT title FROM world_titles WHERE user_id=$1",[req.user.id]);
  res.send({goals,title:selected?.title||null});
 }catch(e){next(e);}
});
router.post("/title",async(req,res,next)=>{
 try{
  const goals=await loadGoals(req.user.id), title=req.body?.title;
  if(!goals.some(g=>g.unlocked&&g.title===title))return res.status(400).send("Title is locked.");
  await db.query("INSERT INTO world_titles(user_id,title) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET title=EXCLUDED.title",[req.user.id,title]);
  res.send({title});
 }catch(e){next(e);}
});

router.post("/",async(req,res,next)=>{
 const mode=req.body?.mode;
 if(!Object.hasOwn(modes,mode))return res.status(400).send("Unknown adventure.");
 try{
  const m=await member(req.user.id,"accepted");
  const state={mode,phase:"lobby",stage:0,members:[m],log:["Expedition created."],turn:0};
  if(mode==="story")state.phase="choice";
  const {rows:[run]}=await db.query("INSERT INTO world_adventures(id,leader_id,state) VALUES($1,$2,$3::jsonb) RETURNING *",[randomUUID(),req.user.id,JSON.stringify(state)]);
  res.status(201).send(run);
 }catch(e){next(e);}
});
router.post("/:id",async(req,res,next)=>{
 if(!validId(req.params.id))return res.sendStatus(404);
 try{
  const {rows:[run]}=await db.query("SELECT * FROM world_adventures WHERE id=$1",[req.params.id]);
  if(!run)return res.sendStatus(404);
  const s=run.state, me=s.members.find(m=>m.id===req.user.id), leader=run.leader_id===req.user.id;
  if(!me)return res.sendStatus(403);
  const {action,value}=req.body||{};
  let completedNow=false;
  const fail=()=>res.status(400).send("Action unavailable.");
  if(action==="accept"&&me.status==="invited"&&s.phase==="lobby")me.status="accepted";
  else if(action==="decline"&&me.status==="invited"&&s.phase==="lobby")me.status="declined";
  else if(action==="invite"&&leader&&s.phase==="lobby"&&s.mode!=="story"){
   if(s.members.filter(m=>m.status!=="declined").length>=4)return res.status(400).send("Party is full.");
   if(typeof value!=="string"||!value.trim())return fail();
   const {rows:[u]}=await db.query("SELECT id FROM users WHERE username=$1",[value.trim()]);
   if(!u)return res.status(404).send("Explorer not found.");
   if(s.members.some(m=>m.id===u.id&&m.status!=="declined"))return res.status(400).send("Already invited.");
   s.members=s.members.filter(m=>m.id!==u.id);
   s.members.push(await member(u.id,"invited"));
  }else if(action==="start"&&leader&&s.phase==="lobby"){
   s.members=s.members.filter(m=>m.status==="accepted");begin(s);
  }else if(action==="choice"&&leader&&s.phase==="choice"){
   if(!["investigate","protect"].includes(value))return fail();
   s.path=value;s.log.push(value==="investigate"?"You followed the signal.":"You protected the harbor.");
   if(value==="protect"){me.armor+=2;}
   begin(s);
  }else if(action==="turn"&&s.phase==="combat"&&me.status==="accepted"){
   const list=fighters(s);
   if(list[s.turn]?.id!==me.id)return res.status(400).send("Wait for your turn.");
   if(!["strike","skill","guard","heal"].includes(value))return fail();
   const result=resolveTurn(s,me,value,req.body.target);
   if(result && result!=="won" && result!=="lost")return res.status(400).send(result);
   if(result==="won"){
    if(s.stage+1<modes[s.mode].length){s.stage++;for(const m of list)m.hp=Math.min(m.maxHp,m.hp+8);begin(s);}
    else{s.phase="won";s.log.push("Expedition complete.");completedNow=true;
     s.reward=({field:{xp:10,coins:3},dungeon:{xp:25,coins:8},boss:{xp:30,coins:12},story:{xp:20,coins:6}})[s.mode];}
   }
  }else if(action==="close"&&leader&&["lobby","choice","combat","won","lost"].includes(s.phase))s.phase="closed";
  else return fail();
  s.log=s.log.slice(-30);
  const lootKey=completedNow&&randomInt(100)<lootChance[s.mode]?lootPool[randomInt(lootPool.length)]:null;
  const {rows:[updated]}=await db.query(`WITH updated AS (
   UPDATE world_adventures SET state=$2::jsonb,revision=revision+1,updated_at=now()
   WHERE id=$1 AND revision=$3 RETURNING *
  ), paid AS (
   INSERT INTO world_rewards(adventure_id,user_id,xp,coins)
   SELECT updated.id,member.id,$6,$7 FROM updated
   CROSS JOIN unnest($5::int[]) AS member(id) WHERE $4::boolean
   ON CONFLICT DO NOTHING RETURNING user_id
  ), dropped AS (
   INSERT INTO world_loot(user_id,item_key,adventure_id)
   SELECT paid.user_id,$8,updated.id FROM paid CROSS JOIN updated JOIN users u ON u.id=paid.user_id
   WHERE $8::text IS NOT NULL AND NOT (COALESCE(u.rpg_profile->'owned','[]'::jsonb) ? $8::text)
   ON CONFLICT DO NOTHING RETURNING user_id
  ) SELECT updated.*, $8::text AS loot_key, COALESCE((SELECT json_agg(user_id) FROM dropped),'[]'::json) AS loot_recipients FROM updated`,[run.id,JSON.stringify(s),run.revision,completedNow,fighters(s).map(m=>m.id),s.reward?.xp||1,s.reward?.coins||1,lootKey]);
  if(!updated)return res.status(409).send("Expedition changed. Refresh and try again.");
  res.send(updated);
 }catch(e){next(e);}
});
export default router;
