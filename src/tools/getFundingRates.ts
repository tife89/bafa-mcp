import bafaData from "../data/bafa-programs.json" with { type: "json" };

export interface FundingRateRow {
  measureId: string;
  measureName: string;
  category: string;
  baseRate: string;
  iSFPBonus: string;
  climaBonus: string;
  totalMaxRate: string;
  maxEligibleCost: string;
  maxEligibleCostWithISFP: string;
}

export interface FundingRatesSummary {
  program: string;
  lastUpdated: string;
  description: string;
  rates: FundingRateRow[];
  notes: string[];
}

export async function getFundingRates(): Promise<FundingRatesSummary> {
  const rates = bafaData.measures.map((measure) => ({
    measureId: measure.id,
    measureName: measure.name,
    category: measure.category,
    baseRate: `${(measure.baseRate * 100).toFixed(0)}%`,
    iSFPBonus: `${(measure.iSFPBonus * 100).toFixed(0)}%`,
    climaBonus: `${(measure.climaBonus * 100).toFixed(0)}%`,
    totalMaxRate: `${((measure.baseRate + measure.iSFPBonus + measure.climaBonus) * 100).toFixed(0)}%`,
    maxEligibleCost: `€${measure.maxEligibleCost.toLocaleString("de-DE")}`,
    maxEligibleCostWithISFP: `€${measure.maxEligibleCostWithISFP.toLocaleString("de-DE")}`,
  }));

  const notes = [
    "iSFP-Bonus: 5% zusätzlich mit Individuellem Sanierungsfahrplan",
    "Klimaschutzgeschwindigkeit-Bonus: Bis zu 20% zusätzlich beim Austausch fossiler Heizungen gegen Wärmepumpen",
    "Max. förderfähige Kosten ohne iSFP: €30.000 pro Wohneinheit",
    "Max. förderfähige Kosten mit iSFP: €60.000 pro Wohneinheit (bei Heizungstausch), €30.000 bei anderen Maßnahmen",
    "Förderung erfolgt als Zuschuss durch Antragstellung vor Maßnahmenbeginn",
    "Maßnahmen müssen von zugelassenen Fachunternehmen durchgeführt werden",
  ];

  return {
    program: "BEG - Bundesförderung für effiziente Gebäude (Einzelmaßnahmen)",
    lastUpdated: bafaData.lastUpdated,
    description:
      "Aktuelle Förderquoten und Maximalbetrag für energetische Maßnahmen an Bestandsgebäuden",
    rates,
    notes,
  };
}
