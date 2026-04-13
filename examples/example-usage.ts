/**
 * Example usage of the BAFA MCP Server tools
 *
 * This demonstrates how to use each of the 4 available tools
 */

import { listPrograms } from "../src/tools/listPrograms.js";
import { getProgramDetails } from "../src/tools/getProgramDetails.js";
import { checkMeasureFunding } from "../src/tools/checkMeasureFunding.js";
import { getFundingRates } from "../src/tools/getFundingRates.js";

async function examples() {
  console.log("=== BAFA MCP Server Examples ===\n");

  // Example 1: List all programs
  console.log("1. List all BAFA programs:");
  console.log("----------------------------");
  const programs = await listPrograms();
  console.log(JSON.stringify(programs, null, 2));
  console.log("\n");

  // Example 2: Get detailed program information
  console.log("2. Get details for BEG_EM program:");
  console.log("----------------------------------");
  const programDetails = await getProgramDetails("BEG_EM");
  if (programDetails) {
    console.log(`Program: ${programDetails.name}`);
    console.log(`Type: ${programDetails.type}`);
    console.log(`Description: ${programDetails.description}`);
    console.log(`\nEligible measures (${programDetails.eligibleMeasures.length}):`);
    programDetails.eligibleMeasures.forEach((m) => {
      console.log(`  - ${m.name} (${m.category})`);
    });
    console.log(`\nFunding details:`);
    programDetails.fundingDetails.forEach((f) => {
      console.log(`  - Base rate: ${(f.baseRate * 100).toFixed(0)}%`);
      console.log(`  - iSFP bonus: ${(f.iSFPBonus * 100).toFixed(0)}%`);
      if (f.climaBonus) {
        console.log(`  - Clima bonus: ${(f.climaBonus * 100).toFixed(0)}%`);
      }
      console.log(
        `  - Max eligible cost: €${f.maxEligibleCost.toLocaleString("de-DE")}`
      );
    });
  }
  console.log("\n");

  // Example 3: Check funding for specific measures
  console.log("3. Check funding for heat pump installation:");
  console.log("--------------------------------------------");
  const heatPumpFunding = await checkMeasureFunding({
    measure: "heat_pump",
    estimated_cost: 20000,
    has_isfp: true,
    is_switching_from_fossil: true,
  });

  if (heatPumpFunding && heatPumpFunding.estimatedFundingRange) {
    console.log(`Measure: ${heatPumpFunding.measureName}`);
    console.log(`Estimated cost: €20,000`);
    console.log(`\nFunding breakdown:`);
    console.log(
      `  - Base funding (30%): €${heatPumpFunding.estimatedFundingRange.baseFunding.toLocaleString("de-DE")}`
    );
    console.log(
      `  - With iSFP bonus (35%): €${heatPumpFunding.estimatedFundingRange.withISFP.toLocaleString("de-DE")}`
    );
    console.log(
      `  - With iSFP + Clima bonus (55%): €${heatPumpFunding.estimatedFundingRange.withClimaBonusAndISFP?.toLocaleString("de-DE")}`
    );
  }
  console.log("\n");

  // Example 4: Check funding for wall insulation
  console.log("4. Check funding for wall insulation:");
  console.log("-------------------------------------");
  const wallInsulationFunding = await checkMeasureFunding({
    measure: "wall_insulation",
    estimated_cost: 25000,
    has_isfp: false,
  });

  if (wallInsulationFunding && wallInsulationFunding.estimatedFundingRange) {
    console.log(`Measure: ${wallInsulationFunding.measureName}`);
    console.log(`Estimated cost: €25,000`);
    console.log(`\nFunding breakdown:`);
    console.log(
      `  - Base funding (15%): €${wallInsulationFunding.estimatedFundingRange.baseFunding.toLocaleString("de-DE")}`
    );
    console.log(
      `  - With iSFP bonus (20%): €${wallInsulationFunding.estimatedFundingRange.withISFP.toLocaleString("de-DE")}`
    );
  }
  console.log("\n");

  // Example 5: Get complete funding rates table
  console.log("5. Complete funding rates summary:");
  console.log("---------------------------------");
  const rates = await getFundingRates();
  console.log(`Program: ${rates.program}`);
  console.log(`Last updated: ${rates.lastUpdated}`);
  console.log(`\nMeasures overview:`);
  rates.rates.slice(0, 3).forEach((r) => {
    console.log(
      `  ${r.measureName}: Base ${r.baseRate} + iSFP ${r.iSFPBonus}${r.climaBonus !== "0%" ? ` + Clima ${r.climaBonus}` : ""}`
    );
  });
  console.log(`  ... and ${rates.rates.length - 3} more measures`);
}

examples().catch(console.error);
