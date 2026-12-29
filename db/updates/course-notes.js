import db from "#db/client";

const notes = {
  5: [
    ["Reading a hash target", "A miner repeatedly hashes a block header while varying data. A valid hash must be below the current target. A smaller target makes valid results rarer; the hash does not reveal a shortcut to the next valid result."],
    ["Mining pool shares", "A pool can accept easier proofs called shares to estimate contributed work. Most shares are not valid network blocks. Payout methods and pool fees affect what individual miners receive."],
    ["Compare security signals", "Hash rate estimates computing work per second. It fluctuates and is estimated from observed blocks. A short burst of fast blocks alone does not establish a lasting increase in security."]
  ],
  6: [
    ["State and contract storage", "Ethereum execution changes account balances and contract storage according to code. A token balance is commonly an entry in a contract's storage. Two wallets can display the same state because they read the same network."],
    ["Estimating transaction costs", "A wallet estimates gas units and a fee per unit. If an operation uses 50,000 gas at an effective 20 gwei per gas, the execution fee is 0.001 ETH. The estimate can change with network conditions."],
    ["When a call fails", "A contract can revert when a condition fails, such as an expired swap deadline. Changes from the reverted execution are rolled back, but gas used can still cost ETH. Check the transaction status before retrying."]
  ],
  7: [
    ["A candle with numbers", "Suppose a candle opens at 100, reaches 110, falls to 95 and closes at 105. Its body spans 100 to 105, and its wicks reach 95 and 110. The candle cannot tell you the exact order of all trades inside the interval."],
    ["Support and resistance", "These terms describe areas where buying or selling has previously slowed a move. They are approximate zones and can break. Compare multiple intervals and consider what evidence would invalidate your reading."],
    ["Risk before position size", "In a fictional example, a 1,000-unit account with a planned 1% risk has a 10-unit risk budget. A stop 5 units away suggests 2 units before fees and slippage. Stops may execute at worse prices, especially in fast markets."]
  ],
  8: [
    ["Native assets and network identity", "A network's native asset may pay its transaction fees. A token with the same ticker on another network may be a different representation. Verify the network and the token contract using official documentation."],
    ["Throughput has context", "Reported transactions per second can count different kinds of activity. Compare workload, confirmation time, hardware requirements and reliability before drawing conclusions from a headline number."],
    ["A safe comparison exercise", "Imagine two apps offering the same transfer. One uses a base chain and the other a rollup. Compare total fees, withdrawal time and trust assumptions. The cheaper initial fee may not describe the whole route."]
  ],
  9: [
    ["Confirmations in practice", "A transaction included in a block has one confirmation under common Bitcoin counting conventions. Each later block adds depth. The number a recipient waits for depends on risk and policy."],
    ["Fee rate versus amount", "Bitcoin wallets often quote fee rates in satoshis per virtual byte. At 10 sat/vB, a 200-vB transaction costs about 2,000 satoshis. More inputs can increase the transaction size and fee."],
    ["Check an explorer carefully", "A transaction ID can help locate a payment in a block explorer. Verify the destination, amount and confirmation status. An explorer is a view of network data; a missing result can also reflect indexing delays."]
  ],
  10: [
    ["Read an approval request", "An ERC-20 approval identifies a spender and an amount. The spender can use the allowance within the token's rules. Check the chain, token contract, spender and amount before approving."],
    ["Upgrades and administrators", "Some contracts use a proxy whose implementation can change. Review who controls upgrades, whether a delay applies and what powers administrators hold. Verified source code alone cannot remove these risks."],
    ["Practice with a failed swap", "A swap can fail if the minimum received amount is no longer achievable. Review the reason and current liquidity before retrying. Increasing the allowed slippage can increase exposure to poor execution."]
  ],
  12: [
    ["Calculate a supply ratio", "A fictional token has 25 million circulating units and a maximum supply of 100 million. The circulating share is 25%. The remaining units may be released over time, subject to the project's actual schedule."],
    ["Unlocks versus new issuance", "An unlock can release existing restricted tokens into circulation without increasing total supply. New issuance can increase total supply. Both may affect the amount available to trade."],
    ["Compare data sources", "Two dashboards may classify treasury holdings differently. Check the date, methodology and allocation breakdown. A valuation calculated from an old supply figure can mislead even when the price is current."]
  ],
  13: [
    ["Position sizing example", "A fictional trader budgets 20 units of risk and expects a loss of 4 units per asset if the exit occurs at the planned price. The estimate is 5 assets before fees. Gaps and slippage can make actual losses larger."],
    ["Funding is variable", "Perpetual futures may exchange funding payments between long and short positions. The rate can change and the payment depends on position size and contract rules. Funding can affect returns even when the price barely moves."],
    ["Test assumptions", "A backtest should account for fees, slippage and data available at the time of each decision. Test on separate data and compare against a simple baseline. Historical results cannot guarantee future performance."]
  ],
  14: [
    ["Map the transfer route", "A bridge may lock an asset on one chain and issue a representation on another. Other systems use different mechanisms. Identify the source asset, destination representation and how redemption works."],
    ["Account for all costs", "A route can involve a source transaction, a bridge charge and a destination transaction. Check whether you need the destination network's native asset for later fees. A low bridge quote may omit some costs."],
    ["Investigate a delay", "If a transfer is pending, record the transaction identifiers and check the official bridge status and expected finality. Avoid signing a second transfer just because a third-party message promises to recover it."]
  ],
  15: [
    ["Recovery rehearsal", "A recovery phrase can control the keys derived from it. Plan a secure offline backup and learn the wallet vendor's recovery procedure before funds are at risk. Never enter the phrase into a site reached through an unsolicited message."],
    ["Separate signatures from transfers", "A signature can authorize a message or permission without immediately moving funds. Read the requested action and verify the website independently. If the request is unclear, stop and investigate."],
    ["A practice checklist", "Before a fictional transfer, confirm the asset, network, destination and fee. For a new destination, a small test may reduce some risks. A test cannot prove that a destination or service is trustworthy."]
  ],
  16: [
    ["Compare consensus assumptions", "Proof of work relies on computational work and network rules. Proof of stake uses staked assets and validator rules. Both require independent verification, and their security assumptions and failure modes differ."],
    ["Why finality varies", "A wallet may show a transaction as submitted, included or finalized. These states have different meanings. A service can wait for more evidence before crediting a deposit."],
    ["Read a fee estimate", "A fee estimate depends on network activity and the operation being requested. Compare the total estimated fee and expected confirmation time. A cheaper setting may leave a transaction pending longer."]
  ],
  17: [
    ["Work through the formula", "For a token priced at 4 units with 8 million circulating units, market cap is 32 million units. If the assumed fully diluted supply is 40 million, FDV is 160 million. Neither number tells you how much cash was invested."],
    ["Read an unlock calendar", "Suppose 2 million tokens become transferable next month. Compare that amount with current circulating supply and recent trading liquidity. Holders may keep or sell the tokens, so an unlock alone cannot predict price."],
    ["Liquidity and execution", "A displayed price usually reflects a small recent trade or quote. A larger order may consume several levels of an order book. Review depth and expected slippage when comparing fictional trades."]
  ],
  18: [
    ["A simple pool example", "In a basic constant-product pool, two reserves follow a pricing rule such as x times y equals k. Adding one asset and removing the other changes the quoted price. Real pools can use different designs and fees."],
    ["Minimum received", "A swap can include a minimum output. If the execution price moves beyond that limit, the transaction may revert. A wider limit can allow worse execution, so compare the quote with the minimum."],
    ["Custody and liquidity", "A centralized exchange typically holds assets on behalf of customers. A DEX often uses wallet-authorized contract calls. Each route has different custody, contract and liquidity risks."]
  ],
  19: [
    ["Collateral ratio example", "Imagine collateral worth 150 units backing a 100-unit loan. The collateral ratio is 150%. If the collateral falls to 120 units, the ratio becomes 120%. Actual liquidation thresholds and calculations depend on the protocol."],
    ["Understand variable yield", "Lending rates can change with borrowing demand and available liquidity. Incentive tokens may add a separate, volatile component. Check whether a quoted rate includes incentives and whether it is annualized."],
    ["Oracle and governance risks", "A lending protocol may use an oracle to value collateral. Delayed or manipulated prices can affect liquidations. Review the oracle design, governance controls and emergency procedures before evaluating a protocol."]
  ]
};

const checks = {
  5: ["What happens when the hash target becomes smaller?", "Valid hashes become rarer", "Every hash becomes valid", "Fees become zero"],
  6: ["What is 50,000 gas at 20 gwei per gas?", "0.001 ETH", "0.1 ETH", "1 ETH"],
  7: ["What does a candle with open 100 and close 105 show?", "The body spans 100 to 105", "The exact order of all trades", "A guaranteed next price"],
  8: ["What should a network comparison include?", "Fees, reliability and trust assumptions", "Only peak throughput", "Only the token logo"],
  9: ["What is the fee for 200 vB at 10 sat/vB?", "2,000 satoshis", "20 satoshis", "200,000 satoshis"],
  10: ["Which approval detail matters?", "The spender and allowance", "The website color", "The asset's popularity"],
  12: ["What is the circulating share of 25 million out of 100 million?", "25%", "40%", "75%"],
  13: ["A risk budget is 20 and planned loss per unit is 4. What is the estimated size before costs?", "5 units", "16 units", "80 units"],
  14: ["What can a cross-chain route require besides a bridge fee?", "Source and destination transaction fees", "A shared private key", "A guaranteed exchange rate"],
  15: ["A site requests a signature without moving funds. What should you do?", "Review the requested permission and site", "Assume it is harmless", "Share your recovery phrase"],
  16: ["Which status generally indicates a transaction has reached the network's settlement condition?", "Finalized", "Submitted", "Drafted"],
  17: ["What is market cap at price 4 and 8 million circulating units?", "32 million", "12 million", "40 million"],
  18: ["What can happen when a swap falls below its minimum output?", "The transaction may revert", "The price is guaranteed", "The pool must pay more"],
  19: ["What is the collateral ratio for 150 units backing a 100-unit loan?", "150%", "100%", "50%"]
};

export async function enrichCourseNotes() {
  for (const [order, sections] of Object.entries(notes)) {
    const {rows:[lesson]} = await db.query("SELECT id, content FROM lessons WHERE lesson_order=$1 AND NOT archived", [order]);
    if (!lesson) continue;
    let content = lesson.content;
    for (const [heading, text] of sections) {
      if (!content.split("\n").includes("## " + heading)) content += "\n\n## " + heading + "\n" + text;
    }
    if (content !== lesson.content) await db.query("UPDATE lessons SET content=$1 WHERE id=$2", [content, lesson.id]);
    const [prompt, correct, wrongA, wrongB] = checks[order];
    const position = Number(order) % 3;
    const options = [wrongA, wrongB];
    options.splice(position, 0, correct);
    const explanationSection = {5:0,6:1,7:0,8:2,9:1,10:0,12:0,13:0,14:1,15:1,16:1,17:0,18:1,19:0};
    await db.query(`INSERT INTO quiz_questions
      (lesson_id,prompt,option_a,option_b,option_c,correct_option,explanation,question_order)
      VALUES ($1,$2,$3,$4,$5,$6,$7,101)
      ON CONFLICT (lesson_id,question_order) DO UPDATE SET
      prompt=EXCLUDED.prompt,option_a=EXCLUDED.option_a,option_b=EXCLUDED.option_b,
      option_c=EXCLUDED.option_c,correct_option=EXCLUDED.correct_option,explanation=EXCLUDED.explanation`,
      [lesson.id, prompt, ...options, "ABC"[position], sections[explanationSection[order]][1]]);
  }
}
