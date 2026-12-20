import express from "express";
import { randomUUID } from "node:crypto";
import db from "#db/client";
import requireUser from "#middleware/requireUser";
import { normalize, stats, publicProfile } from "#utils/rpg";

const router=express.Router();
router.use(requireUser);
const places=["harbor","archive","forge","square","citadel"];
export { places };
async function getProfile(id) {
  const {rows:[u]}=await db.query("SELECT username,rpg_profile FROM users WHERE id=$1",[id]);
  return u && {name:u.username,profile:normalize(u.rpg_profile)};
}
function fighter(user) {
  const s=stats(user.profile);
  return {name:user.name,character:publicProfile(user.profile),hp:s.hp,maxHp:s.hp,power:s.power,armor:s.armor,mana:3,guard:false};
}
router.post("/visit",async(req,res,next)=>{
  const place=req.body?.place;
  if(!places.includes(place)) return res.status(400).send("Unknown location.");
  try {
    const {rows:[row]}=await db.query("SELECT rpg_profile FROM users WHERE id=$1",[req.user.id]);
    const p=normalize(row.rpg_profile), revision=p.revision;
    p.lastPlace=place;
    p.visits=[...new Set([...(p.visits||[]),place])];
    p.revision++;
    const {rowCount}=await db.query(`
      UPDATE users SET rpg_profile=$2::jsonb WHERE id=$1 AND COALESCE((rpg_profile->>'revision')::int,0)=$3
    `,[req.user.id,JSON.stringify(p),revision]);
    if(!rowCount) return res.status(409).send("Character changed elsewhere. Reload and try again.");
    res.send({lastPlace:p.lastPlace,visits:p.visits,revision:p.revision});
  } catch(e) {next(e);}
});
router.get("/rankings",async(req,res,next)=>{
  try {
    const {rows}=await db.query(`
      WITH scores AS (
        SELECT u.id,u.username,u.rpg_profile,
          COUNT(d.id) FILTER (WHERE d.winner_id=u.id)::int AS wins,
          COUNT(d.id) FILTER (WHERE d.status='finished' AND d.winner_id IS NOT NULL AND d.winner_id<>u.id)::int AS losses
        FROM users u LEFT JOIN world_duels d ON (d.challenger_id=u.id OR d.opponent_id=u.id) AND d.status='finished'
        GROUP BY u.id
      )
      SELECT *, GREATEST(0,wins*25-losses*10)::int AS points
      FROM scores ORDER BY points DESC,wins DESC,username LIMIT 50
    `);
    res.send({me:req.user.id,players:rows.map(({rpg_profile,...r},i)=>({...r,rank:i+1,character:publicProfile(rpg_profile)}))});
  } catch(e) {next(e);}
});
router.get("/duels",async(req,res,next)=>{
  try {
    const {rows}=await db.query(`
      SELECT d.*,a.username AS challenger_name,b.username AS opponent_name
      FROM world_duels d JOIN users a ON a.id=d.challenger_id JOIN users b ON b.id=d.opponent_id
      WHERE d.challenger_id=$1 OR d.opponent_id=$1 ORDER BY d.updated_at DESC LIMIT 30
    `,[req.user.id]);
    res.send(rows);
  } catch(e) {next(e);}
});
router.post("/duels",async(req,res,next)=>{
  const opponent=Number(req.body?.opponentId);
  if(!Number.isSafeInteger(opponent) || opponent<=0 || opponent===req.user.id) return res.status(400).send("Choose another player.");
  try {
    if(!await getProfile(opponent)) return res.status(404).send("Player not found.");
    const {rows:[existing]}=await db.query(`
      SELECT id FROM world_duels WHERE status IN ('pending','active')
      AND ((challenger_id=$1 AND opponent_id=$2) OR (challenger_id=$2 AND opponent_id=$1)) LIMIT 1
    `,[req.user.id,opponent]);
    if(existing) return res.status(409).send("A duel between these players is already open.");
    const {rows:[duel]}=await db.query(`
      INSERT INTO world_duels(id,challenger_id,opponent_id,status) VALUES($1,$2,$3,'pending') RETURNING *
    `,[randomUUID(),req.user.id,opponent]);
    res.status(201).send(duel);
  } catch(e) {
    if(e.code==="23505") return res.status(409).send("A duel between these players is already open.");
    next(e);
  }
});
router.post("/duels/:id",async(req,res,next)=>{
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.id)) return res.sendStatus(404);
  try {
    const {rows:[d]}=await db.query("SELECT * FROM world_duels WHERE id=$1 AND (challenger_id=$2 OR opponent_id=$2)",[req.params.id,req.user.id]);
    if(!d) return res.sendStatus(404);
    const action=req.body?.action;
    let status=d.status,state=d.state,winner=null;
    if(action==="cancel" && status==="pending" && req.user.id===d.challenger_id) status="declined";
    else if(action==="decline" && status==="pending" && req.user.id===d.opponent_id) status="declined";
    else if(action==="accept" && status==="pending" && req.user.id===d.opponent_id) {
      const a=await getProfile(d.challenger_id), b=await getProfile(d.opponent_id);
      status="active"; state={fighters:[fighter(a),fighter(b)],turn:0,round:0,log:["Duel accepted."]};
    } else if(action==="turn" && status==="active") {
      const side=req.user.id===d.challenger_id?0:1;
      if(state.turn!==side) return res.status(400).send("Wait for your turn.");
      const a=state.fighters[side], b=state.fighters[1-side], move=req.body?.move;
      if(!["pulse","skill","guard"].includes(move) || (move==="skill" && a.mana<2)) return res.status(400).send("Move unavailable.");
      let damage=0;
      if(move==="guard") a.guard=true;
      else {
        damage=a.power+(move==="skill"?9:0);
        if(b.guard) {damage=Math.max(1,damage-8); b.guard=false;}
        b.hp=Math.max(0,b.hp-damage);
        if(move==="skill") a.mana-=2;
      }
      a.mana=Math.min(5,a.mana+1);
      state.round++;
      state.log=[...state.log,move==="guard"?a.name+" guarded.":a.name+" dealt "+damage+" damage."].slice(-12);
      if(b.hp===0) {status="finished"; winner=side===0?d.challenger_id:d.opponent_id;}
      else if(state.round>=60) status="finished";
      else state.turn=1-side;
    } else if(action==="forfeit" && status==="active") {
      status="finished"; winner=req.user.id===d.challenger_id?d.opponent_id:d.challenger_id;
      state.log=[...state.log,"A player forfeited."].slice(-12);
    } else return res.status(400).send("Action unavailable.");
    const {rows:[updated]}=await db.query(`
      UPDATE world_duels SET status=$2,state=$3::jsonb,winner_id=$4,revision=revision+1,updated_at=NOW()
      WHERE id=$1 AND revision=$5 RETURNING *
    `,[d.id,status,JSON.stringify(state),winner,d.revision]);
    if(!updated) return res.status(409).send("Duel changed. Refresh and try again.");
    res.send(updated);
  } catch(e) {next(e);}
});

router.get("/window",async(req,res,next)=>{
  try{
    const {rows:messages}=await db.query(`SELECT m.id,m.kind,m.body,m.created_at,u.username
      FROM world_messages m JOIN users u ON u.id=m.user_id WHERE m.kind='chat' ORDER BY m.id DESC LIMIT 50`);
    const {rows:announcements}=await db.query(`SELECT m.id,m.kind,m.body,m.created_at,u.username
      FROM world_messages m JOIN users u ON u.id=m.user_id WHERE m.kind='announcement' ORDER BY m.id DESC LIMIT 5`);
    res.send({messages:messages.reverse(),announcements,admin:Boolean(req.user.is_admin)});
  }catch(e){next(e);}
});
router.post("/window",async(req,res,next)=>{
  const kind=req.body?.kind, body=typeof req.body?.body==="string"?req.body.body.trim():"";
  if(!["chat","announcement"].includes(kind) || !body || body.length>300) return res.status(400).send("Enter 1–300 characters.");
  if(kind==="announcement" && !req.user.is_admin) return res.sendStatus(403);
  try{
    const {rows}=await db.query(`INSERT INTO world_messages(user_id,kind,body)
      SELECT $1,$2,$3 WHERE NOT EXISTS (
        SELECT 1 FROM world_messages WHERE user_id=$1 AND created_at>now()-interval '3 seconds'
      ) RETURNING id`,[req.user.id,kind,body]);
    if(!rows.length)return res.status(429).send("Please wait a few seconds.");
    res.status(201).send({id:rows[0].id});
  }catch(e){next(e);}
});
router.delete("/window/:id",async(req,res,next)=>{
  if(!req.user.is_admin)return res.sendStatus(403);
  if(!/^\d+$/.test(req.params.id))return res.sendStatus(400);
  try{const result=await db.query("DELETE FROM world_messages WHERE id=$1",[req.params.id]);
    res.sendStatus(result.rowCount?200:404);
  }catch(e){next(e);}
});
export default router;
