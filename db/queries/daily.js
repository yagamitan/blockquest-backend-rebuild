import db from "#db/client";

const bank = [
  ["A wallet support account asks for your recovery phrase. What should you do?", "Share it privately", "Refuse and verify the official channel", "Send a screenshot", 1, "Recovery phrases can control wallet keys."],
  ["A token costs $3 with 4 million circulating units. What is its market cap?", "$12 million", "$7 million", "$1 million", 0, "Multiply price by circulating supply."],
  ["What does a blockchain node check?", "The market price", "Whether activity follows network rules", "A user's identity in every network", 1, "Nodes verify activity against the rules they run."],
  ["A transfer is pending. What is a useful next step?", "Check its hash on the correct explorer", "Share your private key", "Assume it is finalized", 0, "An explorer can show the transaction's current status."],
  ["Which key can authorize a transaction?", "A public address", "A private key", "A wallet username", 1, "A private key produces a digital signature."],
  ["What is slippage?", "A wallet backup", "A token's maximum supply", "A difference between expected and execution price", 2, "Thin liquidity can increase slippage."],
  ["What does cold storage aim to do?", "Keep signing keys offline", "Guarantee a profit", "Eliminate every risk", 0, "Cold storage reduces online exposure of signing keys."],
  ["A token unlock increases available supply. What is certain?", "Price must rise", "More tokens can become available", "Every holder sells", 1, "An unlock can increase availability; price depends on demand too."],
  ["What is Ethereum gas a measure of?", "Wallet age", "Computational work", "Token supply", 1, "Gas measures the work required for execution."],
  ["What should you check before sending an asset?", "The network and destination", "Only the logo", "Only the price", 0, "The destination must support the asset and network."],
  ["Does market cap equal cash invested?", "Always", "Only for large tokens", "No", 2, "Market cap is calculated from price and circulating supply."],
  ["A smart contract requests token approval. What should you review?", "The permission and contract", "Only the color of the button", "Your recovery phrase", 0, "An approval can allow a contract to spend tokens."],
  ["What is a custodial wallet arrangement?", "The provider controls the keys", "Every user shares one private key", "The user always holds the keys alone", 0, "A custodian manages keys on the user's behalf."],
];

export const DAILY_COINS = 15;

export function questionsForDay(day) {
  const index = Math.floor(Date.parse(day + "T00:00:00Z") / 86400000);
  return [0, 1, 2].map((offset) => bank[(index * 3 + offset) % bank.length]);
}

export async function getDailyChallenge(userId) {
  const { rows: [state] } = await db.query(`
    SELECT to_char(NOW() AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
      EXISTS (SELECT 1 FROM daily_challenge_claims WHERE user_id = $1
        AND challenge_day = (NOW() AT TIME ZONE 'UTC')::date) AS claimed
  `, [userId]);
  return {
    ...state,
    reward: DAILY_COINS,
    questions: questionsForDay(state.day).map(([prompt, a, b, c]) => ({ prompt, options: [a, b, c] })),
  };
}

export async function claimDailyChallenge(userId, day, answers) {
  const state = await getDailyChallenge(userId);
  if (day !== state.day) return { status: 409, message: "A new daily challenge is available. Refresh it." };
  if (state.claimed) return { status: 409, message: "Today's reward was already claimed." };
  if (!Array.isArray(answers) || answers.length !== 3 || answers.some((a) => !Number.isInteger(a) || a < 0 || a > 2)) {
    return { status: 400, message: "Answer all three questions." };
  }
  const questions = questionsForDay(day);
  const results = questions.map((q, i) => ({ correct: answers[i] === q[4], explanation: q[5] }));
  if (results.some((r) => !r.correct)) return { status: 200, results, claimed: false };
  const { rows } = await db.query(`
    INSERT INTO daily_challenge_claims (user_id, challenge_day, coins)
    SELECT $1, $2::date, $3 WHERE $2::date = (NOW() AT TIME ZONE 'UTC')::date
    ON CONFLICT (user_id, challenge_day) DO NOTHING RETURNING coins
  `, [userId, day, DAILY_COINS]);
  if (!rows.length) return { status: 409, message: "Reward already claimed or the day changed. Refresh the challenge." };
  return { status: 200, results, claimed: true, coins: rows[0].coins };
}
