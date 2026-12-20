import db from "#db/client";
const additions={
 5:[
 "A miner first selects valid transactions and constructs a candidate block. A successful proof gives the miner a chance to publish it, but other nodes still verify every rule.",
 "A hash is not a reversible description of its input. Imagine changing one character in a message and getting an entirely different fingerprint; a miner searches for an output in the allowed range.",
 "Bitcoin adjusts its target every 2,016 blocks. The adjustment uses elapsed time, so a sudden change in computing power does not immediately change the target.",
 "A miner can collect the permitted subsidy and fees from included transactions. If a candidate claims too much, validating nodes reject it even when the proof is valid.",
 "Suppose a merchant sees a transaction in the latest block. Each additional accepted block adds depth, but the appropriate waiting period depends on the merchant's risk tolerance.",
 "Mining pools coordinate work and distribute rewards according to their arrangements. A pool can concentrate block construction even when many independent participants contribute computing power."
 ],
 9:[
 "Consider spending an output worth 0.02 BTC to pay 0.01 BTC. After fees, the remaining value can return to the sender as change in a new output.",
 "A fee rate is often quoted in satoshis per virtual byte. A transaction with more inputs may be larger and cost more at the same fee rate.",
 "Different nodes can have different mempool policies. A transaction seen by one explorer may not be visible to every miner.",
 "If two valid blocks arrive close together, some nodes may temporarily follow different tips. Later work can cause a node to switch to the chain with more accumulated proof of work.",
 "As subsidy falls, fee revenue and operating costs become important to miners. A profitable miner today cannot assume the same conditions will continue."
 ],
 6:[
 "A contract can expose functions for reading or changing its state. Reading public state through a node usually does not require submitting a paid transaction.",
 "A successful call can update storage and emit logs. A reverted call rolls back its state changes, so an application should check the receipt status.",
 "Gas used and the effective gas price determine the execution fee. A wallet's estimate can change when network demand changes.",
 "Validators propose or attest under the protocol's rules. Some violations can lead to penalties or slashing, which makes staking different from simply holding ETH.",
 "An approval names a spender and an allowance. A later transfer can use that allowance, so review the spender's address and the amount.",
 "A rollup can reduce costs by batching activity. Its data availability, proof system and bridge design remain important parts of the security model."
 ],
 10:[
 "An interface is a description of available functions, not a guarantee about the code behind an address. Verify the official contract address before interpreting a friendly button label.",
 "An allowance of 100 tokens permits up to that amount under the token's rules. Reducing or revoking it may require another transaction and a fee.",
 "A swap with a minimum output can revert if the expected result is no longer available. Review the receipt and gas cost before attempting another trade.",
 "Upgradeable contracts may give administrators special powers. Review who controls upgrades and whether changes are delayed or visible.",
 "A bridge may require waiting for a proof or challenge period. A transfer's source confirmation and its availability on the destination can occur at different times."
 ],
 3:[
 "A wallet may derive multiple addresses from a backup. The address is a destination for receiving assets, while the private key is used to authorize signatures.",
 "For a simple transfer, the sender signs a transaction with a private key. The network can verify the signature without learning the key itself.",
 "A recovery phrase can restore a compatible wallet's keys. Store the backup securely offline and never paste it into a support form.",
 "A hot wallet is connected to an online environment and convenient for frequent use. Cold storage reduces online exposure but still requires careful backup and transaction review.",
 "A custodial service manages keys for customers. Self-custody gives the user more direct control and makes secure recovery planning their responsibility.",
 "A network fee and a service withdrawal fee can be separate. Check that the receiving wallet supports the specific asset and network.",
 "Fake support accounts often create urgency. Open the official website independently and never share a recovery phrase with someone claiming to help.",
 "Before approving a transfer, verify the destination, network, amount and fee. A small test can reduce some risks but cannot guarantee a later transaction is safe."
 ],
 11:[
 "A recovery plan should be tested according to the wallet vendor's trusted guidance without exposing secrets to an online form. Keep backups in a secure location.",
 "The same address format can be used by different networks. Confirm the receiving service supports the exact network and token contract.",
 "A hardware wallet can display transaction details independently. If its display disagrees with the computer, stop and investigate.",
 "A phishing link may copy a legitimate domain with a small spelling change. Navigate to a known official address instead of trusting the message.",
 "When keys are exposed, changing a website password does not invalidate them. Follow trusted wallet-specific guidance to secure remaining assets with fresh keys."
 ],
 4:[
 "Token supply figures describe different quantities. The circulating estimate can change as tokens move out of restricted allocations.",
 "At a price of $2 and 10 million circulating tokens, the simple market cap is $20 million. It is an estimate based on the latest price.",
 "Total supply generally excludes provably burned units, while maximum supply refers to an intended upper bound when one exists. Some assets have no fixed maximum.",
 "FDV applies a price to a fully diluted supply assumption. Compare that assumption with circulating supply before interpreting a valuation gap.",
 "An unlock can increase tradable supply without forcing a sale. Demand, market expectations and the size of the unlock all influence price.",
 "A market cap of $100 million does not mean $100 million can be sold at the quoted price. Thin order books can produce large price impact.",
 "Allocation matters because team, investor and community schedules can differ. Read the distribution and vesting terms alongside the headline supply.",
 "Compare price, circulating supply and market depth together. A high FDV with a small circulating share may warrant closer attention to future unlocks."
 ],
 12:[
 "For a token priced at $3 with 20 million circulating units, market cap is $60 million. A changed price updates the estimate immediately.",
 "If the same token has a 100 million maximum supply, the example FDV is $300 million. This estimate assumes the current price applies to all units.",
 "A vesting schedule can release tokens in batches or gradually. Check the size relative to current circulating supply and avoid assuming a fixed price response.",
 "Issuing one million and burning 400,000 creates a net increase of 600,000 units under those assumptions. Check whether the burned units were circulating.",
 "A market with high reported volume may still have little depth at a particular price. Estimate the price impact of the order size you are studying."
 ],
 7:[
 "An order book lists bids and asks. The best bid and ask are the highest buying price and lowest selling price currently displayed.",
 "A candle summarizes one interval using open, high, low and close. Its body connects open and close, while its wicks reach the extremes.",
 "A five-minute rise can occur inside a falling daily trend. Compare time frames and remember that historical patterns can fail.",
 "Volume measures activity over a period, while liquidity describes execution conditions. A large order can move a shallow market even when yesterday's volume was high.",
 "A market order seeks available prices and a limit order sets a price boundary. Neither guarantees the exact result shown on a chart.",
 "Leverage magnifies exposure relative to collateral. At five times exposure, a four percent adverse move is roughly twenty percent of collateral before fees."
 ],
 13:[
 "A limit buy below the best ask may wait for a seller. A market buy can execute across several ask levels, creating slippage.",
 "A $200 position falling five percent loses about $10 before fees. Position sizing helps relate a potential loss to the amount of capital available.",
 "With $100 collateral and $500 exposure, a four percent adverse move loses about $20 before costs. Maintenance margin and liquidation rules vary by venue.",
 "Perpetual contracts commonly use funding to help align their price with spot markets. Funding can change and may be paid or received depending on the position.",
 "A strategy tuned repeatedly to one historical sample may fit noise. Test on unseen data and include plausible fees and slippage."
 ],
 8:[
 "Each network has its own transaction rules and state. A token symbol alone cannot establish that a destination supports the intended asset.",
 "Solana can execute transactions in parallel when their account access does not conflict. Performance also depends on hardware, workload and network conditions.",
 "Avalanche supports distinct network deployments with their own validator and execution arrangements. Check the actual chain identifier and supported tooling.",
 "A rollup may publish data or proofs to its base layer. Withdrawal timing and security assumptions depend on the specific design.",
 "Compare a network across several dimensions, including security, fees, developer tooling and liquidity. No single metric establishes a universal winner."
 ],
 14:[
 "Some bridges lock an asset on one chain and issue a representation elsewhere. The bridge's verification and custody model affect the risks.",
 "A wrapped token can depend on redemption or a custodian. Its ticker may resemble a native asset while its risks differ.",
 "A cross-chain transfer can involve source fees, bridge fees and destination fees. Estimate the full route before comparing alternatives.",
 "Finality varies by network and application. A destination may wait for additional confirmations before crediting a deposit.",
 "Verify the asset contract, destination network and official bridge documentation. A familiar logo alone cannot validate a link."
 ]
};
export async function enrichStories(){
 for(const [order,notes] of Object.entries(additions)){
  const {rows:[lesson]}=await db.query("SELECT id,content FROM lessons WHERE lesson_order=$1",[order]);
  if(!lesson)continue;
  const sections=lesson.content.split("\n## ");
  if(sections.length!==notes.length)continue;
  let changed=false;
  for(let i=0;i<sections.length;i++){
   if(!sections[i].includes(notes[i])){sections[i]+="\n\n"+notes[i];changed=true;}
  }
  if(changed)await db.query("UPDATE lessons SET content=$1 WHERE id=$2",[sections.join("\n## "),lesson.id]);
 }
}
