import express from "express";
import nodemailer from "nodemailer";
const router=express.Router();
const attempts=new Map();
function configured(){
 return Boolean(process.env.CONTACT_TO && process.env.CONTACT_SMTP_HOST &&
   process.env.CONTACT_SMTP_USER && process.env.CONTACT_SMTP_PASS && process.env.CONTACT_FROM);
}
router.get("/status",(req,res)=>res.send({configured:configured()}));
router.post("/",async(req,res)=>{
 if(!configured()) return res.status(503).send("Contact email delivery is not configured yet.");
 const {name,email,description,confirmed}=req.body||{};
 if(typeof name!=="string"||typeof email!=="string"||typeof description!=="string"||confirmed!==true)
   return res.status(400).send("Please review and confirm your message.");
 const n=name.trim(), e=email.trim(), d=description.trim();
 if(!n||n.length>80||/[\r\n]/.test(n)||e.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)||!d||d.length>3000)
   return res.status(400).send("Check your name, email and description.");
 const now=Date.now(), key=req.ip;
 for(const [k,v] of attempts) if(v.until<now) attempts.delete(k);
 if(attempts.size>=10000&&!attempts.has(key)) return res.status(429).send("Please try again later.");
 const entry=attempts.get(key)||{count:0,until:now+15*60*1000};
 if(entry.count>=5) return res.status(429).send("Too many messages. Try again later.");
 entry.count++; attempts.set(key,entry);
 const port=Number(process.env.CONTACT_SMTP_PORT||587);
 const transport=nodemailer.createTransport({host:process.env.CONTACT_SMTP_HOST,port,
   secure:port===465,auth:{user:process.env.CONTACT_SMTP_USER,pass:process.env.CONTACT_SMTP_PASS},
   connectionTimeout:10000,socketTimeout:15000});
 try{
   await transport.sendMail({from:process.env.CONTACT_FROM,to:process.env.CONTACT_TO,replyTo:e,
     subject:"BlockQuest contact message",text:"Name: "+n+"\nEmail: "+e+"\n\n"+d});
   res.status(201).send({sent:true});
 }catch{
   res.status(502).send("Email delivery failed. Please try again later.");
 }finally{transport.close();}
});
export default router;
