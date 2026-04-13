#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  StdioServerTransport,
} from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { listPrograms } from "./tools/listPrograms.js";
import { getProgramDetails } from "./tools/getProgramDetails.js";
import { checkMeasureFunding } from "./tools/checkMeasureFunding.js";
import { getFundingRates } from "./tools/getFundingRates.js";

const server = new Server(
  {
    name: "bafa-foerdermittel",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "bafa_list_programs",
        description:
          "Lists all current BAFA BEG (Bundesförderung für effiziente Gebäude) programs available for energy-efficient building renovations.",
        inputSchema: {
          type: "object" as const,
          properties: {},
          required: [],
        },
      },
      {
        name: "bafa_get_program_details",
        description:
          "Returns detailed information about a specific BAFA BEG program including funding types, eligible measures, rates, and conditions.",
        inputSchema: {
          type: "object" as const,
          properties: {
            program_key: {
              type: "string",
              description:
                "Program identifier (e.g., 'BEG_EM', 'BEG_WG', 'BEG_NWG')",
            },
          },
          required: ["program_key"],
        },
      },
      {
        name: "bafa_check_measure_funding",
        description:
          "Checks funding eligibility and calculates estimated funding amounts for a specific energy-efficient building measure. Provides base rates, iSFP bonuses, and clima bonuses.",
        inputSchema: {
          type: "object" as const,
          properties: {
            measure: {
              type: "string",
              description:
                "Measure type ID or name (e.g., 'heat_pump', 'wall_insulation', 'windows', 'ventilation')",
            },
            estimated_cost: {
              type: "number",
              description:
                "Estimated cost of the measure in euros (optional, for funding calculation)",
            },
            has_isfp: {
              type: "boolean",
              description:
                "Whether an individual sanierungsfahrplan (iSFP) is available (default: false)",
            },
            is_switching_from_fossil: {
              type: "boolean",
              description:
                "Whether the measure involves switching from a fossil fuel system (relevant for clima bonus on heat pumps)",
            },
          },
          required: ["measure"],
        },
      },
      {
        name: "bafa_get_funding_rates",
        description:
          "Returns a comprehensive summary table of all current BAFA BEG Einzelmaßnahmen (individual measures) funding rates, bonuses, and maximum eligible costs.",
        inputSchema: {
          type: "object" as const,
          properties: {},
          required: [],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    switch (request.params.name) {
      case "bafa_list_programs": {
        const programs = await listPrograms();
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(programs, null, 2),
            },
          ],
        };
      }

      case "bafa_get_program_details": {
        const input = request.params.arguments as Record<string, unknown>;
        const programKey = input.program_key as string;

        if (!programKey) {
          return {
            content: [
              {
                type: "text",
                text: "Error: program_key parameter is required",
              },
            ],
            isError: true,
          };
        }

        const details = await getProgramDetails(programKey);

        if (!details) {
          return {
            content: [
              {
                type: "text",
                text: `Program not found: ${programKey}. Available programs: BEG_EM, BEG_WG, BEG_NWG`,
              },
            ],
            isError: true,
          };
        }

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(details, null, 2),
            },
          ],
        };
      }

      case "bafa_check_measure_funding": {
        const input = request.params.arguments as Record<string, unknown>;
        const measure = input.measure as string;

        if (!measure) {
          return {
            content: [
              {
                type: "text",
                text: "Error: measure parameter is required",
              },
            ],
            isError: true,
          };
        }

        const result = await checkMeasureFunding({
          measure,
          estimated_cost: input.estimated_cost as number | undefined,
          has_isfp: (input.has_isfp as boolean | undefined) ?? false,
          is_switching_from_fossil: (
            input.is_switching_from_fossil as boolean | undefined
          ) ?? false,
        });

        if (!result) {
          return {
            content: [
              {
                type: "text",
                text: `Measure not found: ${measure}. Try one of: heat_pump, wall_insulation, roof_insulation, windows, ventilation, heating_optimization, biomass, solar`,
              },
            ],
            isError: true,
          };
        }

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "bafa_get_funding_rates": {
        const summary = await getFundingRates();
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: "text",
              text: `Unknown tool: ${request.params.name}`,
            },
          ],
          isError: true,
        };
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error executing tool: ${String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("BAFA Förderungen MCP Server started successfully");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
