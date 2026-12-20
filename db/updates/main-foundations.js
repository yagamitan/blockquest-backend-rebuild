import db from "#db/client";

const courses = [
  {
    order: 15,
    title: "Wallet Safety & Self-Custody",
    summary: "Learn how keys authorize transfers and how to protect a wallet from common scams.",
    sections: [
      ["Your wallet holds keys", "A wallet manages the keys used to authorize transactions. Assets are recorded on a blockchain, and a wallet reads that record. A public address can be shared to receive funds. A private key must remain secret because it can authorize spending.", "Sean asks why his wallet looks empty after switching networks. Mr. B reminds him to check the network and address before assuming the funds disappeared.", "What does a wallet manage?", "Keys used to authorize transactions", "Coins stored as files", "A guaranteed price"],
      ["Backups and recovery", "Many wallets provide a recovery phrase that can restore keys. Anyone with that phrase may control the wallet. Store a secure offline backup and never enter it into a site reached through an unsolicited message. Recovery procedures differ by wallet.", "Nori catches Sean preparing to photograph his backup. Mr. B offers to put the camera in time-out.", "Where should a recovery phrase be stored?", "In a secure offline backup", "In a public document", "In a support chat"],
      ["Hot and cold wallets", "A hot wallet operates on an internet-connected device. Cold storage keeps signing keys offline or on a dedicated device. Hardware wallets can reduce exposure, but users still need to verify transaction details on the device.", "Sean compares a small daily-use wallet with a hardware wallet. Both need careful handling and a recovery plan.", "What should a hardware wallet user verify?", "The destination and action on the device", "Only the device color", "Whether a stranger approves"],
      ["Before you send", "Check the asset, destination address and network supported by the receiving service. Some exchanges require an additional memo or tag. A small test transfer can help when appropriate, but it also costs a fee and does not remove all risk.", "Wendy notices that a familiar ticker is available on several networks. Sean checks the receiving instructions before sending.", "What should Sean check before sending?", "Asset, address, network and any required memo", "Only the ticker", "Only the current price"],
      ["Recognizing phishing", "Scammers impersonate support teams, use urgent deadlines and offer fake rewards. A legitimate support agent should never need a recovery phrase. Open the official site independently and verify the request through trusted channels.", "A message promises Sean a free lantern if he shares his phrase. Mr. B points out that the lantern has a suspiciously expensive price.", "What is the safest response to a request for a recovery phrase?", "Do not share it and verify independently", "Send half the phrase", "Reply with a screenshot"],
      ["Permissions and recovery", "Token approvals can allow a contract to spend tokens within an allowance. Review permissions and revoke unwanted approvals using trusted tools. If keys are exposed, changing an app password cannot make those keys secret again; follow trusted wallet-specific recovery guidance.", "The team reviews an unlimited allowance for a small swap. Sean learns that closing a browser tab does not revoke permission.", "What happens when a wallet key is exposed?", "The key may remain compromised", "A new app password revokes it", "Closing the browser fixes it"]
    ]
  },
  {
    order: 16,
    title: "Consensus, Fees & Finality",
    summary: "Follow a transaction through network agreement, fees and settlement.",
    sections: [
      ["From request to network", "A transaction is a signed request to change network state. Nodes check rules such as signatures and available funds. A submitted transaction may remain pending until it is included in an accepted block. Different networks handle queues differently.", "Sean watches a transfer enter the queue. Mr. B warns him that clicking send is only the beginning of the quest.", "Does submission guarantee inclusion?", "No", "Yes immediately", "Only when the price rises"],
      ["Linked blocks and hashes", "A hash is a fingerprint calculated from data. Blocks reference earlier blocks using hashes. Changing historical data changes its fingerprint and breaks the expected links. Network consensus determines which valid history is accepted.", "Nori changes a practice block and the next link no longer matches. Sean calls it a very expensive typo.", "What happens when block data changes?", "Its hash changes", "All fees disappear", "The private key becomes public"],
      ["Proof of work", "In proof of work, miners compete to produce blocks by performing computational work. Nodes independently validate blocks and follow consensus rules. Bitcoin uses this approach. Energy use, hardware and economic incentives are important trade-offs.", "Mr. B explains that miners cannot make an invalid payment valid just by being loud about it.", "Who checks whether a block follows the rules?", "Validating nodes", "Only the sender", "The price chart"],
      ["Proof of stake", "Proof-of-stake systems use staked assets and protocol rules to select or coordinate validators. Some violations can lead to penalties. Designs differ across networks, so staking requirements and finality should be checked for each protocol.", "Sean asks whether every staking network works like Ethereum. Nori opens a comparison chart instead of guessing.", "What is associated with proof of stake?", "Validators and committed assets", "Only mining hardware", "Guaranteed investment returns"],
      ["Fees and congestion", "Fees compensate network processing under the protocol's rules. On Ethereum, gas measures computational work and the fee depends on gas used and the effective gas price. Demand and transaction complexity can affect cost. A failed execution can still consume gas.", "Sean tries a complex swap during a busy period. Mr. B checks the estimate before approving anything.", "Can a reverted Ethereum execution consume gas?", "Yes", "Never", "Only if ETH rises"],
      ["Confirmations and finality", "Inclusion is evidence that a transaction entered a block. Some networks can reorganize recent blocks, while others define explicit finality rules. Applications choose waiting policies according to network design and risk. Check the transaction status on a trusted explorer.", "The team waits for the required settlement state. Mr. B calls patience a surprisingly useful blockchain skill.", "What does finality describe?", "A network-defined level of settlement", "A token's market price", "An unlimited fee refund"]
    ]
  },
  {
    order: 17,
    title: "Tokens, Supply & Market Cap",
    summary: "Read supply figures, valuation and liquidity without confusing them with price.",
    sections: [
      ["Price and market cap", "Market capitalization is price multiplied by circulating supply. A token priced at $2 with 10 million circulating units has a $20 million market cap. Market cap is a valuation estimate, and it does not tell you how much cash entered the market.", "Sean sees a cheap-looking token. Mr. B asks him to multiply before declaring it a bargain.", "What is the market cap at $2 and 10 million circulating units?", "$20 million", "$12 million", "$2 million"],
      ["Three supply measures", "Circulating supply estimates units available to the market. Total supply generally counts existing units after burns, including some locked holdings. Maximum supply is a protocol-defined cap when one exists. Providers may use different methods, so read their definitions.", "Nori finds a reserve allocation that exists but cannot yet trade. Sean learns why the three numbers differ.", "Which supply can include locked existing units?", "Total supply", "Only circulating supply", "A price chart"],
      ["Fully diluted valuation", "FDV estimates valuation using a broader supply assumption, often maximum or total supply. With a $2 price and 100 million assumed units, FDV is $200 million. Comparing FDV with circulating market cap can highlight future dilution, but it does not predict price.", "Mr. B asks why the two valuations differ by a factor of ten. Sean checks the supply assumptions.", "What is FDV at $2 and 100 million units?", "$200 million", "$20 million", "$102 million"],
      ["Unlocks and emissions", "An unlock releases previously restricted tokens. Emissions create or distribute units according to protocol rules. More available supply can affect selling pressure, but price also depends on demand and market conditions. Check schedules and allocations before drawing conclusions.", "Wendy checks a vesting calendar. Sean learns that an unlock does not mean every holder sells that day.", "Does an unlock guarantee a price decline?", "No", "Yes", "Only for new wallets"],
      ["Liquidity and slippage", "Liquidity describes how easily an asset can be traded without moving its price substantially. A large order in a thin market can fill at several prices. Slippage is the difference between expected and actual execution. Market cap alone cannot measure available liquidity.", "Sean attempts to trade a giant imaginary coin stack. Mr. B points to the shallow order book.", "What can increase slippage?", "A large order in a thin market", "A colorful logo", "A fixed supply alone"],
      ["Reading the whole picture", "Compare price, circulating supply, total supply, unlock schedules and liquidity together. Verify data sources and timestamps because estimates can differ. These measures help describe a market and cannot guarantee future returns.", "The team compares two tokens with equal prices but different supply and liquidity. Mr. B refuses to crown a winner from one number.", "What makes a comparison more useful?", "Checking supply, liquidity and data sources together", "Using price alone", "Assuming past returns repeat"]
    ]
  }
];

export async function seedMainFoundations() {
  for (const course of courses) {
    const content = course.sections.map(([title, text, scene]) => "## " + title + "\n" + text + "\n\n" + scene).join("\n\n");
    const { rows: [lesson] } = await db.query(`
      INSERT INTO lessons (category, title, summary, content, lesson_order, path_key)
      VALUES ('Main Quest', $1, $2, $3, $4, 'main')
      ON CONFLICT (lesson_order) DO UPDATE SET title=EXCLUDED.title, summary=EXCLUDED.summary,
        content=EXCLUDED.content, path_key=EXCLUDED.path_key
      RETURNING id
    `, [course.title, course.summary, content, course.order]);
    let order = 0;
    for (const [index, section] of course.sections.entries()) {
      const [, text, scene, question, correct, wrong1, wrong2] = section;
      const other = course.sections[(index + 1) % course.sections.length][1];
      const checks = [[question, correct, wrong1, wrong2], ["Which explanation fits this situation? " + scene, text, other, "A higher price guarantees a safe transaction."]];
      for (const [prompt, answer, firstWrong, secondWrong] of checks) {
        const options = [firstWrong, secondWrong];
        const position = order % 3;
        options.splice(position, 0, answer);
        await db.query(`
          INSERT INTO quiz_questions (lesson_id,prompt,option_a,option_b,option_c,correct_option,explanation,question_order)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (lesson_id, question_order) DO UPDATE SET
          prompt=EXCLUDED.prompt, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b,
          option_c=EXCLUDED.option_c, correct_option=EXCLUDED.correct_option, explanation=EXCLUDED.explanation
        `, [lesson.id, prompt, ...options, "ABC"[position], text, ++order]);
      }
    }
  }
}
