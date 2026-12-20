import db from "#db/client";

const courses = [
  {
    order: 5, path: "bitcoin", category: "Bitcoin Path", title: "Bitcoin & Proof of Work",
    summary: "Explore mining, blocks, difficulty and the trade-offs behind Bitcoin consensus.",
    sections: [
      ["The mining observatory", "Bitcoin miners assemble candidate blocks and try to find a block header whose hash is below a target. This is proof of work. Mr. B insists Sean's toaster needs considerably more computing power.", "Mining gives participants a way to propose blocks. Full nodes independently check the rules before accepting a block."],
      ["Hashes and targets", "A hash is a fixed-size output produced from input data. Small input changes usually produce very different hashes. Miners vary parts of the header and repeatedly hash it.", "The target sets the threshold for a valid proof of work. A lower target makes a valid result harder to find."],
      ["Difficulty adjustment", "Bitcoin adjusts mining difficulty periodically to keep average block production near its target interval. More computing power can temporarily make blocks arrive faster before an adjustment.", "Difficulty does not set the market price of bitcoin. It changes how hard it is to find an acceptable block hash."],
      ["Rewards and fees", "A valid block can pay its miner a subsidy and transaction fees. The subsidy decreases at scheduled halvings. Fees depend on demand for limited block space and transaction size.", "A miner must follow the issuance rules. Nodes reject a block that creates more bitcoin than permitted."],
      ["Confirmations", "A transaction included in a block has one confirmation. Additional blocks build on that history and make a reversal increasingly difficult, though finality is probabilistic.", "A merchant may wait for more confirmations for a high-value payment. A transaction ID alone does not prove confirmation."],
      ["Energy and decentralization", "Proof of work makes proposing blocks costly through computation and energy. Mining hardware, electricity prices and pool participation affect who can compete.", "Compare miners, pools and independent nodes when discussing decentralization. They play different roles in the network."],
    ],
    questions: [
      ["What is a miner trying to find?", "A header hash below the target", "A user's private key", "A higher market price", "The proof must meet the target."],
      ["A target becomes lower. What happens?", "Finding a valid hash becomes harder", "It becomes easier", "Every hash is valid", "Fewer hash outputs meet a lower target."],
      ["Who checks whether a block follows rules?", "Full nodes", "Only the exchange", "Only the wallet screen", "Full nodes independently validate blocks."],
      ["What can a valid block reward include?", "Subsidy and fees", "A bank loan", "Every coin in circulation", "The block reward combines permitted subsidy and fees."],
      ["What does a halving reduce?", "The block subsidy", "The hash length", "The number of wallet keys", "The subsidy follows a halving schedule."],
      ["A payment is in a block. What adds confirmations?", "More blocks built on it", "A louder notification", "A price increase", "Subsequent blocks add confirmations."],
      ["Does a transaction ID prove final confirmation?", "No", "Always", "Only during a price rise", "Check the transaction status and confirmations."],
      ["What does difficulty influence?", "The target for mining", "The exchange's fees", "The wallet's password", "Difficulty determines the proof-of-work target."],
      ["Can a miner create unlimited bitcoin?", "No, nodes enforce issuance rules", "Yes", "Only with more hardware", "Invalid issuance makes the block invalid."],
      ["What is a mining pool?", "Miners coordinating and sharing rewards", "A wallet backup", "A public key", "Pools combine work and distribute rewards."],
    ],
  },
  {
    order: 6, path: "ethereum", category: "Ethereum Path", title: "Ethereum & Smart Contracts",
    summary: "Learn how Ethereum executes contracts, charges gas and uses proof of stake.",
    sections: [
      ["The contract workshop", "Ethereum is a network that executes programs called smart contracts. Wendy shows Sean that the program's state is recorded under network rules. Mr. B reminds him that a contract cannot read his mind.", "ETH is Ethereum's native asset. Tokens can be represented by contracts deployed on the network."],
      ["Execution and state", "A transaction can call a contract function. The Ethereum Virtual Machine executes instructions and updates state if the transaction succeeds. Nodes verify the resulting state.", "A contract follows its deployed code. Bugs or unsafe permissions can have serious consequences."],
      ["Gas and fees", "Gas measures computational work. A transaction fee depends on the gas used and the price paid per unit. Demand for block space can change fees.", "A failed transaction can still consume gas. Review the wallet's fee estimate before signing."],
      ["Proof of stake", "Ethereum validators commit ETH and participate in proposing and attesting to blocks. Protocol penalties discourage certain failures or dishonest behavior.", "A validator's role differs from an ordinary user's wallet. Running a node does not automatically make it a validator."],
      ["Tokens and approvals", "An ERC-20 token contract tracks balances and can allow another address to spend a specified amount through an approval. An approval can expose funds if granted to an unsafe contract.", "Check the spender and amount. A request to sign can authorize more than a simple transfer."],
      ["Layer 2 networks", "Some Layer 2 systems execute transactions away from Ethereum's base layer and settle data or proofs on it. Their security assumptions and withdrawal mechanisms vary.", "Check which network a wallet is using. The same asset name can appear on several networks with different bridging risks."],
    ],
    questions: [
      ["What is Ethereum's native asset?", "ETH", "BTC", "Every ERC-20 token", "ETH is the native asset."],
      ["What runs smart contract instructions?", "The EVM", "A bank teller", "A password manager", "The Ethereum Virtual Machine executes instructions."],
      ["What does gas measure?", "Computational work", "Token supply", "Account age", "Gas measures execution work."],
      ["A transaction fails after execution begins. Can it cost gas?", "Yes", "Never", "Only if it succeeds", "Execution may consume gas even on failure."],
      ["Who proposes and attests under proof of stake?", "Validators", "Every wallet automatically", "Only exchanges", "Validators participate under staking rules."],
      ["What can a token approval permit?", "A spender to transfer tokens within an allowance", "A bank to reset a password", "Any user to mine ETH", "An approval grants a specified spending allowance."],
      ["What should you check before approving?", "Spender and amount", "Only the logo", "Your recovery phrase", "Review permissions and the contract."],
      ["Are all Layer 2 systems identical?", "No", "Yes", "Only their colors differ", "Their designs and assumptions differ."],
      ["What happens when a contract has a bug?", "Its code may behave unexpectedly", "The network reads your intent", "Gas is always refunded", "Code can contain vulnerabilities."],
      ["Where is a contract's state recorded?", "Under network state rules", "Only in a browser tab", "In a social profile", "Network execution determines contract state."],
    ],
  },
  {
    order: 7, path: "trading", category: "Trading & Analysis Path", title: "Reading Market Charts",
    summary: "Practice interpreting candles, volume, risk and market orders with fictional examples.",
    sections: [
      ["The market observatory", "Sean points at a rising chart and declares victory. Wendy asks which time frame he is looking at. Mr. B recommends a slightly less dramatic celebration.", "A chart summarizes past trading activity. It cannot guarantee the next price."],
      ["Candlestick anatomy", "A candle shows open, high, low and close for a chosen interval. The body spans open to close, and wicks show the extremes.", "A candle's color convention can vary. Check the values and chart settings before interpreting it."],
      ["Time frames and trends", "A five-minute chart can move differently from a daily chart. A trend describes a pattern over a selected period, often using higher highs and higher lows or the reverse.", "Switching time frames changes the information summarized. Avoid treating one candle as proof of a trend."],
      ["Volume and liquidity", "Volume measures trading activity over a period. Liquidity describes how easily orders can execute without moving price much. They are related but distinct.", "A large market order in a thin order book may execute at several prices."],
      ["Orders and slippage", "A market order seeks immediate execution at available prices. A limit order specifies a maximum buy price or minimum sell price and may not fill.", "Slippage is a difference between expected and actual execution price. Fees also affect the total cost."],
      ["Risk and leverage", "Leverage increases exposure relative to collateral. Both gains and losses can be amplified, and a position may be liquidated when collateral falls below required levels.", "Use the fictional practice lab to understand price movement. Review risk and fees before making any decision; educational examples are not investment advice."],
    ],
    questions: [
      ["What does a candle show?", "Open, high, low and close", "Only market cap", "A future price", "Candles summarize a chosen interval."],
      ["What do the wicks show?", "Price extremes", "Wallet keys", "Only the opening price", "Wicks reach the high and low."],
      ["A daily and five-minute chart disagree. Why?", "They summarize different intervals", "One must be fake", "Both predict the future", "Time frames aggregate different periods."],
      ["What does volume measure?", "Trading activity over a period", "Maximum token supply", "Wallet balance", "Volume records the amount traded."],
      ["What is liquidity?", "Ease of trading without large price impact", "A guaranteed profit", "A password", "Liquid markets generally absorb orders more easily."],
      ["Which order specifies a price limit?", "Limit order", "Market order", "A recovery phrase", "A limit order sets a price boundary."],
      ["Can a limit order remain unfilled?", "Yes", "Never", "Only on a chart", "A matching counterparty may not be available."],
      ["What is slippage?", "Difference between expected and executed price", "A token burn", "A network key", "Execution may differ from the expected price."],
      ["What does leverage do?", "Increase exposure relative to collateral", "Remove losses", "Guarantee a return", "Leverage amplifies exposure and risk."],
      ["Does a rising chart guarantee the next price?", "No", "Yes", "Only on a daily chart", "Historical prices cannot guarantee future results."],
    ],
  },
];

export async function seedBranchLessons(preserveExisting = false) {
  for (const course of courses) {
    if (preserveExisting) {
      const existing = await db.query("SELECT id FROM lessons WHERE lesson_order=$1", [course.order]);
      if (existing.rows.length) continue;
    }
    const content = course.sections.map(([title, first, second]) => "## " + title + "\n" + first + "\n\n" + second).join("\n\n");
    const { rows: [lesson] } = await db.query(`
      INSERT INTO lessons (category,title,summary,content,lesson_order,path_key) VALUES ($1,$2,$3,$4,$5,$6)
      ON CONFLICT (lesson_order) DO UPDATE SET category=EXCLUDED.category, title=EXCLUDED.title,
        summary=EXCLUDED.summary, content=EXCLUDED.content, path_key=EXCLUDED.path_key RETURNING id
    `, [course.category, course.title, course.summary, content, course.order, course.path]);
    for (const [index, [prompt, correct, wrong1, wrong2, explanation]] of course.questions.entries()) {
      const options = [wrong1, wrong2];
      const position = index % 3;
      options.splice(position, 0, correct);
      await db.query(`
        INSERT INTO quiz_questions (lesson_id,prompt,option_a,option_b,option_c,correct_option,explanation,question_order)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (lesson_id,question_order) DO UPDATE SET
          prompt=EXCLUDED.prompt, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b,
          option_c=EXCLUDED.option_c, correct_option=EXCLUDED.correct_option, explanation=EXCLUDED.explanation
      `, [lesson.id, prompt, ...options, "ABC"[position], explanation, index + 1]);
    }
  }
}
