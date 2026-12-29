import { seedExpandedMain } from "./updates/main-expansion.js";
import { seedWeb3Paths } from "./updates/web3-paths.js";
import { seedDefiLessons } from "./updates/defi-lessons.js";
import { seedMainFoundations } from "./updates/main-foundations.js";
import { enrichStories } from "./updates/story-enrichment.js";
import { seedLearningExpansion } from "./updates/learning-expansion.js";
import { seedWalletLesson } from "./updates/wallet-lesson.js";
import { expandBlockchainLesson } from "./updates/lesson-two.js";
import { seedTokenomicsLesson } from "./updates/tokenomics-lesson.js";
import { seedBranchLessons } from "./updates/branch-lessons.js";
import db from "#db/client";

await db.connect();
await seed();
await seedWalletLesson();
  await seedTokenomicsLesson();
  await seedBranchLessons();
  await seedLearningExpansion();
await seedMainFoundations();
await seedDefiLessons();
await enrichStories();
await seedWeb3Paths();
await seedExpandedMain();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  const {
    rows: [lesson],
  } = await db.query(
    `
    INSERT INTO lessons (category, title, summary, content, lesson_order)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (lesson_order) DO UPDATE SET
      category = EXCLUDED.category,
      title = EXCLUDED.title,
      summary = EXCLUDED.summary,
      content = EXCLUDED.content
    RETURNING id;
    `,
    [
      "Getting Started",
      "What Is Cryptocurrency?",
      "Start your crypto quest by separating digital money, crypto assets, and the networks that record them.",
      `## Digital payment does not automatically mean cryptocurrency
A payment through a bank app is digital because the instructions and account records are handled electronically. The bank still keeps its ledger and processes the transfer.

A cryptocurrency is a digital asset whose creation and transfers follow the rules of a crypto network. Bitcoin is one example. A Bitcoin transfer is checked by the network and recorded on Bitcoin's ledger.

Both payments use computers, but their record keepers and operating rules differ. “Digital” describes the format; it does not tell us who controls the record or how a transfer is approved.

For example, when Sean pays a friend through a bank app, the app sends instructions to the bank and the bank updates its account records. The phone makes the experience digital, but the bank remains the record keeper. A crypto transfer follows the rules of its network instead. The useful clue is not the screen Sean taps; it is who checks the transfer and records the result.

**Key idea:** A digital payment can use a bank's private records. Cryptocurrency uses the rules and record system of a crypto network.

## Who keeps the record?
Every payment system needs a record of who sent value and who received it. In a typical bank transfer, the bank keeps and updates its own ledger. Customers trust the bank to maintain the account records and follow the rules that apply to it.

A ledger is simply an organized history. It can record payments, ownership, or other events. A crypto network's shared ledger is checked by computers running its software. These computers do not accept every message automatically: they check whether a transaction follows the network's rules, such as whether it is properly authorized and spends an available balance. The exact checking and agreement process differs between networks; later lessons will explain those mechanisms.

Many public crypto networks use a shared ledger. Independent computers run network software and check activity according to the same published rules. A participant can verify the record without asking one bank to be the only source of truth. That does not mean every crypto network is equally decentralized: control can still be concentrated in software, infrastructure, validators, or governance.

Some of these computers are called **nodes**. A node can store network data and check whether new transactions follow the rules. Some networks also use **validators** to help agree on which valid transactions enter a new block. The roles differ by network, and not every node is a validator.

A shared ledger can reduce reliance on one record keeper, but it does not remove every form of trust. To understand who has influence, look at who operates the network, who can change its software, and how decisions are made.

## Cryptocurrency and blockchain are related, not identical
A blockchain is a way of organizing records: information is grouped into blocks, and each block is linked to earlier blocks using cryptographic methods. A cryptocurrency is a digital asset associated with a network. The asset and the record system have different jobs.

One useful detail is the link between blocks. A block refers to the block before it using a cryptographic fingerprint. If someone changes old data, that fingerprint changes too, so the later links no longer match. This makes unnoticed edits difficult, but it does not make every blockchain impossible to change under every circumstance. The network's rules and the participants who enforce them still matter.

Imagine a shared notebook where every page includes a fingerprint of the page before it. If someone secretly changes an old payment, that page's fingerprint changes and the next page no longer points to the right fingerprint. Other computers can spot the mismatch. This is why a blockchain is often described as **tamper-evident**: changes can be detected. The word does not mean that a record is magically immune to every software bug, network takeover, or rule change.

Many cryptocurrencies use blockchains, but blockchain technology can also be used to record other kinds of information. Some organizations run private blockchains without a public cryptocurrency. A project using the word “blockchain” therefore does not automatically have a useful token, an open network, or a decentralized design.

There is another important limit: a blockchain can preserve a submitted record without proving that the original information was true. If a person enters incorrect information, the ledger may faithfully preserve that incorrect entry. The record system answers “what was recorded?”; it cannot always answer “was this claim true in the real world?”

**Key distinction:** A blockchain is a record system. A cryptocurrency is an asset that follows a network's rules. They are related, but they are not the same thing.

## Public, private, and decentralized are different clues
A public network lets people inspect its records, subject to the network's design. A permissionless network generally lets anyone try to participate under its rules. A private or permissioned network limits participation to approved people or organizations.

These words describe different questions. **Public** asks who can see the records. **Permissionless** asks who may try to use or help operate the network. **Decentralized** asks how control and decision-making are shared. A network could publish records publicly while a small organization controls most upgrades. Another network could restrict participation but still share decisions among several organizations.

Picture a public notice board in a town square. Everyone may read it, but only a small committee might be allowed to post updates. The board is public to view, while control over changes is limited. A crypto network can have a similar gap between visibility and control. Reading transactions in a block explorer does not, by itself, prove that many independent people run the network.

When you hear a project use these labels, ask for evidence: Can an ordinary person read the records? Who is allowed to submit transactions? Who runs the computers that check them? Who can change the software or pause the system? The answers may differ, so avoid treating “public” and “decentralized” as synonyms.

## Coins and tokens have different origins
Some networks have a native coin that belongs to the network itself. For example, ETH is Ethereum's native asset. A token can instead be created by a program, such as a smart contract, that runs on an existing network.

Native coins are built into their network's protocol and may be used for network fees or other protocol functions. Tokens follow rules created by a smart contract on a network that already exists. For example, ETH is Ethereum's native asset, while USDC issued on Ethereum is a token running under an Ethereum contract. USDC also exists on other networks, so the network and contract matter when identifying a specific asset.

This distinction matters because the same network can host many tokens with different creators, rules, and purposes. Seeing a token in a wallet does not mean the network created it or recommends it. Later lessons will look more closely at how tokens are made and how their supply is described.

It can also matter when paying a network fee. On Ethereum, a typical wallet needs ETH to pay the gas fee for an on-chain action, even when the action sends a different token. The token is what the user is transferring; ETH pays for the network's processing. Wallets and services can sometimes sponsor fees, so the exact experience can vary, but the two assets still have separate roles.

When comparing two assets, check their network and contract details instead of relying only on the name, logo, or ticker. A wallet is an interface that can display many kinds of assets; its list does not mean those assets all have the same origin, issuer, or level of risk.

**Key distinction:** A native coin belongs to its network's protocol. A token is issued using an existing network's rules, often through a smart contract.

## Apply the clues: game points or crypto asset?
Suppose an online game adds 500 gems to a player's account. The company stores the balance in its own database, sets the transfer rules, and can change the balance under its terms. If the gems cannot leave the game, they are best described as game points, even though they are digital.

Now compare that with a token recorded on a public crypto network. The network follows its own transaction rules, and the token may be transferable beyond the original app. That describes how the asset works; it does not prove that the token is useful, safe, or valuable.

For either example, ask four questions: Who issues the asset? Where is the ownership record kept? Who can approve or block transfers? Can the asset move beyond the original service?

Imagine the game closes tomorrow. The gems may stop working because the company controls the account and its terms. A token recorded on a separate network may still appear in a wallet, but that alone does not make it useful, easy to trade, or safe. Its contract, issuer, and actual use still need checking. Transferability is one clue about how an asset works—not a quality stamp.

A flashy logo cannot promote game points into a cryptocurrency. Follow the record, the rules, and who has control.

**Takeaway:** These questions help classify an asset. They do not tell you whether to buy it or whether a project is trustworthy.

## What crypto can and cannot promise
Shared records can make activity easier to verify and can reduce reliance on one record keeper. They can also introduce new trade-offs: public transaction history may affect privacy; network activity can involve fees and delays; and mistakes or security failures may be difficult to undo.

Public does not mean that every address immediately shows a person's legal name. It means activity associated with an address may be visible. If an address becomes connected to someone's identity through a service or public post, earlier and later activity may become easier to link. Privacy and transparency can exist at the same time, so users should think carefully before sharing address information.

Using a blockchain does not guarantee that a token will keep its price, that a project is honest, or that its code is safe. The network can record an event correctly even when the event is a bad deal for a user. Technical design and financial value are separate questions.

Fees, confirmation times, and the ability to reverse a transaction vary by network and service. A record system can show what was submitted and accepted under its rules; it cannot guarantee that a real-world claim is true or that a transaction is a good deal.

These are limits of the technology, not reasons to assume every crypto project is good or bad. Wallet security and scam prevention are separate topics that need their own focused lesson.

Further reading: [NIST: Blockchain](https://www.nist.gov/information-technology/blockchain), [Bitcoin.org: How does Bitcoin work?](https://bitcoin.org/en/how-it-works), and [Ethereum.org: What is Ethereum?](https://ethereum.org/what-is-ethereum/).

## Final case: a record is not a guarantee
Sean finds a post claiming that a token is “verified and safe” because it appears on a blockchain. Mr. B asks him to separate what the network can show from what the post is promising.

The ledger may show that an address received or transferred a token under the network's rules. It does not automatically prove who created the token, whether the creator's claims are true, whether the code is secure, or whether the token has lasting value.

Before trusting the claim, Sean checks the token's network and contract, looks for evidence about its issuer and purpose, and asks who can change or control the system. He also remembers that a public record can be visible without revealing a person's legal name, while activity may still be linkable to an identity.

The same clues work outside crypto. A reliable record can accurately preserve a bad promise. First identify what the record proves; then investigate everything it cannot prove.

**Quest takeaway:** A blockchain can help verify what was recorded under its rules. It cannot certify every real-world claim attached to that record.`,
      1,
    ],
  );

  console.log("Created lesson:", lesson.id);
  const {
    rows: [blockchainLesson],
  } = await db.query(
    `
    INSERT INTO lessons (category, title, summary, content, lesson_order)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (lesson_order) DO UPDATE SET
      category = EXCLUDED.category,
      title = EXCLUDED.title,
      summary = EXCLUDED.summary,
      content = EXCLUDED.content
    RETURNING id;
    `,
    [
      "Getting Started",
      "How Does a Blockchain Work?",
      "Learn how transactions are recorded in connected blocks.",
      `## Step 1: Transactions are proposed
When someone asks a network to move crypto, their wallet creates a transaction request and shares it with the network. The wallet uses a private key to authorize the request without sending that private key to the network. Keep the key secret: anyone who controls it may be able to control the assets connected to it.

Nodes check the request against that network's rules. They may check that it is correctly authorized, uses the expected format, and does not spend more than the account can use. A request that fails a rule is rejected; it does not become valid just because someone sent it.

Valid requests can wait in a transaction pool until a block producer includes them. The name and details of this waiting area differ between networks. Network activity and fee settings can affect when a request is included, so “submitted” does not always mean “completed.”

**Field clue:** A wallet prepares and authorizes a request; the network checks whether it follows the rules.

## Step 2: Transactions are grouped
The network's block producer selects valid pending transactions and groups them into a candidate block. A block is like one page in the network's shared record book, but it can contain many transactions rather than one payment.

How a producer is chosen depends on the network. Bitcoin uses proof of work, where miners compete to create a valid block. Ethereum uses proof of stake, where a validator is selected to propose a block and other validators help check it. These systems have different rules and trade-offs; “blockchain” alone does not tell you which system is being used.

After a proposed block is shared, other nodes check that it follows the network's rules. They also process its transactions in order. Each transaction can change the network's recorded state, such as account balances. If the block is invalid, nodes following the rules reject it even if it looks convincing.

**Field clue:** A block groups transactions, and nodes check the block before accepting its changes.

## Step 3: Blocks are linked
Each block includes a cryptographic hash that refers to the previous block. A hash is a short fingerprint calculated from data. If the earlier block's data changes, its fingerprint changes too, so the next block's reference no longer matches.

That link makes changes to old records easier for the network to detect. It does not mean that every blockchain is impossible to change under every circumstance: nodes still follow the network's consensus rules, and networks differ in how they choose and confirm blocks. As more accepted blocks build on a transaction, replacing that history generally becomes harder, but the details depend on the network.

Also keep the record separate from the real-world claim. A blockchain can show that a transaction was recorded under its rules; it cannot by itself prove that a project is honest, that an asset is valuable, or that a description attached to a payment is true.

**Key idea:** Transactions are checked, grouped into blocks, and linked into a shared history. Different networks use different rules to produce and confirm those blocks.`,
      2,
    ],
  );

  await expandBlockchainLesson();
  console.log("Created lesson:", blockchainLesson.id);

  const firstLessonQuestions = [
    {
      prompt: "Sean sends rent through his bank app. What makes this different from a cryptocurrency transfer?",
      option_a: "It happened on a phone, so it is automatically crypto",
      option_b: "The bank maintains the account records and processes the transfer",
      option_c: "Digital payments never use records",
      correct_option: "B",
      explanation: "A payment being digital does not make it cryptocurrency. In this example, the bank maintains the account ledger and processes the transfer.",
    },
    {
      prompt: "A game stores blue gems in its own database and can remove them from a player's account. What is the best conclusion?",
      option_a: "The gems are cryptocurrency because they are digital",
      option_b: "The game must be decentralized because it has rewards",
      option_c: "They are game points unless there is evidence they operate as transferable crypto assets on a network",
      correct_option: "C",
      explanation: "Digital points controlled by one game company are not automatically cryptocurrency. Check who controls the record and whether the asset follows a crypto network's rules.",
    },
    {
      prompt: "A shipping company uses a private blockchain to track packages but has no public coin. Is that possible?",
      option_a: "Yes. Blockchain technology can be used to record information without a public cryptocurrency",
      option_b: "No. Every blockchain must have a publicly traded coin",
      option_c: "No. Blockchains can only store bank transfers",
      correct_option: "A",
      explanation: "A blockchain is a way of organizing records. Some organizations use blockchain-style records without issuing a public cryptocurrency.",
    },
    {
      prompt: "A user sees ETH and a game token in an Ethereum wallet. Which description is most accurate?",
      option_a: "Both must be Ethereum's native coin",
      option_b: "ETH is Ethereum's native asset; the game token may have been issued by a smart contract on Ethereum",
      option_c: "The game token created the Ethereum network",
      correct_option: "B",
      explanation: "ETH is Ethereum's native asset. Tokens can be issued by programs running on Ethereum, so the assets have different origins.",
    },
    {
      prompt: "A block explorer shows every transfer from a wallet address, but not the person's legal name. What does this illustrate?",
      option_a: "The records are public, while the address is not automatically a real-world identity",
      option_b: "The transfers are completely private",
      option_c: "The address cannot be connected to other activity",
      correct_option: "A",
      explanation: "Public records can show an address's activity without directly showing the owner's name. Public visibility does not guarantee full anonymity.",
    },
    {
      prompt: "A project calls itself decentralized, but one company operates most of its computers and controls software updates. What should Sean do next?",
      option_a: "Accept the label because the project used the word decentralized",
      option_b: "Check who operates the network and who can change its rules",
      option_c: "Assume every public record is controlled by a bank",
      correct_option: "B",
      explanation: "Decentralization depends on how control is actually shared. Investigate operators, validators, governance, and software upgrades instead of relying on a label.",
    },
    {
      prompt: "An advertisement says a blockchain guarantees that its token will keep rising in price. Which response is best?",
      option_a: "The claim is true because blockchain records cannot be changed",
      option_b: "Blockchain does not guarantee price; the claim needs separate evidence",
      option_c: "Every token on a blockchain has the same value",
      correct_option: "B",
      explanation: "A record system cannot guarantee an asset's market value. Technical design and financial value are separate questions.",
    },
    {
      prompt: "Sean is comparing a company's reward points with a token on a public network. Which questions help him investigate?",
      option_a: "Who controls the record, and what rules govern transfers?",
      option_b: "Which logo is brighter, and which name sounds more exciting?",
      option_c: "Which one promises a guaranteed return?",
      correct_option: "A",
      explanation: "Checking the record keeper and transfer rules helps distinguish centralized app points from a network-based asset. Branding and promises do not answer those questions.",
    },
    {
      prompt: "Nori can read a network's records, but only approved companies may operate its checking computers. Which description fits best?",
      option_a: "It is public to inspect but permissioned to operate",
      option_b: "It must be permissionless and fully decentralized",
      option_c: "It cannot use a ledger",
      correct_option: "A",
      explanation: "Visibility and participation are separate. Records can be public while network operation is restricted to approved participants.",
    },
    {
      prompt: "Sean sees a token in his wallet with an Ethereum logo. What is the best way to check where it came from?",
      option_a: "Check its network and contract details using a reliable explorer",
      option_b: "Assume Ethereum created it because the wallet displays it",
      option_c: "Trust the logo without checking anything else",
      correct_option: "A",
      explanation: "A wallet can display many assets. The network and contract details help identify the token's origin; a logo alone does not.",
    },
  ];

  for (let i = 0; i < firstLessonQuestions.length; i++) {
    const question = firstLessonQuestions[i];
    await db.query(
      `
      INSERT INTO quiz_questions (
        lesson_id, prompt, option_a, option_b, option_c,
        correct_option, explanation, question_order
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (lesson_id, question_order) DO UPDATE SET
        prompt = EXCLUDED.prompt,
        option_a = EXCLUDED.option_a,
        option_b = EXCLUDED.option_b,
        option_c = EXCLUDED.option_c,
        correct_option = EXCLUDED.correct_option,
        explanation = EXCLUDED.explanation;
      `,
      [
        lesson.id,
        question.prompt,
        question.option_a,
        question.option_b,
        question.option_c,
        question.correct_option,
        question.explanation,
        i + 1,
      ],
    );
  }
  await db.query(
    `
    INSERT INTO quiz_questions (
      lesson_id, prompt, option_a, option_b, option_c,
      correct_option, explanation, question_order
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (lesson_id, question_order) DO NOTHING;
    `,
    [
      blockchainLesson.id,
      "What does a blockchain network check about a transaction?",
      "Whether it follows the network's rules",
      "Whether a bank has approved it",
      "Whether it was sent on paper",
      "A",
      "The network checks transactions according to its own rules before they are recorded.",
      1,
    ],
  );

  await db.query(
    `
    INSERT INTO quiz_questions (
      lesson_id, prompt, option_a, option_b, option_c,
      correct_option, explanation, question_order
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (lesson_id, question_order) DO NOTHING;
    `,
    [
      blockchainLesson.id,
      "What is a block in a blockchain?",
      "A group of accepted records or transactions",
      "A password for a crypto account",
      "A single computer that owns the network",
      "A",
      "A block groups records together before it becomes part of the shared history.",
      2,
    ],
  );

  await db.query(
    `
    INSERT INTO quiz_questions (
      lesson_id, prompt, option_a, option_b, option_c,
      correct_option, explanation, question_order
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (lesson_id, question_order) DO NOTHING;
    `,
    [
      blockchainLesson.id,
      "How are blocks linked in a blockchain?",
      "Each block refers to the block before it",
      "They are connected by usernames",
      "A bank manually puts them in order",
      "A",
      "Each block refers to the previous block, helping form an ordered history.",
      3,
    ],
  );

  await db.query(
    `
    INSERT INTO quiz_questions (
      lesson_id, prompt, option_a, option_b, option_c,
      correct_option, explanation, question_order
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (lesson_id, question_order) DO NOTHING;
    `,
    [
      blockchainLesson.id,
      "Do all blockchain networks use the same rules?",
      "Yes, every network is identical",
      "No, networks can have different designs and rules",
      "Yes, one bank sets the rules for all of them",
      "B",
      "Different blockchain networks can be designed with different rules and purposes.",
      4,
    ],
  );

  const extraBlockchainQuestions = [
    {
      prompt: "Sean submits a transaction, but a node finds that it breaks a network rule. What happens next?",
      option_a: "The node rejects it, even if Sean sent it correctly from his app",
      option_b: "It is accepted because every submitted transaction is final",
      option_c: "A bank must approve it instead",
      correct_option: "A",
      explanation: "Nodes check transactions against the network's rules. A request that fails a rule is rejected.",
    },
    {
      prompt: "A transaction is valid but waiting in the transaction pool. What does that usually mean?",
      option_a: "It has not yet been included in an accepted block",
      option_b: "It has already been recorded permanently",
      option_c: "Its private key is now public",
      correct_option: "A",
      explanation: "Valid pending transactions can wait until a block producer includes them. Submitted does not always mean completed.",
    },
    {
      prompt: "A Bitcoin miner and an Ethereum validator are helping produce blocks. What is the key difference in their systems?",
      option_a: "Bitcoin uses proof of work; Ethereum uses proof of stake",
      option_b: "Both networks use the exact same block selection process",
      option_c: "Ethereum validators use a bank password to approve blocks",
      correct_option: "A",
      explanation: "Bitcoin uses proof of work, while Ethereum uses proof of stake. These are different consensus designs.",
    },
    {
      prompt: "Someone changes data in an older block. Why can later blocks reveal the change?",
      option_a: "The changed data produces a different hash, so the next block's reference no longer matches",
      option_b: "Every node receives the person's legal name",
      option_c: "The blockchain automatically deletes every newer block",
      correct_option: "A",
      explanation: "A block's hash acts like a fingerprint. Changing old data changes that fingerprint and breaks the later reference.",
    },
    {
      prompt: "Sean sees a transaction marked as submitted in his wallet. What should he check before assuming it is complete?",
      option_a: "Whether the network included and confirmed it under its rules",
      option_b: "Whether the wallet icon changed color",
      option_c: "Whether a miner or validator sent him a private message",
      correct_option: "A",
      explanation: "A submitted request may still be waiting. Check its status on the network or a reliable block explorer.",
    },
    {
      prompt: "A block contains a real-world claim that a package was delivered. What can the blockchain prove by itself?",
      option_a: "That the record was accepted under network rules, not that the package truly arrived",
      option_b: "That the package is definitely at the correct address",
      option_c: "That the seller is honest and the deal is safe",
      correct_option: "A",
      explanation: "A blockchain can preserve a submitted record, but it cannot independently verify every real-world claim inside it.",
    },
  ];

  for (let i = 0; i < extraBlockchainQuestions.length; i++) {
    const question = extraBlockchainQuestions[i];
    await db.query(
      `
      INSERT INTO quiz_questions (
        lesson_id, prompt, option_a, option_b, option_c,
        correct_option, explanation, question_order
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (lesson_id, question_order) DO UPDATE SET
        prompt = EXCLUDED.prompt,
        option_a = EXCLUDED.option_a,
        option_b = EXCLUDED.option_b,
        option_c = EXCLUDED.option_c,
        correct_option = EXCLUDED.correct_option,
        explanation = EXCLUDED.explanation;
      `,
      [
        blockchainLesson.id,
        question.prompt,
        question.option_a,
        question.option_b,
        question.option_c,
        question.correct_option,
        question.explanation,
        i + 5,
      ],
    );
  }
}

