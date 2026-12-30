export const INSTITUTION_NAME = 'Kilele Microfinance';
export const INSTITUTION_TAGLINE = 'Regulated Deposit-Taking Microfinance · Kenya';

export const INSTITUTIONAL_BASELINE = {
  coreCapital: 180.0, // Tier 1 Core Capital (KES M)
  totalDeposits: 650.0, // Total Customer Deposits (KES M)
  initialLiquidAssets: 165.0, // Cash & Liquid Assets (T-Bills + Bank Balances, KES M)
  existingLoanBook: 620.0, // Existing Performing Loan Book (KES M)
  costOfFundsPct: 8.5, // Deposit & Wholesale Interest Rate (% p.a.)
  monthlyOpEx: 14.5, // Staff, Branches, M-Pesa API/SMS fees (KES M)
  baselineDefaultRatePct: 4.5, // Baseline Expected Default Rate / PD (%)
  lgd: 0.5, // Loss Given Default (50%)
  cashDrawdownFactor: 0.65, // 65% of new disbursements draw down cash reserves
  digitalParThresholdPct: 60.0, // Digital share above 60% raises default sensitivity
  digitalParSlope: 0.015, // 0.015 * max(0, digitalShare - 0.60)
  liquidAssetRiskWeight: 0.2, // 20% RWA weight on liquid assets
  loanBookRiskWeight: 1.0, // 100% RWA weight on loan book
} as const;

export interface OperationalInputs {
  newDisbursements: number; // KES M (20 - 150, default 65, step 5)
  lendingYieldPct: number; // % p.a. (14 - 28, default 20.5, step 0.5)
  digitalSharePct: number; // % via M-Pesa (10 - 90, default 55, step 5)
  singleBorrowerMax: number; // KES M (1.0 - 15.0, default 4.5, step 0.5)
  parStressShockPct: number; // % incremental shock (0 - 10, default 1.5, step 0.5)
}

export interface RegulatoryGuardrails {
  minLiquidityRatioPct: number; // default 20.0
  minCarPct: number; // default 10.0
  maxParPct: number; // default 8.0
  maxSingleBorrowerPct: number; // default 5.0
}

export interface MfiScenarioInputs {
  levers: OperationalInputs;
  guardrails: RegulatoryGuardrails;
}

export const DEFAULT_MFI_INPUTS: MfiScenarioInputs = {
  levers: {
    newDisbursements: 65,
    lendingYieldPct: 20.5,
    digitalSharePct: 55,
    singleBorrowerMax: 4.5,
    parStressShockPct: 1.5,
  },
  guardrails: {
    minLiquidityRatioPct: 20.0,
    minCarPct: 10.0,
    maxParPct: 8.0,
    maxSingleBorrowerPct: 5.0,
  },
};

export interface GuardrailBreach {
  key: 'liquidity' | 'car' | 'par' | 'concentration';
  label: string;
  actual: number;
  threshold: number;
  operator: 'min' | 'max';
  message: string;
  remediation: string;
}

export interface RegulatoryMetricComparison {
  key: 'liquidity' | 'car' | 'par' | 'concentration';
  label: string;
  shortLabel: string;
  actualPct: number;
  thresholdPct: number;
  operator: 'min' | 'max';
  bufferPp: number; // positive = safe margin, negative = breach
  passes: boolean;
}

export interface WaterfallStep {
  name: string;
  shortName: string;
  amount: number; // signed KES M impact
  range: [number, number]; // [low, high] for Recharts floating bar
  kind: 'income' | 'cost' | 'surplus' | 'deficit';
  description: string;
}

export interface MfiSuggestedFix {
  levers: OperationalInputs;
  summary: string;
}

export interface MfiForecastResult {
  inputs: MfiScenarioInputs;
  balanceSheet: {
    totalLoanBook: number;
    remainingLiquidAssets: number;
    digitalParSurchargePct: number;
    adjustedParPct: number;
    expectedCreditLossProvision: number;
    adjustedCoreCapital: number;
    rwa: number;
    liquidityRatioPct: number;
    carPct: number;
    singleBorrowerConcentrationPct: number;
  };
  incomeStatement: {
    monthlyInterestIncome: number;
    monthlyCostOfFunds: number;
    monthlyOpEx: number;
    monthlyProvisionCharge: number;
    monthlyNetSurplus: number;
    annualizedRoaPct: number;
    netInterestMarginPct: number;
  };
  comparisons: RegulatoryMetricComparison[];
  breaches: GuardrailBreach[];
  passesAll: boolean;
  suggestedFix: MfiSuggestedFix | null;
  waterfall: WaterfallStep[];
}

export function calculateMfiForecast(inputs: MfiScenarioInputs): MfiForecastResult {
  const { levers, guardrails } = inputs;
  const b = INSTITUTIONAL_BASELINE;

  const digitalShare = levers.digitalSharePct / 100;
  const digitalParSurchargePct =
    b.digitalParSlope * Math.max(0, digitalShare - b.digitalParThresholdPct / 100) * 100;

  const totalLoanBook = b.existingLoanBook + levers.newDisbursements;
  const adjustedParPct =
    b.baselineDefaultRatePct + levers.parStressShockPct + digitalParSurchargePct;
  const adjustedParDecimal = adjustedParPct / 100;

  const expectedCreditLossProvision = totalLoanBook * adjustedParDecimal * b.lgd;

  const remainingLiquidAssets =
    b.initialLiquidAssets - levers.newDisbursements * b.cashDrawdownFactor;

  const liquidityRatioPct = (remainingLiquidAssets / b.totalDeposits) * 100;
  const adjustedCoreCapital = b.coreCapital - expectedCreditLossProvision;
  const rwa = totalLoanBook * b.loanBookRiskWeight + remainingLiquidAssets * b.liquidAssetRiskWeight;
  const carPct = rwa > 0 ? (adjustedCoreCapital / rwa) * 100 : 0;
  const singleBorrowerConcentrationPct = (levers.singleBorrowerMax / b.coreCapital) * 100;

  // Monthly P&L (KES Millions)
  const monthlyInterestIncome = (totalLoanBook * (levers.lendingYieldPct / 100)) / 12;
  const monthlyCostOfFunds = (b.totalDeposits * (b.costOfFundsPct / 100)) / 12;
  const monthlyOpEx = b.monthlyOpEx;
  const monthlyProvisionCharge = expectedCreditLossProvision / 12;
  const monthlyNetSurplus =
    monthlyInterestIncome - monthlyCostOfFunds - monthlyOpEx - monthlyProvisionCharge;

  const totalAssets = totalLoanBook + Math.max(0, remainingLiquidAssets);
  const annualizedRoaPct = totalAssets > 0 ? ((monthlyNetSurplus * 12) / totalAssets) * 100 : 0;
  const netInterestMarginPct =
    totalLoanBook > 0
      ? (((monthlyInterestIncome - monthlyCostOfFunds) * 12) / totalLoanBook) * 100
      : 0;

  // Guardrail checks
  const passesLiquidity = liquidityRatioPct >= guardrails.minLiquidityRatioPct;
  const passesCar = carPct >= guardrails.minCarPct;
  const passesPar = adjustedParPct <= guardrails.maxParPct;
  const passesConcentration =
    singleBorrowerConcentrationPct <= guardrails.maxSingleBorrowerPct;

  const comparisons: RegulatoryMetricComparison[] = [
    {
      key: 'liquidity',
      label: 'Statutory Liquidity Ratio',
      shortLabel: 'Liquidity',
      actualPct: liquidityRatioPct,
      thresholdPct: guardrails.minLiquidityRatioPct,
      operator: 'min',
      bufferPp: liquidityRatioPct - guardrails.minLiquidityRatioPct,
      passes: passesLiquidity,
    },
    {
      key: 'car',
      label: 'Capital Adequacy (CAR)',
      shortLabel: 'CAR',
      actualPct: carPct,
      thresholdPct: guardrails.minCarPct,
      operator: 'min',
      bufferPp: carPct - guardrails.minCarPct,
      passes: passesCar,
    },
    {
      key: 'par',
      label: 'Portfolio at Risk (PAR > 30)',
      shortLabel: 'PAR > 30d',
      actualPct: adjustedParPct,
      thresholdPct: guardrails.maxParPct,
      operator: 'max',
      bufferPp: guardrails.maxParPct - adjustedParPct,
      passes: passesPar,
    },
    {
      key: 'concentration',
      label: 'Single-Borrower Concentration',
      shortLabel: 'Single Borrower',
      actualPct: singleBorrowerConcentrationPct,
      thresholdPct: guardrails.maxSingleBorrowerPct,
      operator: 'max',
      bufferPp: guardrails.maxSingleBorrowerPct - singleBorrowerConcentrationPct,
      passes: passesConcentration,
    },
  ];

  const breaches: GuardrailBreach[] = [];

  if (!passesLiquidity) {
    const requiredLiquid = (guardrails.minLiquidityRatioPct / 100) * b.totalDeposits;
    const shortfall = requiredLiquid - remainingLiquidAssets;
    const maxSafeDisburse = Math.max(
      0,
      Math.floor((b.initialLiquidAssets - requiredLiquid) / b.cashDrawdownFactor / 5) * 5
    );
    breaches.push({
      key: 'liquidity',
      label: 'Liquidity Breach',
      actual: liquidityRatioPct,
      threshold: guardrails.minLiquidityRatioPct,
      operator: 'min',
      message: `Liquidity Breach: ${liquidityRatioPct.toFixed(1)}% is below the ${guardrails.minLiquidityRatioPct.toFixed(1)}% statutory floor (KES ${shortfall.toFixed(1)}M cash shortfall) — reduce monthly disbursements to ≤ KES ${maxSafeDisburse}M or mobilize deposits.`,
      remediation: `Reduce monthly disbursements to KES ${Math.max(20, maxSafeDisburse)}M`,
    });
  }

  if (!passesCar) {
    breaches.push({
      key: 'car',
      label: 'Capital Adequacy Breach',
      actual: carPct,
      threshold: guardrails.minCarPct,
      operator: 'min',
      message: `CAR Breach: ${carPct.toFixed(1)}% is below the ${guardrails.minCarPct.toFixed(1)}% minimum core capital ratio — curtail loan growth, curb PAR provisions, or inject Tier 1 capital.`,
      remediation: 'Lower new disbursements and PAR stress exposure',
    });
  }

  if (!passesPar) {
    breaches.push({
      key: 'par',
      label: 'Credit Risk / PAR Breach',
      actual: adjustedParPct,
      threshold: guardrails.maxParPct,
      operator: 'max',
      message: `PAR > 30d Breach: ${adjustedParPct.toFixed(2)}% exceeds the ${guardrails.maxParPct.toFixed(1)}% ceiling — tighten credit scoring, cap M-Pesa digital share near 60%, or reduce stress exposure.`,
      remediation: 'Bring digital share down toward 60% or lower stress shock',
    });
  }

  if (!passesConcentration) {
    const maxSafeExposure = (guardrails.maxSingleBorrowerPct / 100) * b.coreCapital;
    breaches.push({
      key: 'concentration',
      label: 'Concentration Breach',
      actual: singleBorrowerConcentrationPct,
      threshold: guardrails.maxSingleBorrowerPct,
      operator: 'max',
      message: `Single-Borrower Breach: ${singleBorrowerConcentrationPct.toFixed(2)}% of Core Capital exceeds the ${guardrails.maxSingleBorrowerPct.toFixed(1)}% ceiling — reduce max borrower limit to ≤ KES ${maxSafeExposure.toFixed(1)}M.`,
      remediation: `Cap single-borrower limit at KES ${maxSafeExposure.toFixed(1)}M`,
    });
  }

  const passesAll = breaches.length === 0;

  // Deterministic Suggested Fix (only modifies controllable operational levers)
  let suggestedFix: MfiSuggestedFix | null = null;
  if (!passesAll) {
    const candidateLevers: OperationalInputs = { ...levers };
    const actions: string[] = [];

    // 1. Liquidity: step down disbursements in 5M steps
    const requiredLiquid = (guardrails.minLiquidityRatioPct / 100) * b.totalDeposits;
    while (
      b.initialLiquidAssets - candidateLevers.newDisbursements * b.cashDrawdownFactor <
        requiredLiquid &&
      candidateLevers.newDisbursements > 20
    ) {
      candidateLevers.newDisbursements = Math.max(20, candidateLevers.newDisbursements - 5);
    }
    if (candidateLevers.newDisbursements !== levers.newDisbursements) {
      actions.push(
        `lower disbursements from KES ${levers.newDisbursements}M to KES ${candidateLevers.newDisbursements}M`
      );
    }

    // 2. Single-borrower concentration
    const maxExposure =
      Math.floor(((guardrails.maxSingleBorrowerPct / 100) * b.coreCapital) * 2) / 2;
    if (candidateLevers.singleBorrowerMax > maxExposure && maxExposure >= 1.0) {
      candidateLevers.singleBorrowerMax = maxExposure;
      actions.push(
        `cap single-borrower limit at KES ${candidateLevers.singleBorrowerMax.toFixed(1)}M`
      );
    }

    // 3. PAR ceiling: first ease digital share down toward 60%, then note stress shock cap if still breached
    const calcPar = (l: OperationalInputs) =>
      b.baselineDefaultRatePct +
      l.parStressShockPct +
      b.digitalParSlope * Math.max(0, l.digitalSharePct / 100 - 0.6) * 100;

    if (calcPar(candidateLevers) > guardrails.maxParPct) {
      if (candidateLevers.digitalSharePct > 60) {
        while (
          candidateLevers.digitalSharePct > 60 &&
          calcPar(candidateLevers) > guardrails.maxParPct
        ) {
          candidateLevers.digitalSharePct -= 5;
        }
        actions.push(`pull digital loan share to ${candidateLevers.digitalSharePct}%`);
      }
      if (calcPar(candidateLevers) > guardrails.maxParPct) {
        const neededShock = Math.max(
          0,
          Math.floor(
            (guardrails.maxParPct -
              b.baselineDefaultRatePct -
              b.digitalParSlope * Math.max(0, candidateLevers.digitalSharePct / 100 - 0.6) * 100) *
              2
          ) / 2
        );
        if (neededShock < candidateLevers.parStressShockPct) {
          candidateLevers.parStressShockPct = neededShock;
          actions.push(`mitigate PAR stress shock to +${neededShock.toFixed(1)}%`);
        }
      }
    }

    // Re-check CAR & verify fix actually passes all guardrails
    const check = (l: OperationalInputs) => {
      const book = b.existingLoanBook + l.newDisbursements;
      const par =
        b.baselineDefaultRatePct +
        l.parStressShockPct +
        b.digitalParSlope * Math.max(0, l.digitalSharePct / 100 - 0.6) * 100;
      const ecl = book * (par / 100) * b.lgd;
      const liq = b.initialLiquidAssets - l.newDisbursements * b.cashDrawdownFactor;
      const cap = b.coreCapital - ecl;
      const rwaVal = book * b.loanBookRiskWeight + liq * b.liquidAssetRiskWeight;
      return (
        (liq / b.totalDeposits) * 100 >= guardrails.minLiquidityRatioPct &&
        (cap / rwaVal) * 100 >= guardrails.minCarPct &&
        par <= guardrails.maxParPct &&
        (l.singleBorrowerMax / b.coreCapital) * 100 <= guardrails.maxSingleBorrowerPct
      );
    };

    if (!check(candidateLevers) && candidateLevers.newDisbursements > 20) {
      while (candidateLevers.newDisbursements > 20 && !check(candidateLevers)) {
        candidateLevers.newDisbursements -= 5;
      }
      if (candidateLevers.newDisbursements !== levers.newDisbursements) {
        const idx = actions.findIndex((a) => a.startsWith('lower disbursements'));
        const text = `lower disbursements to KES ${candidateLevers.newDisbursements}M`;
        if (idx >= 0) actions[idx] = text;
        else actions.push(text);
      }
    }

    if (check(candidateLevers) && actions.length > 0) {
      suggestedFix = {
        levers: candidateLevers,
        summary: `Suggested adjustment: ${actions.join(', ')}.`,
      };
    }
  }

  // Waterfall construction (running total starts at 0)
  const afterCoF = monthlyInterestIncome - monthlyCostOfFunds;
  const afterOpEx = afterCoF - monthlyOpEx;
  const afterProvisions = afterOpEx - monthlyProvisionCharge;

  const waterfall: WaterfallStep[] = [
    {
      name: 'Interest Income',
      shortName: 'Interest Inc.',
      amount: monthlyInterestIncome,
      range: [0, monthlyInterestIncome],
      kind: 'income',
      description: `Loan book KES ${totalLoanBook.toFixed(0)}M × ${levers.lendingYieldPct.toFixed(1)}% ÷ 12`,
    },
    {
      name: 'Cost of Funds',
      shortName: 'Cost of Funds',
      amount: -monthlyCostOfFunds,
      range: [Math.min(monthlyInterestIncome, afterCoF), Math.max(monthlyInterestIncome, afterCoF)],
      kind: 'cost',
      description: `Deposits KES ${b.totalDeposits.toFixed(0)}M × ${b.costOfFundsPct.toFixed(1)}% ÷ 12`,
    },
    {
      name: 'Monthly OpEx',
      shortName: 'OpEx',
      amount: -monthlyOpEx,
      range: [Math.min(afterCoF, afterOpEx), Math.max(afterCoF, afterOpEx)],
      kind: 'cost',
      description: 'Staff, branches, M-Pesa API & SMS fees',
    },
    {
      name: 'Credit Loss Provision',
      shortName: 'Provisions',
      amount: -monthlyProvisionCharge,
      range: [Math.min(afterOpEx, afterProvisions), Math.max(afterOpEx, afterProvisions)],
      kind: 'cost',
      description: `ECL KES ${expectedCreditLossProvision.toFixed(1)}M ÷ 12`,
    },
    {
      name: 'Net Operating Surplus',
      shortName: 'Net Surplus',
      amount: monthlyNetSurplus,
      range: [Math.min(0, monthlyNetSurplus), Math.max(0, monthlyNetSurplus)],
      kind: monthlyNetSurplus >= 0 ? 'surplus' : 'deficit',
      description:
        monthlyNetSurplus >= 0
          ? 'Monthly retained operating surplus'
          : 'Monthly operating deficit before fee income',
    },
  ];

  return {
    inputs,
    balanceSheet: {
      totalLoanBook,
      remainingLiquidAssets,
      digitalParSurchargePct,
      adjustedParPct,
      expectedCreditLossProvision,
      adjustedCoreCapital,
      rwa,
      liquidityRatioPct,
      carPct,
      singleBorrowerConcentrationPct,
    },
    incomeStatement: {
      monthlyInterestIncome,
      monthlyCostOfFunds,
      monthlyOpEx,
      monthlyProvisionCharge,
      monthlyNetSurplus,
      annualizedRoaPct,
      netInterestMarginPct,
    },
    comparisons,
    breaches,
    passesAll,
    suggestedFix,
    waterfall,
  };
}

export function formatKesM(value: number, decimals = 1, showPlus = false): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : showPlus && value > 0 ? '+' : '';
  return `${sign}KES ${abs.toFixed(decimals)}M`;
}

export function formatPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function mfiInputsKey(inputs: MfiScenarioInputs): string {
  return JSON.stringify(inputs);
}
