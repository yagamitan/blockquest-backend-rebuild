import db from "#db/client";

const content = `## Meet the wallet exhibit
Wendy, a security-minded explorer, meets Sean and Mr. B at the wallet exhibit. Sean assumes a wallet holds coins like a backpack holds snacks. Wendy explains that assets are recorded on a blockchain; a wallet helps manage the keys used to authorize transactions.

Different wallets can show the same address and its network activity when they have the appropriate keys. The interface is only one part of the system. Losing a phone does not necessarily mean losing access, but losing every usable backup can.

## Public addresses and private keys
A public address can be shared to receive an asset on the correct network. A private key is secret information used to sign transactions. A valid signature demonstrates authorization without publishing the private key itself.

An address is not a password. Check the network and destination carefully before sending. A transaction sent to an incorrect address may be difficult or impossible to recover.

## Recovery phrases
Some wallets generate a recovery phrase that can restore access to keys. Anyone who obtains it may be able to control the associated assets. Never paste it into a chat, website, or support form.

Keep a secure offline backup according to the wallet's instructions. Avoid cloud photos and screenshots. Different wallet designs have different recovery methods, so verify the backup process before relying on it.

## Hot and cold wallets
A hot wallet uses an internet-connected environment, such as a browser extension or mobile app. It is convenient for regular interactions but exposes the device to online threats.

Cold storage keeps signing keys offline. A hardware wallet can sign on a dedicated device while a connected app broadcasts the signed transaction. Device safety, backup storage, and checking the destination still matter.

## Custodial and self-custody
With a custodial service, the provider controls the keys on your behalf. With self-custody, you control the keys and take responsibility for recovery and security.

An exchange account password is not the same as a blockchain private key. A service may restrict withdrawals or be unavailable. Self-custody also carries risks if a backup is lost or stolen.

## Networks and fees
An asset can exist on multiple networks. Before receiving or sending, confirm that the wallet and destination support the same network and asset. A familiar-looking address alone does not prove compatibility.

Network fees pay for processing transactions. On Ethereum, gas measures computational work and the fee depends on gas used and its price. A failed transaction can still consume gas.

## Spot the scam
A fake support account may demand a recovery phrase or promise to unlock a blocked transfer. Legitimate support does not need your private key or recovery phrase. Stop and verify the official channel independently.

A malicious approval can grant a smart contract permission to spend tokens. Read what you are approving, check the site and contract, and avoid signing requests you do not understand.

## Final security check
Sean wants to send a small test transfer. Wendy asks him to verify the network, destination, amount, and estimated fee on the signing device. Mr. B reminds him that a test does not make an untrusted recipient safe.

If a recovery phrase is exposed, treat the wallet as compromised and follow trusted wallet-specific recovery guidance. Never share the phrase with someone offering to recover your funds.`;

const questions = [
  ["What does a self-custody wallet primarily manage?", "Physical coins", "Keys used to authorize transactions", "Bank passwords", "B", "Assets are recorded on the network; keys authorize transactions."],
  ["What can you share to receive funds on a supported network?", "A public address", "A private key", "A recovery phrase", "A", "A public address can be shared after checking the network."],
  ["A support agent asks for your recovery phrase. What should you do?", "Send half of it", "Upload a screenshot", "Refuse and verify the official channel", "C", "A recovery phrase can grant control of the wallet."],
  ["What is a feature of cold storage?", "Keys are kept offline", "Fees are always zero", "No backup is needed", "A", "Cold storage keeps signing keys offline."],
  ["Who controls keys in a custodial account?", "Every network user", "The service provider", "The browser only", "B", "A custodian controls keys on behalf of customers."],
  ["Before sending an asset, what should you check?", "Only the address color", "The coin price alone", "Network and destination compatibility", "C", "An incompatible network can cause loss of access to funds."],
  ["What does Ethereum gas measure?", "Computational work", "Token supply", "Wallet age", "A", "Gas measures the work required to execute transactions."],
  ["A wallet approval asks to spend tokens. What is safest?", "Approve every request", "Check the contract and requested permission", "Share the key first", "B", "An approval may allow a contract to spend tokens."],
  ["Your phone is lost but a secure recovery backup exists. What is possible?", "The blockchain deletes the assets", "A stranger can reverse the transfer", "A compatible wallet may restore access", "C", "Recovery depends on the wallet and backup format."],
  ["A transaction fails on Ethereum. Can it still cost gas?", "Yes", "Never", "Only if the wallet is custodial", "A", "Execution can consume gas even when the transaction fails."],
];

export async function seedWalletLesson() {
  const { rows: [lesson] } = await db.query(`
    INSERT INTO lessons (category, title, summary, content, lesson_order)
    VALUES ($1, $2, $3, $4, 3)
    ON CONFLICT (lesson_order) DO UPDATE SET category = EXCLUDED.category,
      title = EXCLUDED.title, summary = EXCLUDED.summary, content = EXCLUDED.content
    RETURNING id
  `, ["Wallets & Safety", "Wallets, Keys & Safety", "Meet Wendy and learn how to protect access to crypto assets.", content]);
  for (const [index, q] of questions.entries()) {
    await db.query(`
      INSERT INTO quiz_questions (lesson_id, prompt, option_a, option_b, option_c, correct_option, explanation, question_order)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      ON CONFLICT (lesson_id, question_order) DO UPDATE SET prompt = EXCLUDED.prompt,
        option_a = EXCLUDED.option_a, option_b = EXCLUDED.option_b, option_c = EXCLUDED.option_c,
        correct_option = EXCLUDED.correct_option, explanation = EXCLUDED.explanation
    `, [lesson.id, ...q, index + 1]);
  }
}
