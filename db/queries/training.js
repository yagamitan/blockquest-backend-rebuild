import { randomInt, randomUUID } from "node:crypto";
import db from "#db/client";

const bank = [
 ["A token trades at $2 with 40M circulating and 100M maximum supply. What is its circulating market cap?",["$80M","$200M","$50M"],0,"Market cap uses circulating supply times price."],
 ["A token has $300M FDV and 50M maximum units. What implied price is used?",["$3","$6","$15"],1,"FDV divided by maximum supply gives the implied price in this example."],
 ["A 20% token unlock occurs while demand stays constant. What is certain?",["Price falls 20%","More tokens become available","Market cap doubles"],1,"Supply changes do not determine price on their own."],
 ["A $1,000 market buy crosses several ask levels. Why might the average price exceed the best ask?",["Slippage from limited depth","The wallet changes the chain","A limit guarantees the best ask"],0,"An order can consume multiple price levels."],
 ["A position uses $100 collateral and 5x exposure. A 4% adverse move on $500 exposure loses approximately how much before fees?",["$4","$20","$100"],1,"Five times $100 is $500; 4% of $500 is $20."],
 ["A candle opens at 100, closes at 105, and reaches 110. What does the upper wick represent?",["The high above the body","Guaranteed resistance","The trading fee"],0,"The wick marks the interval's high."],
 ["A wallet signs a broad token allowance. What risk remains after closing the website?",["The allowance may remain active","The network deletes the wallet","All approvals automatically expire"],0,"An allowance can persist until changed or consumed."],
 ["A transaction reverts after Ethereum execution starts. Which is plausible?",["Gas is still charged","The fee is always zero","The block is automatically erased"],0,"Execution can consume gas even if state changes revert."],
 ["Two networks show the same token symbol. What should a user verify before sending?",["Network and token contract","Only the ticker","Only the icon"],0,"Symbols can be duplicated across networks."],
 ["A validator on proof of stake equivocates. What may happen under applicable rules?",["A penalty or slashing","A guaranteed bonus","A price increase"],0,"Some consensus violations can result in slashing."],
 ["A token's price doubles while circulating supply halves. What happens to market cap?",["It stays the same","It doubles","It halves"],0,"The product of price and supply remains constant."],
 ["A limit buy is placed below the current ask. What is a possible outcome?",["It remains unfilled","It must fill immediately","It pays no fees"],0,"A matching sell order is needed."],
 ["A network reports high transaction volume. Does that alone prove decentralization?",["Yes","No, node control also matters","Only if the price rises"],1,"Throughput and decentralization measure different things."],
 ["An L2 bridge has a withdrawal delay. What should you check?",["Its proof and withdrawal rules","Only the token price","Whether a tweet promises instant exit"],0,"Different L2 designs have different exit assumptions."],
 ["A pool has shallow liquidity despite high historical volume. What is the concern for a large swap?",["Price impact can be large","Volume guarantees low slippage","Fees disappear"],0,"Historical volume does not guarantee current depth."],
 ["A token trades at $4 with 25M circulating units and 100M max units. What is its FDV under this assumption?",["$100M","$400M","$25M"],1,"Price multiplied by maximum supply gives $400M."],
 ["A perpetual position pays positive funding. What does this commonly mean?",["Longs pay shorts","Every holder earns yield","The exchange guarantees gains"],0,"Positive funding commonly transfers from longs to shorts; check venue rules."],
 ["A chart shows rising price with low volume. What can you conclude?",["A reversal is guaranteed","The move needs more context","Liquidity must be high"],1,"One indicator cannot guarantee future price action."],
 ["A seed phrase is exposed. What is the safest general response?",["Move assets to a newly secured wallet using trusted guidance","Change only the app display name","Wait for support to ask for it"],0,"A compromised recovery phrase can control the wallet."],
 ["A block explorer shows a transaction pending. What is known?",["It has not yet been confirmed in a block","It is irreversible","The recipient controls the sender's key"],0,"Pending transactions are not yet included."],
 ["A token has a burn of already noncirculating units. What happens immediately to circulating supply?",["It need not change","It must halve","It must double"],0,"Burning noncirculating units may leave circulating supply unchanged."],
 ["A 10% loss is followed by a 10% gain on the remaining balance. What is the net change?",["0%","-1%","+1%"],1,"100 becomes 90 then 99."],
 ["A network's base fee rises. What can a user infer?",["Block space demand relative to capacity may have increased","The token must appreciate","A wallet key changed"],0,"Fees reflect network fee mechanisms and demand."],
 ["A smart contract audit guarantees no future exploits. Is that true?",["Yes","No","Only for large contracts"],1,"Audits reduce risk but cannot guarantee safety."]
];
const basic = [
 ["What does a public wallet address help you do?",["Receive assets","Reveal a seed phrase","Recover a lost password"],0,"Addresses can receive assets on the correct network."],
 ["What does a block explorer show?",["Public transaction data","Private keys","Guaranteed future prices"],0,"Explorers display public network records."],
 ["What is a token's circulating supply?",["Units available in circulation","All possible units forever","The price per unit"],0,"Circulating supply estimates units available in the market."],
 ["What is a market order?",["An order to trade at available prices","A guaranteed price","A private key"],0,"Execution depends on available liquidity."],
 ["What is a smart contract?",["Program executed under network rules","A paper receipt","A guaranteed investment"],0,"Smart contracts are programs deployed on a network."],
 ["What does a candle's wick show?",["High or low extremes","A wallet password","A future price"],0,"Wicks show price extremes for the interval."],
 ["What is a recovery phrase?",["Sensitive wallet recovery information","A public username","A transaction fee"],0,"Keep recovery information private."],
 ["What is a gas fee used for?",["Network execution","Changing a logo","Guaranteeing returns"],0,"Fees pay for network execution or processing."],
 ["What is market cap in a simple token example?",["Price times circulating supply","Price plus supply","Maximum supply alone"],0,"Market cap uses price and circulating supply."],
 ["What does proof of work rely on?",["Computational work","A bank password","A social profile"],0,"Miners perform hashing work."]
];
function shuffle(values) {
  const result = [...values];
  for (let i=result.length-1;i>0;i--) {
    const j=randomInt(i+1);
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
const rules = { challenge: { limit: 3, count: 5, reward: 15 }, practice: { limit: 5, count: 3, reward: 2 } };
export function createQuestions(mode) {
  return shuffle(mode === "challenge" ? bank : basic).slice(0,rules[mode].count).map(([prompt, options, correct, explanation]) => {
    const order=shuffle([0,1,2]);
    return { prompt, options: order.map(i=>options[i]), answer: order.indexOf(correct), explanation };
  });
}
function publicState(row, mode) {
  return { day: row.day, attempts: row.attempts, limit: rules[mode].limit, reward: rules[mode].reward,
    rewarded: row.rewarded, active: row.active, session: row.active ? row.session_id : null,
    questions: row.active ? row.questions.map(({prompt,options})=>({prompt,options})) : [] };
}
export async function trainingState(userId, mode, start=false) {
  if (!rules[mode]) return null;
  await db.query(`INSERT INTO training_sessions (user_id, mode, day)
    VALUES ($1,$2,(NOW() AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING`,[userId,mode]);
  if (start) {
    await db.query(`UPDATE training_sessions SET active=TRUE, session_id=$3, questions=$4::jsonb
      WHERE user_id=$1 AND mode=$2 AND day=(NOW() AT TIME ZONE 'UTC')::date
      AND NOT active AND attempts < $5 AND NOT rewarded`,
      [userId,mode,randomUUID(),JSON.stringify(createQuestions(mode)),rules[mode].limit]);
  }
  const {rows:[row]}=await db.query(`SELECT to_char(day,'YYYY-MM-DD') AS day, attempts, active, session_id, questions, rewarded
    FROM training_sessions WHERE user_id=$1 AND mode=$2 AND day=(NOW() AT TIME ZONE 'UTC')::date`,[userId,mode]);
  return publicState(row,mode);
}
export async function submitTraining(userId,mode,session,answers) {
  if (!rules[mode] || typeof session !== "string" || !/^[0-9a-f-]{36}$/i.test(session))
    return {status:400,message:"Invalid session."};
  const {rows:[row]}=await db.query(`SELECT questions FROM training_sessions WHERE user_id=$1 AND mode=$2
    AND day=(NOW() AT TIME ZONE 'UTC')::date AND active AND session_id=$3::uuid`,[userId,mode,session]);
  if (!row) return {status:409,message:"This session has ended. Refresh the mission."};
  if (!Array.isArray(answers) || answers.length!==row.questions.length ||
    answers.some(a=>!Number.isInteger(a)||a<0||a>2)) return {status:400,message:"Answer every question."};
  const results=row.questions.map((q,i)=>({correct:q.answer===answers[i], explanation:q.explanation}));
  const passed=results.every(r=>r.correct);
  const {rows:[updated]}=await db.query(`UPDATE training_sessions SET active=FALSE, attempts=attempts+1, rewarded=$4,
    questions=NULL WHERE user_id=$1 AND mode=$2 AND day=(NOW() AT TIME ZONE 'UTC')::date
    AND active AND session_id=$3::uuid RETURNING attempts`,[userId,mode,session,passed]);
  if (!updated) return {status:409,message:"This session was already submitted."};
  return {status:200,results,passed,attempts:updated.attempts,reward:passed?rules[mode].reward:0};
}
