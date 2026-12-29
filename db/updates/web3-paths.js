import db from "#db/client";

const paths = [
  {
    key: "web3", title: "Web3: Applications and Ownership",
    summary: "Explore wallets, decentralized applications, identity and the limits of Web3 ownership.",
    sections: [
      ["From websites to wallets", "A Web3 application can use a wallet to authorize actions on a blockchain. Its website may still use ordinary servers for search, images and accounts.", "Sean opens a dApp whose interface is hosted centrally. Mr. B points out that the contract can remain available through another interface.", "What can a wallet authorize?", "A signed transaction", "A guaranteed profit", "A server password"],
      ["Signatures and identity", "A digital signature proves control of a key for a specific message. A wallet address alone does not prove a person's real-world identity.", "Wendy asks Sean to sign a login message. He checks the domain and message before approving.", "What does a valid signature demonstrate?", "Control of the signing key", "A legal identity", "Ownership of every asset"],
      ["Smart contracts", "A smart contract is code deployed to a network. Its state changes when valid transactions execute its functions. Bugs and administrator permissions can affect users.", "A game contract has an upgrade administrator. Mr. B asks who can change its rules.", "What should users examine in an upgradeable contract?", "Who controls upgrades", "Only its logo", "Its social follower count"],
      ["On-chain and off-chain", "On-chain data is recorded under network rules. Large files and application interfaces are often stored off-chain, where availability depends on their hosts.", "Sean can verify a token transfer on-chain even while its image server is down.", "Where might a dApp store large images?", "Off-chain storage", "Inside a wallet password", "Only in a signature"],
      ["Decentralized governance", "Some projects let token holders or delegates vote on proposals. Voting power, participation and emergency controls differ between projects.", "A proposal passes with a small turnout. Wendy checks the quorum and voting distribution.", "What helps assess governance power?", "Voting rules and distribution", "Token color", "A single price candle"],
      ["Interoperability risks", "Bridges and cross-chain messages connect separate networks using additional verification mechanisms. These introduce risks beyond those of either network alone.", "Sean sees the same token symbol on two chains. He checks the bridge and destination before transferring.", "Why inspect a bridge's design?", "It adds verification and security assumptions", "It guarantees the token price", "It removes all network risks"],
    ],
  },
  {
    key: "nft", title: "NFTs: Ownership and Digital Assets",
    summary: "Understand non-fungible tokens, metadata, standards, marketplaces and risks.",
    sections: [
      ["Non-fungible tokens", "An NFT identifies a distinct token within a contract. Its identity includes the network, contract address and token ID. Different tokens can reference the same media.", "Sean finds two tokens with identical pictures. Mr. B checks their contract addresses and IDs.", "What identifies an NFT precisely?", "Network, contract and token ID", "The image alone", "The market price"],
      ["Token standards", "ERC-721 commonly represents individually identified tokens. ERC-1155 can represent multiple token types and quantities in one contract.", "Wendy compares a unique game badge with a stack of identical tickets.", "Which standard can track multiple units per token type?", "ERC-1155", "A wallet PIN", "A price chart"],
      ["Metadata and storage", "NFT metadata can include a name, description and media URI. A token may persist while a centralized metadata server disappears. Content-addressed storage still needs hosting.", "A collectible's picture stops loading. Sean checks its metadata URI and whether the content remains available.", "Does an on-chain token guarantee its image stays available?", "No", "Always", "Only when its price rises"],
      ["Rights and licenses", "Token ownership does not automatically transfer copyright. Rights to use an image depend on the license and applicable law.", "Sean buys a token depicting a dragon. He checks the license before printing it on merchandise.", "What determines permission to reproduce artwork?", "The applicable license and rights", "The token ID alone", "The wallet color"],
      ["Minting and trading", "Minting creates a token under a contract's rules. Marketplace transfers may involve network fees and approvals. Reported trading volume can be affected by wash trading.", "A collection shows impressive volume. Wendy checks independent sales and wallet activity.", "Why examine trading activity beyond volume?", "Volume may include wash trading", "Volume proves authenticity", "Fees never apply"],
      ["Approval safety", "An NFT marketplace may request approval to transfer tokens. Broad operator approvals can expose an entire collection if the operator is malicious.", "A fake mint asks Sean to approve an unknown operator. Mr. B tells him to inspect the permission.", "What can broad operator approval allow?", "Transfers of tokens in that collection", "Reading a private key automatically", "Changing Bitcoin supply"],
    ],
  },
  {
    key: "nodes", title: "Nodes: Inside the Network",
    summary: "Learn how full nodes, validators, peers and RPC providers keep networks usable.",
    sections: [
      ["What is a node?", "A node is software participating in a network. Depending on its role it can relay transactions, verify blocks or provide data to applications.", "Sean opens a wallet that queries a remote node. Mr. B explains that the wallet need not run a full node.", "Does every wallet run a full node?", "No", "Yes", "Only when prices rise"],
      ["Full nodes", "A full node independently verifies blocks and transactions against protocol rules. Some nodes prune older data after verification, while archival nodes retain more historical state.", "Wendy compares a pruned node with an archival service when requesting old state.", "What does a full node verify?", "Compliance with protocol rules", "Future market prices", "A user's legal identity"],
      ["Peers and propagation", "Peer-to-peer nodes exchange messages with connected peers. Transactions and blocks spread across the network as peers relay them.", "A newly broadcast transaction reaches several peers before a block producer includes it.", "How does a transaction spread between peers?", "Through message relay", "Through a price chart", "By revealing a private key"],
      ["Validators and miners", "Proof-of-stake validators participate in consensus by proposing or attesting under staking rules. Proof-of-work miners perform computation to propose blocks. Ordinary full nodes can verify independently.", "Mr. B asks Sean whether running a verifying node automatically earns staking rewards. It does not.", "Does running a full node automatically earn staking rewards?", "No", "Yes", "Only with a new wallet"],
      ["RPC services", "An RPC endpoint lets an application request network data or broadcast signed transactions to a node. A hosted provider may see requests or limit access.", "A wallet's balance fails to load when its RPC provider is unavailable. Wendy checks another trusted endpoint.", "What does an RPC endpoint provide?", "An interface to node services", "A private key backup", "A guaranteed transaction price"],
      ["Node trade-offs", "Running a node requires storage, bandwidth and maintenance. Independent verification can improve privacy and reduce reliance on providers, while hardware needs vary by network.", "Sean compares running his own node with using a hosted provider, considering privacy and maintenance.", "What can running your own node reduce?", "Reliance on hosted data providers", "All hardware costs", "Every network risk"],
    ],
  },
];

export async function seedWeb3Paths() {
  for (const path of paths) {
    const { rows: [existing] } = await db.query(
      "SELECT id FROM lessons WHERE path_key = $1 AND title = $2 LIMIT 1", [path.key, path.title]);
    if (existing) continue;
    const { rows: [last] } = await db.query("SELECT COALESCE(MAX(lesson_order), 0) AS n FROM lessons");
    const content = path.sections.map(([title, text, scene]) =>
      "## " + title + "\n" + text + "\n\n" + scene).join("\n\n");
    const { rows: [lesson] } = await db.query(
      "INSERT INTO lessons(category,title,summary,content,lesson_order,path_key) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",
      [path.title, path.title, path.summary, content, Number(last.n) + 1, path.key]);
    let order = 0;
    for (const [i, section] of path.sections.entries()) {
      const [title, text, scene, question, answer, wrong1, wrong2] = section;
      const others = path.sections.filter((_, index) => index !== i);
      const checks = [
        [question, answer, wrong1, wrong2],
        ["Which topic best explains this situation? " + scene, title, others[0][0], others[1][0]],
      ];
      for (const [prompt, correct, a, b] of checks) {
        const options = [a, b];
        const position = order % 3;
        options.splice(position, 0, correct);
        await db.query(
          "INSERT INTO quiz_questions(lesson_id,prompt,option_a,option_b,option_c,correct_option,explanation,question_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
          [lesson.id, prompt, ...options, "ABC"[position], text, ++order]);
      }
    }
  }
}
