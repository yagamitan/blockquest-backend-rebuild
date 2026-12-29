import { technicalFrontiers } from "./technical-frontiers.js";
import db from "#db/client";

const courses = [
  {
    order: 30, title: "Web3 & Decentralized Applications",
    summary: "Follow a dApp request from a familiar interface to a signed network transaction.",
    sections: [
      ["A familiar screen, a different engine", "A dApp can present a normal website while using smart contracts for some actions. The website and its servers may still be centrally hosted. Decentralization varies by component.", "Sean asks where the dApp's reception desk went. Mr. B points to the website: the desk is still there, it just cannot approve the transaction.", "Which part can run on a blockchain?", "A smart contract", "Every website image automatically", "A user's browser history"],
      ["Connecting a wallet", "Connecting usually exposes an address and lets the app request signatures. It does not by itself authorize every transfer. Read each request and check the domain.", "Wendy stops Sean from treating Connect as a universal permission slip.", "Does connecting alone authorize every transfer?", "No", "Yes", "Only on weekends"],
      ["Messages and signatures", "A signature can authorize a message without sending a transaction. A login message should identify its domain and purpose. Some signatures can authorize valuable actions, so inspect the request.", "Mr. B asks Sean to read the message. Sean discovers that 'just sign here' is not a technical explanation.", "What should a user inspect before signing?", "The message and its purpose", "Only the button color", "The token's future price"],
      ["On-chain and off-chain", "A contract's state is checked under network rules. Images, search indexes and interfaces often live off-chain. An unavailable website does not necessarily mean the contract has stopped.", "Nori finds a broken gallery link while the network still reports the token record.", "Where might a large image be hosted?", "Off-chain storage", "Inside a private key", "Only in a signature"],
      ["Who controls the app?", "Some projects allow token voting or delegated governance. Others retain administrator keys or upgrade controls. Examine who can change rules and how decisions are made.", "Sean sees a community vote. Mr. B asks who can still pause the contract after the vote.", "What helps assess control?", "Upgrade and voting permissions", "The mascot's popularity", "The logo's color"],
    ],
  },
  {
    order: 31, title: "Smart Contracts in Action",
    summary: "Explore contract execution, state, gas and permissions through a guided workshop.",
    sections: [
      ["The contract workshop", "A smart contract is code deployed to a network. Transactions can call its functions, and network participants verify the resulting state according to protocol rules. Code can contain bugs.", "Sean asks whether the contract understands sarcasm. Mr. B says it barely understands his own jokes.", "What executes contract rules?", "Deployed code", "The contract's reputation", "A price prediction"],
      ["Reading and writing state", "A read can query recorded state without submitting a state-changing transaction. A write may require a signed transaction and network fees. A reverted call does not retain its attempted state changes.", "Nori reads a game balance, then Sean submits a change. The workshop charges only for the on-chain action in this example.", "Which action generally requires a transaction?", "Changing contract state", "Reading public state through an RPC", "Opening a local help page"],
      ["Gas and execution", "On Ethereum, gas measures execution work. The fee depends on gas used and the effective gas price. A reverted transaction can still consume gas.", "Sean celebrates a failed swap as free. Wendy points to the receipt and the gas used.", "Can a reverted Ethereum transaction cost gas?", "Yes", "Never", "Only if its price doubles"],
      ["Token allowances", "An ERC-20 approval can grant a spender an allowance. The spender may use it within its limits. Check the token, spender and amount; an approval can persist after closing the app.", "Mr. B compares an allowance to a key with a spending limit. Sean nearly grants a very large limit for a small swap.", "What should you check in an approval?", "Spender and amount", "Only the wallet theme", "The sender's recovery phrase"],
      ["Upgrades and trust", "Some contracts use upgradeable designs. An administrator or governance process may change implementation code. Review permissions and security information; audits cannot guarantee safety.", "Wendy checks who controls an upgrade before using a new vault. Sean retires his 'looks official' security policy.", "What matters for an upgradeable contract?", "Who can authorize upgrades", "Only its launch date", "A guarantee of no bugs"],
    ],
  },
  {
    order: 32, title: "NFTs, Metadata & Digital Ownership",
    summary: "Inspect an NFT's identity, media, rights and permissions in a collectible gallery.",
    sections: [
      ["The collectible gallery", "An NFT is a distinct token within a contract. Identify it by network, contract address and token ID. Two tokens can point to the same image.", "Sean finds two identical dragon pictures. Mr. B asks him to inspect the IDs before claiming he found twins.", "What identifies a specific NFT?", "Network, contract and token ID", "Its image alone", "Its current price"],
      ["Standards and editions", "ERC-721 commonly tracks individually identified tokens. ERC-1155 can track multiple token types and quantities. A token standard describes interfaces, not artistic quality.", "Nori sorts one unique badge and a stack of game tickets into different display cases.", "Which standard can track multiple units per token type?", "ERC-1155", "A recovery phrase", "A candlestick chart"],
      ["Where is the artwork?", "Metadata can point to an image using a URI. The token may remain on-chain while the referenced file becomes unavailable. Content addressing helps identify content but does not guarantee hosting.", "Sean's dragon image disappears. Wendy checks the metadata and hosting before declaring the token gone.", "Does an on-chain token guarantee image availability?", "No", "Always", "Only when it is expensive"],
      ["Ownership and rights", "Owning a token does not automatically transfer copyright or every commercial right. Review the license and applicable terms before reproducing or selling artwork.", "Sean designs dragon merchandise. Mr. B asks to see the license before ordering a thousand hats.", "What determines permission to reproduce artwork?", "The applicable license and rights", "The token's price", "The wallet address alone"],
      ["Marketplace safety", "A marketplace may request operator approval to transfer tokens. Broad permissions can expose a collection. Reported volume can include wash trading, so examine activity carefully.", "A fake gallery asks for broad approval. Nori checks the operator while Mr. B declines the suspicious invitation.", "What is a risk of broad operator approval?", "The operator may transfer collection tokens", "It changes the network's supply", "It reveals every private key automatically"],
    ],
  },
  {
    order: 33, title: "Nodes & Network Infrastructure",
    summary: "Visit the network observatory and distinguish peers, full nodes, validators and RPC services.",
    sections: [
      ["Meet the nodes", "A node runs network software and participates in a blockchain network. Its duties can include verifying data, relaying messages or serving requests. Roles vary by protocol.", "Sean asks if his wallet is a node. Mr. B explains that many wallets query a remote node instead.", "Does every wallet run a full node?", "No", "Yes", "Only when prices rise"],
      ["Independent verification", "A full node checks blocks and transactions against protocol rules. Some nodes prune old data after verification. Archival services retain more historical state for queries.", "Nori requests old state from a pruned node. Wendy looks for a service that retains the needed history.", "What does a full node verify?", "Compliance with protocol rules", "Future prices", "A user's legal identity"],
      ["Peers carry messages", "Peer-to-peer nodes relay transactions and blocks to connected peers. Propagation takes time, and receiving a message does not guarantee its inclusion in a block.", "Sean hears the same transaction arrive from two peers. Mr. B calls it network gossip with a checksum.", "How do peers spread transactions?", "By relaying messages", "By revealing private keys", "By changing market prices"],
      ["Validators and miners", "Proof-of-stake validators participate in consensus under staking rules. Proof-of-work miners produce proofs through computation. A verifying node does not automatically earn rewards.", "Sean asks where his staking reward is. Mr. B points out that his laptop is only verifying data.", "Does running any full node guarantee staking rewards?", "No", "Yes", "Only with a new wallet"],
      ["The RPC window", "An RPC endpoint provides an interface for querying a node or broadcasting signed transactions. Hosted providers may see requests or limit access. Running a node brings storage and maintenance costs.", "The wallet's balance display fails when its provider is down. Wendy checks a trusted alternative endpoint.", "What does an RPC endpoint provide?", "An interface to node services", "A private key backup", "A guaranteed price"],
    ],
  },
  ...technicalFrontiers,
];

export async function seedExpandedMain() {
  for (const course of courses) {
    const { rows: [existing] } = await db.query("SELECT id, title, path_key FROM lessons WHERE lesson_order=$1", [course.order]);
    if (existing && (existing.title !== course.title || existing.path_key !== "main")) {
      throw Error("Lesson order already occupied: " + course.order);
    }
    const content = course.sections.map(([title, text, scene]) => "## " + title + "\n" + text + "\n\n" + scene).join("\n\n");
    const { rows: [lesson] } = await db.query(`
      INSERT INTO lessons(category,title,summary,content,lesson_order,path_key)
      VALUES('Main Quest',$1,$2,$3,$4,'main')
      ON CONFLICT(lesson_order) DO UPDATE SET summary=EXCLUDED.summary, content=EXCLUDED.content
      RETURNING id
    `, [course.title, course.summary, content, course.order]);
    let number = 0;
    for (const [i, section] of course.sections.entries()) {
      const [title, text, scene, prompt, answer, wrong1, wrong2] = section;
      const others = course.sections.filter((_, j) => i !== j);
      for (const [question, correct, a, b] of [
        [prompt, answer, wrong1, wrong2],
        ["Which topic explains this situation? " + scene, title, others[0][0], others[1][0]],
      ]) {
        const options = [a, b], position = number % 3;
        options.splice(position, 0, correct);
        await db.query(`
          INSERT INTO quiz_questions(lesson_id,prompt,option_a,option_b,option_c,correct_option,explanation,question_order)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT(lesson_id,question_order) DO UPDATE SET prompt=EXCLUDED.prompt,
            option_a=EXCLUDED.option_a,option_b=EXCLUDED.option_b,option_c=EXCLUDED.option_c,
            correct_option=EXCLUDED.correct_option,explanation=EXCLUDED.explanation
        `, [lesson.id, question, ...options, "ABC"[position], text, ++number]);
      }
    }
  }
}
