import db from "#db/client";

const content = `## Welcome to the tokenomics observatory
Sean sees a coin priced at $100 and another at $2. Mr. B asks how many units exist before comparing their markets. A higher unit price alone does not tell us which asset has the larger market capitalization.

Tokenomics studies how a token's supply, distribution, and incentives work. These features can influence how participants respond to demand, although they cannot predict a price with certainty.

## Circulating supply
Circulating supply estimates the units available in the market. Some tokens may be locked, reserved, or otherwise unavailable. Data providers can use different methods to estimate this figure.

If 10 million tokens circulate at $2 each, the estimated market cap is $20 million. The calculation uses the current price and circulating supply.

## Total and maximum supply
Total supply generally means units already created, minus units permanently burned. Maximum supply is the upper limit defined by a protocol when such a limit exists.

A token can have 50 million total units, 10 million circulating units, and a maximum of 100 million. Some networks have no fixed maximum. Always check how the project defines and reports supply.

## Fully diluted valuation
Fully diluted valuation, or FDV, estimates valuation at the current price using a broader supply figure, often maximum or total supply. Providers may use different conventions.

At $2 and a maximum supply of 100 million, an FDV based on maximum supply is $200 million. That is a hypothetical valuation at today's price. It does not mean $200 million was invested.

## Unlocks and dilution
An unlock can make previously restricted tokens available. If demand stays the same while more units become available for sale, price may face downward pressure. The actual effect depends on expectations, liquidity, and demand.

Suppose circulating supply rises from 10 million to 12 million. That is a 20% increase. An announced unlock may already be reflected in market prices, and holders may choose not to sell.

## Market cap and liquidity
Market cap multiplies a reference price by circulating supply. It does not measure how much cash could be withdrawn at that price.

Liquidity describes how easily an asset can trade without moving its price substantially. A large market cap can coexist with thin order books. Large orders may experience slippage.

## Distribution and incentives
Look at who holds the supply and when allocations unlock. Concentrated ownership can create risks if a few holders sell. Rewards and emissions can also change circulating supply over time.

Compare the release schedule, how validators or users earn rewards, and whether there are burning mechanisms. A burn reduces supply only when units are actually removed under the stated rules.

## Compare the clues
Wendy compares Token A at $5 with 2 million circulating units and Token B at $1 with 30 million circulating units. A has a $10 million market cap and B has a $30 million market cap.

Use the same source and timestamp when comparing figures. Check supply definitions, liquidity, and unlock schedules before drawing conclusions. These calculations are learning tools and do not guarantee future returns.`;

const questions = [
  ["A token costs $2 and has 10 million circulating units. What is its market cap?", "$5 million", "$20 million", "$100 million", "B", "Market cap is price multiplied by circulating supply."],
  ["Which supply is generally used for market cap?", "Circulating supply", "Maximum supply", "All future emissions", "A", "Market cap uses circulating supply."],
  ["Token A costs $5 with 2 million circulating units. Token B costs $1 with 30 million. Which has the larger market cap?", "A", "They are equal", "B", "C", "A is $10 million and B is $30 million."],
  ["What does maximum supply describe when a cap exists?", "Current trading volume", "The protocol's upper supply limit", "The number of holders", "B", "Maximum supply is the upper limit defined by the protocol."],
  ["A token is $2 with a maximum supply of 100 million. What is its max-supply FDV?", "$200 million", "$50 million", "$20 million", "A", "Multiply price by the maximum supply for this FDV convention."],
  ["Circulating supply grows from 10 million to 12 million. What is the increase?", "2%", "12%", "20%", "C", "The increase is 2 million divided by the original 10 million."],
  ["Does an unlock guarantee a price decrease?", "Yes", "No, demand and expectations also matter", "Only if market cap is high", "B", "Price depends on supply, demand, liquidity, and expectations."],
  ["What does liquidity help describe?", "How easily an asset can trade", "The age of a network", "The number of private keys", "A", "Thin liquidity can cause slippage."],
  ["Does a $30 million market cap mean $30 million was invested?", "Always", "Only for Bitcoin", "No", "C", "Market cap is a calculation based on price and supply."],
  ["What should you check when comparing token supply data?", "Only the logo", "Definitions and timestamps", "Only the highest price", "B", "Providers may use different definitions and update times."],
];

export async function seedTokenomicsLesson() {
  const { rows: [lesson] } = await db.query(`
    INSERT INTO lessons (category, title, summary, content, lesson_order)
    VALUES ($1, $2, $3, $4, 4)
    ON CONFLICT (lesson_order) DO UPDATE SET category = EXCLUDED.category,
      title = EXCLUDED.title, summary = EXCLUDED.summary, content = EXCLUDED.content
    RETURNING id
  `, ["Tokenomics", "Market Cap & Token Supply", "Explore supply, valuation, unlocks, and liquidity with the crew.", content]);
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
