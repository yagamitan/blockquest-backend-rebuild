## Confirmations and finality

A transaction can be submitted, included in a block, and later considered final under the network's rules. These are different stages. A wallet's “submitted” message usually means it sent the request, not that every participant has accepted it.

On Bitcoin, people often count confirmations as more blocks build on the block containing a transaction. A short competing history can sometimes replace a recent block. More confirmations generally reduce that risk, but the amount of confidence needed depends on the situation.

Ethereum proof of stake has explicit finality mechanisms. A block can be included before it is finalized. Other networks use different definitions, so check the network's own status rather than assuming every “confirmed” label means exactly the same thing.

**Field clue:** Ask which stage the transaction has reached and what the network means by finality.

## How networks agree

Consensus is the process participants use to agree on an accepted history. Nodes independently check rules; block producers propose blocks. A proposed block is useful only if the network accepts it under those rules.

Bitcoin's proof of work uses computational work to make block production costly. Ethereum's proof of stake uses validators who commit ETH and participate under protocol rules. Misbehavior can lead to penalties. Neither system makes invalid transactions valid.

Imagine two valid blocks proposed close together. Participants need rules for choosing which history to follow. The details differ between networks, and agreement may take time.

**Field clue:** Consensus coordinates agreement on history. Validation checks whether a proposed change follows the rules.

## Why network fees change

Processing transactions uses limited network resources. When demand for block space rises, users may compete to have transactions included. A higher fee can help under some fee markets, but it does not guarantee immediate inclusion.

On Ethereum, gas measures computational work. The fee depends on gas used and the price per unit of gas, with fee rules set by the protocol. A complex smart-contract action can use more gas than a simple ETH transfer.

A wallet may estimate a fee before signing. Estimates can change, and a failed on-chain transaction can still consume gas. Review the network, destination, and estimated cost before approving anything.

**Field clue:** Gas measures work; the fee is the cost of that work under the network's pricing rules.

## Reading a block explorer

A block explorer is an interface for viewing network data. A transaction identifier can help you find a transaction's status, block, timestamp, and fee. The exact fields depend on the network and explorer.

Check that the explorer matches the network you used. An address or transaction that looks familiar on one network may have a different context on another. Use a trusted explorer and never enter a private key or recovery phrase to view public records.

If an explorer shows a successful transfer, that tells you what the network recorded. It does not prove the recipient is trustworthy or that a promised product will arrive.

**Field clue:** A transaction hash is a lookup reference, not a password or proof of a seller's honesty.

## Final case: follow the transaction

Sean sends a small test transaction. His wallet says “submitted,” but the explorer shows it is still pending. Mr. B asks him to identify the stage before declaring victory.

Sean checks the correct network and transaction identifier. Once the transaction appears in a block, he checks the network's confirmation or finality status. He also checks the destination and fee. If the status is failed, he investigates the reason before retrying.

Nori points out that a successful record cannot verify an off-chain promise. The team keeps the technical result separate from the claim that motivated the transfer.

**Quest takeaway:** Follow the request from submission through validation, inclusion and finality. Check the network's rules and the evidence at each stage.
