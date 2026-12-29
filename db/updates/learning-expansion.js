import db from "#db/client";
export const paths = [
 {order:8,path:"networks",title:"Network Ecosystems: A Field Guide",sections:[
 ["Different networks","A blockchain network has its own rules, validators and transaction history. Bitcoin and Ethereum operate independently, and an address format alone does not identify every network.","Sean sees two identical tickers on different networks. Mr. B asks him to check the network before pressing send.","What should Sean check before a cross-network transfer?","The network and destination","Only the ticker","Only the price"],
 ["Solana and parallel execution","Solana processes transactions using a different execution model from Ethereum. Transactions that do not conflict over writable accounts can be processed in parallel.","High throughput can help applications, but users still need to check network reliability and wallet support.","What can allow parallel processing on Solana?","Nonconflicting account access","A higher token price","A shared private key"],
 ["Avalanche networks","Avalanche supports a primary network and application-specific networks. Different deployments can have different validator arrangements and requirements.","Wendy checks the actual chain before moving a token. The same project name can appear in more than one environment.","What can differ between application-specific networks?","Validator arrangements","The need for any rules","Whether addresses exist"],
 ["Layer 2 trade-offs","A rollup can execute transactions outside Ethereum's base layer and publish data or proofs to it. Optimistic and zero-knowledge designs use different verification approaches.","A bridge may impose a withdrawal delay or other conditions. Always check the bridge's own documentation.","What should a learner check before bridging?","Bridge and withdrawal rules","Only the logo","A guaranteed yield"],
 ["Comparing ecosystems","Compare security assumptions, fees, developer tools, liquidity and user experience together. A single speed metric cannot capture all these dimensions.","Mr. B gives Sean a comparison sheet. The first row is deliberately not called 'best coin'.","Does throughput alone establish security?","No","Yes","Only during a bull market"]
 ]},
 {order:9,path:"bitcoin",title:"Bitcoin: Payments and Network Security",sections:[
 ["Following a payment","A Bitcoin payment spends previously received outputs and creates new outputs. A wallet selects suitable inputs and may return change to a new address.","Sean receives change after paying for a snack. The change is another output, not a refund from a bank.","Why might a transaction include a change output?","To return unspent input value","To reveal a private key","To change the block subsidy"],
 ["Fee markets","Bitcoin fees depend on transaction weight and the fee rate offered for block space. Congestion can make low-fee transactions wait longer.","Two transfers of equal value can pay different fees if their sizes and fee rates differ.","What affects the fee besides fee rate?","Transaction weight","The recipient's username","The coin's color"],
 ["The mempool","Nodes keep collections of valid unconfirmed transactions called mempools. Their contents can differ, and inclusion is not guaranteed.","Nori checks a transaction on an explorer and notices it is still pending.","Does a mempool entry mean a payment is confirmed?","No","Yes","Only for large payments"],
 ["Reorganizations","Competing blocks can briefly create different views of the latest chain. A reorganization can change which recent blocks remain in the accepted history.","A merchant waits for additional confirmations when the payment is significant.","What can more confirmations generally reduce?","The risk of a recent reversal","The private key length","All transaction fees"],
 ["Mining incentives","Miners earn permitted subsidies and fees for valid blocks. As subsidies decline, fees may become a larger share of revenue, though future conditions are uncertain.","Mr. B reminds Sean that the network's security budget depends on more than a chart's green candles.","What can miners earn from a valid block?","Subsidy and transaction fees","Every user's balance","A guaranteed return"]
 ]},
 {order:10,path:"ethereum",title:"Ethereum: Contracts and Permissions",sections:[
 ["Contract interfaces","An interface describes how applications call contract functions. A wallet can show a requested function and parameters, but readable labels alone do not guarantee safety.","Wendy checks the destination and the permission before Sean signs.","What should be reviewed before a signature?","Contract and requested action","Only the wallet theme","Only the token ticker"],
 ["Allowances","An ERC-20 approval can grant a spender an allowance. A broad allowance may remain usable until it is revoked or spent.","A site asks for unlimited approval for a small swap. Sean learns to compare the requested amount with the task.","Can an approval remain after closing a site?","Yes","No","Only if the price rises"],
 ["Execution failures","A contract call can revert when a required condition fails. State changes from the reverted execution are rolled back, while gas can still be spent.","A swap fails because its price condition is no longer met.","Can a reverted transaction cost gas?","Yes","Never","Only with a new wallet"],
 ["Contract risk","Audits and verified source code can improve visibility into a contract. They cannot guarantee that code or administrators are safe.","Mr. B asks Sean to check whether an upgradeable contract has privileged controls.","What does an audit guarantee?","No guarantee against future exploits","Guaranteed safety","A fixed token price"],
 ["Layer 2 exits","Layer 2 systems differ in how they publish data, prove results and handle withdrawals. Bridges add their own trust and operational risks.","Nori checks the official bridge and withdrawal conditions before moving funds.","What can differ across Layer 2 exits?","Proof and withdrawal mechanisms","Only the display font","The meaning of a private key"]
 ]},
 {order:11,path:"wallets",title:"Wallets: Security Field Practice",sections:[
 ["Recovery planning","A recovery phrase can restore keys for compatible wallets. Anyone who obtains it may control the assets, so backups require secure offline storage.","Sean photographs a backup. Wendy explains that cloud syncing can expose it.","Where should a recovery phrase be protected?","In a secure offline backup","In a public chat","In a support ticket"],
 ["Network compatibility","An address and asset must be compatible with the destination network. Similar-looking addresses can exist across different networks.","Nori verifies the receiving platform's supported network before sending a small test amount.","What should be checked before sending?","Asset and network support","Only the address length","Only the fee symbol"],
 ["Hardware wallets","A hardware wallet can keep signing keys on a dedicated device. Users still need to verify transaction details on the device's trusted display.","Mr. B asks Sean to read the destination on the device before confirming.","What does a hardware wallet still require?","Reviewing transaction details","Sharing the recovery phrase","A guaranteed price"],
 ["Phishing clues","Impersonators may use fake support accounts, links and urgency. Verify official channels independently and avoid sharing secrets.","A message claims a wallet will expire in ten minutes. Wendy checks the official site separately.","What is a safer response to urgent support messages?","Verify independently","Send the seed phrase","Install any attachment"],
 ["Compromised keys","If a recovery phrase is exposed, changing an app password cannot revoke the stolen keys. Seek trusted wallet-specific guidance and move remaining assets to newly secured keys when safe.","Sean learns that a new password does not change an exposed wallet's underlying key.","Does changing an app password fix exposed keys?","No","Always","Only on weekends"]
 ]},
 {order:12,path:"tokenomics",title:"Tokenomics: Supply and Valuation",sections:[
 ["Circulating supply","Circulating supply estimates units available to the market. Total supply can include units held in reserves or locked allocations.","A token has 20 million circulating units at $3. Its circulating market cap is $60 million.","What is the market cap in the example?","$60 million","$23 million","$3 million"],
 ["Fully diluted valuation","FDV estimates valuation using a specified fully diluted supply and current price. Compare the supply assumptions because definitions can vary.","At $3 with 100 million maximum units, the example FDV is $300 million.","What is the example FDV?","$300 million","$60 million","$103 million"],
 ["Unlock schedules","An unlock can make previously restricted tokens available. It does not guarantee that holders sell or that price moves in one direction.","Nori checks the vesting calendar before interpreting a supply change.","Does an unlock guarantee a price drop?","No","Yes","Only if the logo changes"],
 ["Emissions and burns","Issuance creates new units under protocol rules. Burns remove units from supply according to the token's implementation. Net supply can still rise if issuance is greater.","If 1 million units are issued and 400,000 burned, net supply rises by 600,000.","What is the net change in the example?","Increase of 600,000","Decrease of 600,000","Increase of 1.4 million"],
 ["Liquidity and valuation","Market cap is a price-based estimate, and selling a large position can move the price. Order-book depth or pool liquidity helps explain potential execution impact.","Mr. B points out that a large market cap cannot guarantee a large trade at the displayed price.","Does market cap measure cash available for instant sales?","No","Yes","Only for new tokens"]
 ]},
 {order:13,path:"trading",title:"Trading: Risk and Execution",sections:[
 ["Order types","A market order trades against available liquidity. A limit order sets a price boundary and can remain unfilled. Fees vary by venue and order execution.","Sean sets a limit buy below the best ask. He may have to wait for a seller.","Can a limit order remain unfilled?","Yes","No","Only when gas is zero"],
 ["Position sizing","Position size determines how much capital is exposed. A stop order can help manage a plan, but gaps or low liquidity can produce worse fills.","A $200 position falling 5% loses about $10 before fees.","What is the approximate loss?","$10","$5","$200"],
 ["Leverage","Leverage increases exposure relative to collateral. A small adverse move can produce a large loss relative to collateral and may trigger liquidation.","A $100 margin position with $500 exposure loses $20 on a 4% adverse move before fees.","What is the loss before fees?","$20","$4","$100"],
 ["Funding and perpetuals","Perpetual contracts have no fixed expiry and commonly use funding payments to help align contract and spot prices. Funding rules vary by exchange.","Wendy checks funding and maintenance margin before studying a leveraged position.","Why review funding?","It can affect position costs","It guarantees profit","It changes private keys"],
 ["Backtesting limits","A backtest applies rules to historical data. Fees, slippage, changing conditions and overfitting can make live results different.","Mr. B asks Sean to test a chart strategy on unseen data before celebrating.","What is overfitting?","Fitting historical noise too closely","A guaranteed strategy","A type of wallet"]
 ]},
 {order:14,path:"networks",title:"Networks: Bridges and Ecosystem Risk",sections:[
 ["Bridge models","A bridge moves value or messages between networks using a defined mechanism. Some lock assets and issue representations on another chain.","Nori checks who controls the bridge's verification process.","What varies between bridges?","Verification and trust assumptions","Only the logo","The need for security"],
 ["Wrapped assets","A wrapped asset represents another asset under a particular mechanism. Its value can depend on custody or redemption conditions.","Sean compares native BTC with a wrapped representation and checks redemption.","Is a wrapped asset always identical to native custody?","No","Yes","Only when prices match"],
 ["Network fees","Fees depend on network rules and demand. A cheap transaction on one chain does not automatically make cross-chain movement cheap.","Wendy compares transfer, bridge and withdrawal costs together.","What belongs in a cross-chain cost estimate?","All relevant network and bridge fees","Only the first fee","Only the asset price"],
 ["Finality","Networks define confirmation and finality differently. Applications may wait before treating a transfer as settled.","Mr. B waits for the destination's required confirmations.","Can finality rules differ across networks?","Yes","No","Only for stablecoins"],
 ["Research checklist","Before using a network, verify official wallet support, bridge documentation, asset contracts and operational risks. Check current conditions directly.","Sean makes a checklist instead of trusting a screenshot from a stranger.","What should an asset checklist include?","Network and contract verification","Only a social post","Only a price chart"]
 ]}
];
export async function seedLearningExpansion() {
  await db.query("UPDATE lessons SET path_key='wallets' WHERE lesson_order=3 AND path_key='main'");
  await db.query("UPDATE lessons SET path_key='tokenomics' WHERE lesson_order=4 AND path_key='main'");
  for (const course of paths) {
    const content=course.sections.map(([title,text,scene])=>"## "+title+"\n"+text+"\n\n"+scene).join("\n\n");
    const {rows:[lesson]}=await db.query(`INSERT INTO lessons(category,title,summary,content,lesson_order,path_key)
      VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(lesson_order) DO NOTHING RETURNING id`,
      [course.path+" Path",course.title,course.sections[0][1],content,course.order,course.path]);
    if (!lesson) continue;
    let n=0;
    for (const [index,section] of course.sections.entries()) {
      const [heading,text,scene,question,correct,wrong1,wrong2]=section;
      const others=course.sections.filter((_,i)=>i!==index);
      const checks=[
        [question,correct,wrong1,wrong2],
        ["Which principle best explains this situation? "+scene,text,others[0][1],others[1][1]]
      ];
      for (const [prompt,answer,firstWrong,secondWrong] of checks) {
        const options=[firstWrong,secondWrong]; const position=n%3; options.splice(position,0,answer);
        await db.query(`INSERT INTO quiz_questions(lesson_id,prompt,option_a,option_b,option_c,correct_option,explanation,question_order)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
          [lesson.id,prompt,...options,"ABC"[position],course.sections.find(s=>s[0]===heading)[1],++n]);
      }
    }
  }
}

// Add only missing paths. Existing lessons and their progress IDs are preserved.
export async function addMissingQuestPaths() {
  await db.query("BEGIN");
  try {
    await db.query("SELECT pg_advisory_xact_lock(7342901)");
    const { rows } = await db.query("SELECT DISTINCT path_key FROM lessons WHERE NOT archived");
    const existingPaths = new Set(rows.map(row => row.path_key));
    const { rows: [maximum] } = await db.query("SELECT COALESCE(MAX(lesson_order), 0) AS last_order FROM lessons");
    let order = Number(maximum.last_order);
    const supported = new Set(["bitcoin", "ethereum", "tokenomics", "trading", "networks"]);
    for (const course of paths) {
      if (!supported.has(course.path) || existingPaths.has(course.path)) continue;
      const content = course.sections.map(([title, text, scene]) =>
        "## " + title + "\n" + text + "\n\n" + scene).join("\n\n");
      const { rows: [lesson] } = await db.query(`
        INSERT INTO lessons(category,title,summary,content,lesson_order,path_key)
        VALUES($1,$2,$3,$4,$5,$6) RETURNING id
      `, [course.path + " Path", course.title, course.sections[0][1], content, ++order, course.path]);
      let n = 0;
      for (const [index, section] of course.sections.entries()) {
        const [, text, scene, question, answer, wrong1, wrong2] = section;
        const others = course.sections.filter((_, i) => i !== index);
        const checks = [
          [question, answer, wrong1, wrong2],
          ["Which principle best explains this situation? " + scene, text, others[0][1], others[1][1]],
        ];
        for (const [prompt, correct, firstWrong, secondWrong] of checks) {
          const options = [firstWrong, secondWrong];
          const position = n % 3;
          options.splice(position, 0, correct);
          await db.query(`
            INSERT INTO quiz_questions(lesson_id,prompt,option_a,option_b,option_c,correct_option,explanation,question_order)
            VALUES($1,$2,$3,$4,$5,$6,$7,$8)
          `, [lesson.id, prompt, ...options, "ABC"[position], text, ++n]);
        }
      }
    }
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  }
}
