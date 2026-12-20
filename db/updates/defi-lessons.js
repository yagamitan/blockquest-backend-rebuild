import db from "#db/client";

const courses = [
  {
    order: 18, title: "DeFi & DEX Essentials",
    summary: "Explore decentralized exchanges, liquidity pools, swaps and the cost of execution.",
    sections: [
      ["The open finance district", "Decentralized finance uses blockchain applications to provide services such as trading and lending. A decentralized exchange (DEX) lets users interact with smart contracts to exchange assets. Some interfaces route orders through several pools. A familiar interface does not guarantee that a protocol is safe.", "Sean asks if the exchange is a giant cashier. Mr. B points to the contracts doing the work.", "What does a DEX commonly use to execute a swap?", "Smart contracts", "A guaranteed price", "A bank account password"],
      ["Liquidity pools", "A liquidity pool holds assets supplied by liquidity providers. In an automated market maker (AMM), traders swap against pool reserves according to a pricing rule. Providers may earn trading fees while taking market and contract risk. Pool designs differ in how they concentrate and use liquidity.", "Nori notices that the pool is a reservoir of assets, not a magical bottomless fountain.", "Who supplies assets to a liquidity pool?", "Liquidity providers", "Only validators", "Only wallet software"],
      ["How an AMM prices a swap", "A simple constant-product pool uses x × y = k as a model for its reserves before fees. If a trader adds one asset and removes the other, the reserve ratio changes. Larger trades relative to the pool move the quoted price more. Other AMMs use different pricing curves.", "Mr. B demonstrates with imaginary coins. Sean discovers that taking the whole pile is impossible at the starting price.", "What generally increases price impact in a simple pool?", "A large swap relative to reserves", "A shorter token name", "A brighter interface"],
      ["Fees and slippage", "A swap may include a pool fee and a network transaction fee. Price impact comes from the trade moving along the pool's pricing curve. Slippage describes the difference between expected and actual execution, which can also change while a transaction waits. A minimum output can cause a transaction to revert if the quote worsens.", "Sean wants a perfect quote forever. Nori explains why the market does not pause for lunch.", "What can a minimum output protect against?", "Receiving less than the accepted minimum", "All network fees", "Every possible loss"],
      ["DEX and CEX routes", "A centralized exchange typically matches orders through an operator and may custody customer assets. A DEX can use pools or other on-chain mechanisms, with different custody and execution trade-offs. Compare total costs, supported networks, liquidity and operational risks. Verify the official application and token contract before interacting.", "Wendy asks Sean to compare the full route, including network fees. Mr. B quietly removes the fake exchange link.", "What should be checked before using a DEX?", "Official app, network and token contract", "Only the logo", "Only the advertised fee"],
      ["Liquidity provider trade-offs", "A liquidity provider can end up holding a different mix of assets as prices move. Impermanent loss compares the pool position with simply holding the original assets, before fees and other costs. Fees may offset some losses but do not guarantee a profit. Review the pool rules and risks before considering any real transaction.", "Sean asks whether fees make the pool a free money fountain. Mr. B closes the fountain exhibit.", "What is impermanent loss compared with?", "Holding the original assets", "A guaranteed deposit rate", "The number of validators"]
    ]
  },
  {
    order: 19, title: "DeFi Lending & Protocol Risk",
    summary: "Investigate collateral, lending rates, liquidation and the risks behind DeFi yields.",
    sections: [
      ["Lending markets", "Some DeFi protocols let users supply assets to a lending pool and allow borrowers to borrow against collateral. Rates may change with utilization, the share of available assets being borrowed. Supplying assets is not equivalent to a guaranteed bank deposit.", "Sean asks where the interest comes from. Mr. B asks him to find the borrowers first.", "What can drive lending interest in a pool?", "Borrower demand and utilization", "A guaranteed fixed profit", "The wallet's color"],
      ["Collateral and borrowing", "Collateral supports a loan. A protocol can set borrowing limits and collateral factors for each asset. If collateral value falls or debt grows, the position can become unsafe under the protocol's rules. A larger buffer can reduce liquidation risk but cannot eliminate it.", "Nori measures the gap between collateral and debt. Sean stops calling the entire collateral amount spendable.", "What can make a loan less safe?", "A fall in collateral value", "A lower debt balance alone", "A clearer interface"],
      ["Liquidation mechanics", "When a position crosses a protocol's liquidation threshold, third parties may repay part of its debt in exchange for collateral under the protocol's rules. Thresholds and penalties vary. A position can be liquidated quickly in volatile markets.", "Mr. B calls the liquidation threshold a door with a very impatient guard. Sean checks the numbers.", "When may liquidation become possible?", "When a position breaches its threshold", "Only when the user logs out", "Whenever a reward is claimed"],
      ["Where yield comes from", "Yield can come from borrower interest, trading fees or token incentives. Incentive tokens can change in value, and rates may vary over time. An annualized rate is an estimate based on assumptions; it is not a promise of future returns.", "Wendy separates organic fees from promotional rewards. Sean writes 'not guaranteed' across the shiny banner.", "What does an advertised annualized rate guarantee?", "No future return", "A fixed profit", "The price of the reward token"],
      ["Oracles and contract risk", "An oracle supplies external data such as asset prices to a protocol. Stale or manipulated data can affect collateral checks. Smart contracts may have bugs or privileged upgrade controls. Audits can help identify issues without eliminating all risk.", "Nori notices a price feed has stopped updating. Mr. B refuses to use yesterday's number as today's truth.", "What should a risk review include?", "Oracle design and contract controls", "Only the logo", "Only the advertised yield"],
      ["Research before interacting", "Check official documentation, network and contract addresses, protocol history, audits and governance controls. Understand withdrawal conditions and whether assets can be recovered if the system fails. Practice with fictional numbers first and never share wallet recovery phrases.", "The team reviews a mock protocol. Mr. B awards Sean a gold star for reading the fine print before pressing anything.", "What is a safer first step when researching a protocol?", "Verify official documentation and risks", "Share a recovery phrase", "Assume an audit guarantees safety"]
    ]
  }
];

export async function seedDefiLessons() {
  await db.query("ALTER TABLE lessons ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE");
  await db.query("UPDATE lessons SET archived = TRUE WHERE path_key = 'wallets' AND lesson_order IN (3, 11)");
  for (const course of courses) {
    const content = course.sections.map(([title, text, scene]) => "## " + title + "\n" + text + "\n\n" + scene).join("\n\n");
    const { rows: [lesson] } = await db.query(`
      INSERT INTO lessons (category,title,summary,content,lesson_order,path_key)
      VALUES ('DeFi Path',$1,$2,$3,$4,'defi')
      ON CONFLICT (lesson_order) DO UPDATE SET title=EXCLUDED.title,summary=EXCLUDED.summary,
        content=EXCLUDED.content,path_key=EXCLUDED.path_key,archived=FALSE
      RETURNING id
    `, [course.title, course.summary, content, course.order]);
    let number = 0;
    for (const [index, section] of course.sections.entries()) {
      const [, text, scene, prompt, answer, wrong1, wrong2] = section;
      const checks = [
        [prompt, answer, wrong1, wrong2],
        ["Which explanation fits this situation? " + scene, text, course.sections[(index + 1) % 6][1], "A familiar logo guarantees a safe outcome."]
      ];
      for (const [question, correct, a, b] of checks) {
        const options = [a, b];
        const position = number % 3;
        options.splice(position, 0, correct);
        await db.query(`
          INSERT INTO quiz_questions (lesson_id,prompt,option_a,option_b,option_c,correct_option,explanation,question_order)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (lesson_id,question_order) DO UPDATE SET prompt=EXCLUDED.prompt,
            option_a=EXCLUDED.option_a,option_b=EXCLUDED.option_b,option_c=EXCLUDED.option_c,
            correct_option=EXCLUDED.correct_option,explanation=EXCLUDED.explanation
        `, [lesson.id, question, ...options, "ABC"[position], text, ++number]);
      }
    }
  }
}
