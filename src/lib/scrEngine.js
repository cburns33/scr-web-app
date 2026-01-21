export const THRESHOLDS = {
  GREEN: 85,
  RED: 115,
};

export const STATUS_LEVELS = {
  COMPLIANCE: { label: "In Compliance", color: "text-green-600", bg: "bg-green-100", border: "border-green-500" },
  AT_RISK: { label: "At Risk", color: "text-yellow-600", bg: "bg-yellow-100", border: "border-yellow-500" },
  SANCTION: { label: "Sanction Risk", color: "text-red-600", bg: "bg-red-100", border: "border-red-500" },
};

export function calculateAmortization(fee, years) {
  const safeYears = Math.min(Math.max(years, 1), 5);
  return fee / safeYears;
}

export function calculateBookValue(fee, yearsSigned, yearsServed = 0) {
  const annualAmortization = calculateAmortization(fee, yearsSigned);
  const value = fee - (annualAmortization * yearsServed);
  return Math.max(0, value);
}

export function calculateSCR(financials, players) {
  const { baselineRevenue = 0, revenueAdjustment = 0 } = financials;

  let totalWages = 0;
  let totalAmortization = 0;
  let netTradingProfit = 0;

  players.forEach(player => {
    if (!player.sold) {
      totalWages += (player.weeklyWage || 0) * 52;
      const amort = calculateAmortization(player.transferFee || 0, player.contractYears || 5);
      totalAmortization += amort;
    }

    if (player.sold) {
      const bookValue = player.bookValue !== undefined 
        ? player.bookValue 
        : calculateBookValue(player.transferFee || 0, player.contractYears || 5, player.yearsServed || 2);

      const profit = (player.salePrice || 0) - bookValue;
      netTradingProfit += profit;
    }
  });

  const numerator = totalWages + totalAmortization;
  const denominator = baselineRevenue + revenueAdjustment + netTradingProfit;
  const ratio = denominator > 0 ? (numerator / denominator) * 100 : 0;

  let status = STATUS_LEVELS.COMPLIANCE;
  if (ratio > THRESHOLDS.RED) {
    status = STATUS_LEVELS.SANCTION;
  } else if (ratio > THRESHOLDS.GREEN) {
    status = STATUS_LEVELS.AT_RISK;
  }

  return {
    numerator,
    denominator,
    ratio,
    status,
    details: {
      totalWages,
      totalAmortization,
      baselineRevenue,
      revenueAdjustment,
      netTradingProfit
    }
  };
}
