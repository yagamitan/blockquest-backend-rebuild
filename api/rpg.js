import express from "express";
import db from "#db/client";
import requireUser from "#middleware/requireUser";
import { getShopState } from "#db/queries/shop";
import { classes, gear, cards, choices, normalize, stats, validAppearance,
  grantLevels, enemies, beginBattle, takeTurn } from "#utils/rpg";
import { getPlayerStats } from "#db/queries/players";

const router = express.Router();
router.use(requireUser);
async function load(id) {
  const { rows: [row] } = await db.query("SELECT rpg_profile, coins_spent, gems, is_admin FROM users WHERE id=$1", [id]);
  if (!row) return null;
  const {rows:loot}=await db.query("SELECT item_key FROM world_loot WHERE user_id=$1",[id]);
  const player = await getPlayerStats(id);
  const profile=normalize(row.rpg_profile);
  profile.owned=[...new Set([...profile.owned,...loot.map(x=>x.item_key)])];
  return { ...row, profile, level:Math.floor(player.xp/250)+1 };
}
function view(row) {
  return { profile:row.profile, stats:stats(row.profile), level:row.level, admin:row.is_admin,
    classes, gear, cards, choices, enemies, gems:row.gems, pending:Math.max(0,row.level-row.profile.claimedLevel) };
}
router.get("/", async (req,res,next) => {
  try {
    const row=await load(req.user.id);
    if (!row) return res.sendStatus(404);
    res.send(view(row));
  } catch (error) { next(error); }
});
router.post("/action", async (req,res,next) => {
  try {
    const row=await load(req.user.id);
    if (!row) return res.sendStatus(404);
    const p=row.profile, revision=p.revision;
    const { action, value }=req.body ?? {};
    let cost=0, gemCost=0, gemReward=0, message="Saved.";
    const active=p.battle?.status==="active";
    if (action==="customize") {
      if (!validAppearance(value?.appearance) || !Object.hasOwn(classes,value?.classKey ?? "")) return res.status(400).send("Invalid character settings.");
      if (active && value.classKey!==p.classKey) return res.status(400).send("Finish the battle before changing class.");
      p.appearance=Object.fromEntries(["species","presentation","skin","hair","style","build","face","eyes"].map(k=>[k,value.appearance[k]]));
      p.appearance.face ??= "oval"; p.appearance.eyes ??= "#44c9bd"; p.classKey=value.classKey;
    } else if (action==="buy") {
      const item=gear.find(g=>g.key===value), card=cards.find(c=>c.key===value);
      if (!item && !card) return res.status(404).send("Item not found.");
      if (item && p.owned.includes(item.key)) return res.status(400).send("Already owned.");
      if (card?.key==="scroll" && (p.learned.includes("prism") || p.cards.scroll)) return res.status(400).send("Scroll already owned or learned.");
      cost=row.is_admin ? 0 : (item || card).cost;
      gemCost=row.is_admin ? 0 : (item?.gems || 0);
      if(row.gems<gemCost) return res.status(400).send("Not enough gems.");
      const shop=await getShopState(req.user.id);
      if (!row.is_admin && shop.balance<cost) return res.status(400).send("Not enough coins.");
      if (item) p.owned.push(item.key); else p.cards[card.key]++;
      message="Acquired "+(item||card).name+".";
    } else if (action==="equip") {
      if (active) return res.status(400).send("Finish the battle before changing equipment.");
      const item=gear.find(g=>g.key===value);
      if (!item || !p.owned.includes(value)) return res.status(400).send("Item not owned.");
      p.equipped[item.slot]=value;
    } else if (action==="loadout") {
      if(active) return res.status(400).send("Finish the battle before changing equipment.");
      const selected=value?.equipped;
      const allowed=["head","body","legs","feet","focus","charm","wings","pet","aura"];
      if(!selected || typeof selected!=="object" || Array.isArray(selected)) return res.status(400).send("Invalid loadout.");
      const next={};
      for(const [slot,key] of Object.entries(selected)){
        if(!allowed.includes(slot) || typeof key!=="string" ||
          !gear.some(g=>g.key===key && g.slot===slot) || !p.owned.includes(key))
          return res.status(400).send("Invalid or unowned equipment.");
        next[slot]=key;
      }
      p.equipped=next; message="Loadout saved.";
    } else if (action==="learn") {
      if (active || value!=="prism" || !p.cards.scroll || p.learned.includes("prism")) return res.status(400).send("Cannot learn this skill.");
      p.cards.scroll--; p.learned.push("prism"); message="Prism Wave learned.";
    } else if (action==="claim") {
      gemReward=Math.floor(row.level/5)-Math.floor(p.claimedLevel/5);
      const rewards=grantLevels(p,row.level);
      if (!rewards.length) return res.status(400).send("No level rewards available.");
      message="Level rewards: "+rewards.join(", ")+".";
    } else if (action==="start") {
      const stage=Number(value);
      if (!Number.isInteger(stage) || stage<0 || stage>=enemies.length ||
          (stage>0 && !p.cleared.includes(stage-1))) return res.status(400).send("Encounter locked.");
      beginBattle(p,stage);
      message="Encounter started.";
    } else if (action==="turn") {
      if (!active || !takeTurn(p,value)) return res.status(400).send("Action unavailable.");
      message=p.battle.status==="won" ? "Encounter cleared." : p.battle.status==="lost" ? "Encounter failed. Try again." : "Turn complete.";
    } else if (action==="leave") {
      p.battle=null; message="Encounter closed.";
    } else return res.status(400).send("Unknown action.");
    p.revision=revision+1;
    const { rowCount }=await db.query(`
      UPDATE users SET rpg_profile=$2::jsonb, coins_spent=coins_spent+$3, gems=gems-$6+$7
      WHERE id=$1 AND COALESCE((rpg_profile->>'revision')::int,0)=$4 AND coins_spent=$5 AND gems >= $6
    `,[req.user.id,JSON.stringify(p),cost,revision,row.coins_spent,gemCost,gemReward]);
    if (!rowCount) return res.status(409).send("Character changed elsewhere. Reload and try again.");
    res.send({ ...view({...row,gems:row.gems-gemCost+gemReward}), message });
  } catch (error) { next(error); }
});
export default router;
