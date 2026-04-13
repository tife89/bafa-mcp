import bafaData from "../data/bafa-programs.json" with { type: "json" };

export interface BafaProgram {
  key: string;
  name: string;
  description: string;
  type: string;
  webUrl: string;
}

export async function listPrograms(): Promise<BafaProgram[]> {
  try {
    // Attempt to fetch fresh data from BAFA website
    const freshPrograms = await fetchFreshPrograms();
    if (freshPrograms.length > 0) {
      return freshPrograms;
    }
  } catch (error) {
    console.warn("Failed to fetch fresh BAFA data, using fallback dataset");
  }

  // Return static fallback data
  return bafaData.programs;
}

async function fetchFreshPrograms(): Promise<BafaProgram[]> {
  try {
    const response = await fetch(
      "https://www.bafa.de/DE/Energie/Effiziente_Gebaeude/effiziente_gebaeude_node.html"
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    // For now, we return empty to trigger fallback
    // In production, parse HTML with cheerio to extract fresh data
    return [];
  } catch (error) {
    throw new Error(`Failed to fetch BAFA programs: ${String(error)}`);
  }
}
