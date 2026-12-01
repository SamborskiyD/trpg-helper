/**
 * Table II: Cash and Assets (Investigator Handbook p.57), 1920s column — the era of the standard
 * investigator sheet this app prints onto. Credit Rating decides spending level, cash and assets.
 */
export type Finances = { spendingLevel: string; cash: string; assets: string };

function dollars(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

export function financesForCreditRating(creditRating: number): Finances {
  if (creditRating >= 99) return { spendingLevel: dollars(5000), cash: dollars(50000), assets: "$5M+" };
  if (creditRating >= 90) {
    return { spendingLevel: dollars(250), cash: dollars(creditRating * 20), assets: dollars(creditRating * 2000) };
  }
  if (creditRating >= 50) {
    return { spendingLevel: dollars(50), cash: dollars(creditRating * 5), assets: dollars(creditRating * 500) };
  }
  if (creditRating >= 10) {
    return { spendingLevel: dollars(10), cash: dollars(creditRating * 2), assets: dollars(creditRating * 50) };
  }
  if (creditRating >= 1) {
    return { spendingLevel: dollars(2), cash: dollars(creditRating), assets: dollars(creditRating * 10) };
  }
  return { spendingLevel: "$0.50", cash: "$0.50", assets: "None" };
}
