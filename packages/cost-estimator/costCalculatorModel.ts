export type Option = {
  value: string;
  label: string;
  note: string;
};

export const USE_CASES: Array<Option & { low: number; high: number; hoursLow: number; hoursHigh: number }> = [
  {
    value: 'insurance_schedule',
    label: 'Insurance schedule or update',
    note: 'Replacement-value documentation for policy scheduling, refreshes, or insurer review.',
    low: 350,
    high: 750,
    hoursLow: 2,
    hoursHigh: 5,
  },
  {
    value: 'insurance_claim',
    label: 'Insurance claim',
    note: 'Claim files usually need loss context, condition notes, and carrier-facing support.',
    low: 500,
    high: 1050,
    hoursLow: 3,
    hoursHigh: 7,
  },
  {
    value: 'estate_tax',
    label: 'Estate or tax planning',
    note: 'Fair-market-value work often requires valuation-date discipline and advisor handoff.',
    low: 700,
    high: 1450,
    hoursLow: 4,
    hoursHigh: 9,
  },
  {
    value: 'donation_irs',
    label: 'Donation or IRS filing',
    note: 'Donation and qualified-appraisal files need stronger documentation and report controls.',
    low: 850,
    high: 1750,
    hoursLow: 5,
    hoursHigh: 11,
  },
  {
    value: 'litigation',
    label: 'Litigation, divorce, or expert support',
    note: 'Dispute-ready assignments can include document review, rebuttal risk, or testimony planning.',
    low: 1500,
    high: 3600,
    hoursLow: 8,
    hoursHigh: 20,
  },
  {
    value: 'general',
    label: 'General planning or sale decision',
    note: 'Useful when you need a scope conversation before committing to a formal report.',
    low: 250,
    high: 600,
    hoursLow: 1.5,
    hoursHigh: 4,
  },
];

export const INSPECTION_OPTIONS: Array<Option & { low: number; high: number; hoursLow: number; hoursHigh: number }> = [
  {
    value: 'remote',
    label: 'Remote photo/document review',
    note: 'No inspection addition in this example; the appraiser must confirm whether remote review is suitable.',
    low: 0,
    high: 0,
    hoursLow: 0,
    hoursHigh: 0,
  },
  {
    value: 'video',
    label: 'Live video walkthrough',
    note: 'Adds time for guided viewing, condition questions, and image gap checks.',
    low: 125,
    high: 325,
    hoursLow: 0.5,
    hoursHigh: 1.5,
  },
  {
    value: 'onsite_single',
    label: 'Local in-person inspection',
    note: 'Adds travel, scheduling, handling time, and on-site condition review.',
    low: 400,
    high: 950,
    hoursLow: 2,
    hoursHigh: 5,
  },
  {
    value: 'onsite_collection',
    label: 'On-site collection visit',
    note: 'Adds inventory organization, access constraints, travel, and multi-object handling.',
    low: 900,
    high: 2600,
    hoursLow: 5,
    hoursHigh: 14,
  },
];

export const RUSH_OPTIONS: Array<Option & { multiplier: number; hoursLabel: string }> = [
  {
    value: 'standard',
    label: 'Standard timing',
    note: 'No priority uplift in this example. Availability must be confirmed.',
    multiplier: 1,
    hoursLabel: 'Normal queue',
  },
  {
    value: 'soon',
    label: 'Within 10 business days',
    note: 'May require scheduling priority or limited report scope.',
    multiplier: 1.15,
    hoursLabel: 'Priority queue',
  },
  {
    value: 'rush',
    label: 'Within 5 business days',
    note: 'Adds an illustrative priority uplift; availability must be confirmed.',
    multiplier: 1.3,
    hoursLabel: 'Rush queue',
  },
  {
    value: 'emergency',
    label: '48-72 hour emergency',
    note: 'Can be unavailable or substantially higher for formal reporting.',
    multiplier: 1.6,
    hoursLabel: 'Emergency queue',
  },
];

export const REPORT_FORMATS: Array<Option & { multiplier: number; hoursLow: number; hoursHigh: number }> = [
  {
    value: 'consult',
    label: 'Scope consult or quote screen',
    note: 'For deciding whether a formal appraisal is warranted.',
    multiplier: 0.85,
    hoursLow: -0.5,
    hoursHigh: -1,
  },
  {
    value: 'certificate',
    label: 'Short written report',
    note: 'A shorter written format when the intended user accepts it.',
    multiplier: 1,
    hoursLow: 0,
    hoursHigh: 0,
  },
  {
    value: 'narrative',
    label: 'Narrative appraisal report',
    note: 'Adds methodology, assumptions, market support, and item descriptions.',
    multiplier: 1.22,
    hoursLow: 1,
    hoursHigh: 3,
  },
  {
    value: 'tax_package',
    label: 'Tax or estate report',
    note: 'Adds intended-use controls, valuation-date support, and advisor-ready documentation.',
    multiplier: 1.38,
    hoursLow: 2,
    hoursHigh: 5,
  },
  {
    value: 'expert_file',
    label: 'Expert or litigation report',
    note: 'Example allowance for document review and legal coordination; testimony is excluded.',
    multiplier: 1.75,
    hoursLow: 4,
    hoursHigh: 10,
  },
];

export const FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function optionByValue<T extends { value: string }>(items: T[], value: string) {
  return items.find((item) => item.value === value) || items[0];
}

export function clampObjectCount(value: string) {
  const parsed = Math.round(Number(value));
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(Math.max(parsed, 1), 250);
}

export function itemComplexity(count: number) {
  if (count <= 1) {
    return { label: 'Single object', low: 0, high: 0, hoursLow: 0, hoursHigh: 0 };
  }
  if (count <= 5) {
    return {
      label: 'Small group',
      low: (count - 1) * 90,
      high: (count - 1) * 220,
      hoursLow: (count - 1) * 0.35,
      hoursHigh: (count - 1) * 0.9,
    };
  }
  if (count <= 15) {
    return {
      label: 'Multi-item group',
      low: 360 + (count - 5) * 70,
      high: 880 + (count - 5) * 165,
      hoursLow: 1.4 + (count - 5) * 0.28,
      hoursHigh: 3.6 + (count - 5) * 0.7,
    };
  }
  if (count <= 40) {
    return {
      label: 'Collection assignment',
      low: 1060 + (count - 15) * 45,
      high: 2530 + (count - 15) * 125,
      hoursLow: 4.2 + (count - 15) * 0.22,
      hoursHigh: 10.6 + (count - 15) * 0.52,
    };
  }
  return {
    label: 'Large collection',
    low: 2185 + (count - 40) * 30,
    high: 5655 + (count - 40) * 95,
    hoursLow: 9.7 + (count - 40) * 0.16,
    hoursHigh: 23.6 + (count - 40) * 0.42,
  };
}

export const CALCULATOR_BASIS_DATE = '2026-10-07';
export type CalculatorChoices = { objectCount: string; useCaseValue: string; inspectionValue: string; rushValue: string; reportValue: string };
export const INITIAL_CALCULATOR_CHOICES: CalculatorChoices = { objectCount: '3', useCaseValue: 'insurance_schedule', inspectionValue: 'remote', rushValue: 'standard', reportValue: 'narrative' };
export function isValidCalculatorCount(value: string) {
  return /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 250;
}
export function calculateExample({ objectCount, useCaseValue, inspectionValue, rushValue, reportValue }: CalculatorChoices) {
    const count = clampObjectCount(objectCount);
    const selectedUseCase = optionByValue(USE_CASES, useCaseValue);
    const selectedInspection = optionByValue(INSPECTION_OPTIONS, inspectionValue);
    const selectedRush = optionByValue(RUSH_OPTIONS, rushValue);
    const selectedReport = optionByValue(REPORT_FORMATS, reportValue);
    const item = itemComplexity(count);
    const lowBeforeTiming = (selectedUseCase.low + item.low + selectedInspection.low) * selectedReport.multiplier;
    const highBeforeTiming = (selectedUseCase.high + item.high + selectedInspection.high) * selectedReport.multiplier;
    const low = Math.max(150, Math.round((lowBeforeTiming * selectedRush.multiplier) / 25) * 25);
    const high = Math.max(low + 100, Math.round((highBeforeTiming * selectedRush.multiplier) / 25) * 25);
    const hoursLow = Math.max(
      1,
      selectedUseCase.hoursLow + item.hoursLow + selectedInspection.hoursLow + selectedReport.hoursLow
    );
    const hoursHigh = Math.max(
      hoursLow + 1,
      selectedUseCase.hoursHigh + item.hoursHigh + selectedInspection.hoursHigh + selectedReport.hoursHigh
    );

    return {
      count,
      low,
      high,
      hoursLow: Math.round(hoursLow * 2) / 2,
      hoursHigh: Math.round(hoursHigh * 2) / 2,
      item,
      selectedUseCase,
      selectedInspection,
      selectedRush,
      selectedReport,
    };

}
export type CalculatorExample = ReturnType<typeof calculateExample>;
