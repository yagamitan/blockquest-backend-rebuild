import express from "express";
import Stripe from "stripe";
import db from "#db/client";
import requireUser from "#middleware/requireUser";

const router=express.Router();
router.get("/status",(req,res)=>res.send({enabled:Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET && process.env.STRIPE_GEM_PRICE_ID)}));
router.post("/checkout",requireUser,async(req,res,next)=>{
  if(!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET || !process.env.STRIPE_GEM_PRICE_ID)
    return res.status(503).send("Gem checkout is not configured.");
  try {
    const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
    const origin=process.env.PUBLIC_FRONTEND_URL || "https://blockquest-nexus.netlify.app";
    const session=await stripe.checkout.sessions.create({
      mode:"payment",line_items:[{price:process.env.STRIPE_GEM_PRICE_ID,quantity:1}],
      client_reference_id:String(req.user.id),metadata:{userId:String(req.user.id),pack:"gems100"},
      success_url:origin+"/shop?gems=success",cancel_url:origin+"/shop?gems=cancel"
    });
    res.send({url:session.url});
  } catch(error){next(error);}
});
export async function gemWebhook(req,res,next) {
  if(!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) return res.sendStatus(503);
  let event;
  try {
    const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
    event=stripe.webhooks.constructEvent(req.body,req.get("stripe-signature"),process.env.STRIPE_WEBHOOK_SECRET);
  } catch {return res.sendStatus(400);}
  if(!["checkout.session.completed","checkout.session.async_payment_succeeded"].includes(event.type)) return res.sendStatus(200);
  const session=event.data.object;
  const id=Number(session.metadata?.userId);
  if(session.payment_status!=="paid" || session.mode!=="payment" || session.metadata?.pack!=="gems100" || !Number.isSafeInteger(id) || id<1) return res.sendStatus(200);
  try {
    await db.query(`WITH receipt AS (
      INSERT INTO gem_payments(session_id,user_id,gems) VALUES($1,$2,100)
      ON CONFLICT(session_id) DO NOTHING RETURNING user_id,gems
    ) UPDATE users SET gems=users.gems+receipt.gems FROM receipt WHERE users.id=receipt.user_id`,[session.id,id]);
    return res.sendStatus(200);
  } catch(error){next(error);}
}
export default router;
