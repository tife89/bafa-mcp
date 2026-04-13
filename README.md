# BAFA Förderungen MCP Server

Ein Model Context Protocol (MCP) Server für die Abfrage aktueller BAFA-Förderung für energieeffiziente Gebäudesanierungen in Deutschland. Teil der [Sanierungskompass](https://sanierungskompass.de) Plattform.

## Überblick

Dieses MCP-Paket bietet LLMs (wie Claude) strukturierten Zugriff auf aktuelle BAFA-Förderprogramme, -Sätze und Fördervoraussetzungen für energetische Maßnahmen an Bestandsgebäuden. Es deckt die "Bundesförderung für effiziente Gebäude - Einzelmaßnahmen" (BEG EM) ab.

### Datenquellen

- **Primär**: Statischer Fallback-Datensatz in `src/data/bafa-programs.json` mit aktuellen BAFA-Sätzen (2025/2026)
- **Optional**: Live-Scraping von https://www.bafa.de (fällt auf statische Daten zurück, wenn Scraping fehlschlägt)

## Installation

### Als npm-Paket

```bash
npm install @sanierungskompass/bafa-mcp
```

### Aus dem Quellcode

```bash
git clone <repo-url>
cd bafa-mcp
npm install
npm run build
```

## Verwendung

### Als Standalone MCP Server

```bash
npm start
```

Der Server lauscht auf stdin/stdout und implementiert das Model Context Protocol.

### In Claude Desktop

Fügen Sie die folgende Konfiguration in `~/.claude/claude_desktop_config.json` ein:

```json
{
  "mcpServers": {
    "bafa-mcp": {
      "command": "node",
      "args": ["/pfad/zu/bafa-mcp/dist/index.js"]
    }
  }
}
```

### Mit Claude Code CLI

```bash
claude code --mcp @sanierungskompass/bafa-mcp
```

## Verfügbare Tools

### 1. `bafa_list_programs`

Listet alle aktuellen BAFA BEG (Bundesförderung für effiziente Gebäude) Programme auf.

**Parameter**: Keine

**Beispiel-Antwort**:
```json
[
  {
    "key": "BEG_EM",
    "name": "Bundesförderung für effiziente Gebäude - Einzelmaßnahmen",
    "description": "Förderung von einzelnen energetischen Maßnahmen an Bestandsgebäuden ohne Sanierungsfahrplan",
    "type": "Zuschuss"
  },
  {
    "key": "BEG_WG",
    "name": "Bundesförderung für effiziente Gebäude - Wohngebäude",
    "description": "Komplexe Sanierungen von Wohngebäuden zu KfW-Standards",
    "type": "Zuschuss"
  }
]
```

### 2. `bafa_get_program_details`

Liefert detaillierte Informationen zu einem bestimmten BAFA-Programm.

**Parameter**:
- `program_key` (erforderlich): Programm-ID (z.B. "BEG_EM", "BEG_WG", "BEG_NWG")

**Beispiel**:
```json
{
  "program_key": "BEG_EM"
}
```

**Beispiel-Antwort**:
```json
{
  "key": "BEG_EM",
  "name": "Bundesförderung für effiziente Gebäude - Einzelmaßnahmen",
  "description": "Förderung von einzelnen energetischen Maßnahmen...",
  "type": "Zuschuss",
  "eligibleMeasures": [
    {
      "id": "heat_pump",
      "name": "Heizungstausch - Wärmepumpe",
      "category": "Heizungstechnik"
    },
    {
      "id": "wall_insulation",
      "name": "Wärmedämmung Außenwand",
      "category": "Gebäudehülle"
    }
  ],
  "fundingDetails": [
    {
      "type": "Zuschuss",
      "baseRate": 0.3,
      "iSFPBonus": 0.05,
      "climaBonus": 0.2,
      "maxEligibleCost": 30000,
      "maxEligibleCostWithISFP": 60000
    }
  ],
  "conditions": {
    "general": [
      "Maßnahmen müssen von Fachunternehmen durchgeführt werden",
      "Antragsstellung vor Maßnahmenbeginn erforderlich"
    ],
    "iSFP": {
      "description": "Individueller Sanierungsfahrplan",
      "bonus": "5% zusätzliche Förderung",
      "condition": "Erstellung durch zugelassenen Energieberater"
    },
    "climaBonus": {
      "description": "Klimaschutzgeschwindigkeit Bonus",
      "bonus": "Bis zu 20% zusätzlich für Wärmepumpen",
      "condition": "Rente aus fossilen Heizsystemen"
    }
  }
}
```

### 3. `bafa_check_measure_funding`

Prüft Fördervoraussetzungen und berechnet geschätzte Förderungssummen für eine spezifische energetische Maßnahme.

**Parameter**:
- `measure` (erforderlich): Maßnahmen-ID oder -Name (z.B. "heat_pump", "wall_insulation", "windows")
- `estimated_cost` (optional): Geschätzte Kosten der Maßnahme in Euro
- `has_isfp` (optional): Ob ein Individueller Sanierungsfahrplan (iSFP) vorhanden ist
- `is_switching_from_fossil` (optional): Ob es um den Austausch von fossilen Heizsystemen geht (für Klimabonus)

**Beispiele**:

```json
{
  "measure": "heat_pump",
  "estimated_cost": 15000,
  "has_isfp": true,
  "is_switching_from_fossil": true
}
```

```json
{
  "measure": "wall_insulation",
  "estimated_cost": 25000,
  "has_isfp": false
}
```

**Beispiel-Antwort**:
```json
{
  "measureId": "heat_pump",
  "measureName": "Heizungstausch - Wärmepumpe",
  "applicableProgram": "BEG_EM",
  "baseRate": 0.3,
  "iSFPBonus": 0.05,
  "climaBonus": 0.2,
  "totalMaxRate": 0.55,
  "maxEligibleCost": 30000,
  "maxEligibleCostWithISFP": 60000,
  "estimatedFundingRange": {
    "min": 4500,
    "max": 8250,
    "baseFunding": 4500,
    "withISFP": 5250,
    "withClimaBonusAndISFP": 8250
  }
}
```

### 4. `bafa_get_funding_rates`

Liefert eine umfassende Tabelle aller aktuellen BAFA BEG Einzelmaßnahmen Förderquoten.

**Parameter**: Keine

**Beispiel-Antwort**:
```json
{
  "program": "BEG - Bundesförderung für effiziente Gebäude (Einzelmaßnahmen)",
  "lastUpdated": "2025-12-01",
  "description": "Aktuelle Förderquoten und Maximalbetrag für energetische Maßnahmen",
  "rates": [
    {
      "measureId": "heat_pump",
      "measureName": "Heizungstausch - Wärmepumpe",
      "category": "Heizungstechnik",
      "baseRate": "30%",
      "iSFPBonus": "5%",
      "climaBonus": "20%",
      "totalMaxRate": "55%",
      "maxEligibleCost": "€30.000",
      "maxEligibleCostWithISFP": "€60.000"
    },
    {
      "measureId": "wall_insulation",
      "measureName": "Wärmedämmung Außenwand",
      "category": "Gebäudehülle",
      "baseRate": "15%",
      "iSFPBonus": "5%",
      "climaBonus": "0%",
      "totalMaxRate": "20%",
      "maxEligibleCost": "€30.000",
      "maxEligibleCostWithISFP": "€30.000"
    }
  ],
  "notes": [
    "iSFP-Bonus: 5% zusätzlich mit Individuellem Sanierungsfahrplan",
    "Klimaschutzgeschwindigkeit-Bonus: Bis zu 20% zusätzlich beim Austausch fossiler Heizungen gegen Wärmepumpen",
    "..."
  ]
}
```

## Unterstützte Maßnahmen

Die folgende Maßnahmen werden aktuell unterstützt:

- **Heizungstechnik**
  - `heat_pump`: Heizungstausch zu Wärmepumpe (30% + 5% iSFP + bis zu 20% Klimabonus)
  - `biomass`: Heizungstausch zu Biomasse (10% + 5% iSFP)

- **Gebäudehülle**
  - `wall_insulation`: Wärmedämmung Außenwand (15% + 5% iSFP)
  - `roof_insulation`: Wärmedämmung Dach/Obergeschoßdecke (15% + 5% iSFP)
  - `windows`: Fenster und Außentüren (15% + 5% iSFP)

- **Anlagentechnik**
  - `ventilation`: Lüftungsanlage mit Wärmerückgewinnung (15% + 5% iSFP)
  - `heating_optimization`: Heizungsoptimierung (15% + 5% iSFP)

- **Erneuerbare Energien**
  - `solar`: Solarthermie / Photovoltaik (10% + 5% iSFP)

## Förderquoten im Überblick

### 2025/2026 BAFA BEG Einzelmaßnahmen

| Maßnahme | Basissatz | iSFP-Bonus | Klimabonus | Max. Satz |
|----------|-----------|-----------|-----------|----------|
| Wärmepumpe | 30% | 5% | 20% | 55% |
| Gebäudehülle | 15% | 5% | - | 20% |
| Biomasse | 10% | 5% | - | 15% |
| Lüftung | 15% | 5% | - | 20% |
| Heizungsoptimierung | 15% | 5% | - | 20% |

### Maximale Förderkosten

- **Ohne iSFP**: €30.000 pro Wohneinheit
- **Mit iSFP**: €60.000 für Heizungstausch, €30.000 für andere Maßnahmen

### Bonusregelungen

- **iSFP-Bonus (5%)**: Individuelle Sanierungsfahrplan vom anerkannten Energieberater
- **Klimaschutzgeschwindigkeit-Bonus (bis 20%)**: Rente aus fossilen Heizsystemen gegen Wärmepumpe

## Entwicklung

### Skripte

```bash
# TypeScript kompilieren
npm run build

# Mit Watch-Modus entwickeln
npm run watch

# Server starten
npm start

# Entwicklung mit automatischem Rebuild
npm run dev
```

### Projektstruktur

```
bafa-mcp/
├── src/
│   ├── index.ts              # MCP Server entry point
│   ├── tools/
│   │   ├── listPrograms.ts
│   │   ├── getProgramDetails.ts
│   │   ├── checkMeasureFunding.ts
│   │   └── getFundingRates.ts
│   └── data/
│       └── bafa-programs.json # Statischer Fallback-Datensatz
├── dist/                      # Kompilierte JavaScript-Dateien
├── package.json
├── tsconfig.json
├── README.md
└── LICENSE
```

## Lizenz

MIT - Siehe LICENSE Datei

## Kontakt & Support

Für Fragen oder Probleme, bitte ein Issue im Repository erstellen.

---

**Stand der Daten**: Dezember 2025  
**Quelle**: BAFA und KfW offizielle Förderrichtlinien
