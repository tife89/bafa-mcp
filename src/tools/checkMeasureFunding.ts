import bafaData from "../data/bafa-programs.json" with { type: "json" };

export interface MeasureFundingResult {
  measureId: string;
  measureName: string;
  applicableProgram: string;
  baseRate: number;
  iSFPBonus: number;
  climaBonus: number;
  totalMaxRate: number;
  maxEligibleCost: number;
  maxEligibleCostWithISFP: number;
  estimatedFundingRange?: {
    min: number;
    max: number;
    baseFunding: number;
    withISFP: number;
    withClimaBonusAndISFP?: number;
  };
}

export interface CheckMeasureFundingInput {
  measure: string; // measure ID or name
  estimated_cost?: number;
  has_isfp?: boolean;
  is_switching_from_fossil?: boolean; // for clima bonus eligibility
}

export async function checkMeasureFunding(
  input: CheckMeasureFundingInput
): Promise<MeasureFundingResult | null> {
  // Find the measure by ID or name
  const measure = bafaData.measures.find(
    (m) => m.id === input.measure || m.name.toLowerCase() === input.measure.toLowerCase()
  );

  if (!measure) {
    return null;
  }

  const result: MeasureFundingResult = {
    measureId: measure.id,
    measureName: measure.name,
    applicableProgram: measure.applicableProgram,
    baseRate: measure.baseRate,
    iSFPBonus: measure.iSFPBonus,
    climaBonus: measure.climaBonus,
    totalMaxRate:
      measure.baseRate +
      measure.iSFPBonus +
      (input.is_switching_from_fossil ? measure.climaBonus : 0),
    maxEligibleCost: measure.maxEligibleCost,
    maxEligibleCostWithISFP: measure.maxEligibleCostWithISFP,
  };

  // Calculate funding ranges if cost is provided
  if (input.estimated_cost && input.estimated_cost > 0) {
    const maxCost = input.has_isfp
      ? measure.maxEligibleCostWithISFP
      : measure.maxEligibleCost;

    const eligibleCost = Math.min(input.estimated_cost, maxCost);

    const baseFunding = eligibleCost * measure.baseRate;
    const withISFP = eligibleCost * (measure.baseRate + measure.iSFPBonus);
    const withClimaBonusAndISFP =
      input.is_switching_from_fossil && measure.climaBonus > 0
        ? eligibleCost *
          (measure.baseRate + measure.iSFPBonus + measure.climaBonus)
        : undefined;

    result.estimatedFundingRange = {
      min: baseFunding,
      max: withClimaBonusAndISFP || withISFP,
      baseFunding,
      withISFP,
      withClimaBonusAndISFP,
    };
  }

  return result;
}
