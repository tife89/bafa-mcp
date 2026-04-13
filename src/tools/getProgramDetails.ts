import bafaData from "../data/bafa-programs.json" with { type: "json" };

export interface FundingDetails {
  type: string;
  baseRate: number;
  iSFPBonus: number;
  climaBonus?: number;
  maxEligibleCost: number;
  maxEligibleCostWithISFP: number;
}

export interface ProgramDetails {
  key: string;
  name: string;
  description: string;
  type: string;
  webUrl: string;
  eligibleMeasures: Array<{
    id: string;
    name: string;
    category: string;
  }>;
  fundingDetails: FundingDetails[];
  conditions: {
    general: string[];
    iSFP: {
      description: string;
      bonus: string;
      condition: string;
    };
    climaBonus: {
      description: string;
      bonus: string;
      condition: string;
    };
  };
}

export async function getProgramDetails(
  programKey: string
): Promise<ProgramDetails | null> {
  const program = bafaData.programs.find((p) => p.key === programKey);

  if (!program) {
    return null;
  }

  // Get eligible measures for this program
  const eligibleMeasures = bafaData.measures
    .filter((m) => m.applicableProgram === programKey)
    .map((m) => ({
      id: m.id,
      name: m.name,
      category: m.category,
    }));

  // Extract unique funding details for this program
  const fundingDetailsMap = new Map<string, FundingDetails>();
  bafaData.measures
    .filter((m) => m.applicableProgram === programKey)
    .forEach((m) => {
      const key = `${m.baseRate}_${m.iSFPBonus}_${m.climaBonus}`;
      if (!fundingDetailsMap.has(key)) {
        fundingDetailsMap.set(key, {
          type: "Zuschuss",
          baseRate: m.baseRate,
          iSFPBonus: m.iSFPBonus,
          climaBonus: m.climaBonus > 0 ? m.climaBonus : undefined,
          maxEligibleCost: m.maxEligibleCost,
          maxEligibleCostWithISFP: m.maxEligibleCostWithISFP,
        });
      }
    });

  return {
    key: program.key,
    name: program.name,
    description: program.description,
    type: program.type,
    webUrl: program.webUrl,
    eligibleMeasures,
    fundingDetails: Array.from(fundingDetailsMap.values()),
    conditions: bafaData.conditions,
  };
}
