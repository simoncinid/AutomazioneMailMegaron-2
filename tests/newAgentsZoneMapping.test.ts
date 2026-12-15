import { describe, expect, it } from "vitest";
import { getHardCodedZoneSheetMapping } from "../src/config/loadEnv.js";
import { resolveSheetForZone } from "../src/config/resolveSheetForZone.js";
import {
  isSuspendedLuccaAgentSheet,
  isSuspendedPontederaAgentSheet,
  isSuspendedPisaAgentSheet,
} from "../src/config/suspendedAgents.js";
import type { ZoneSheetRule } from "../src/domain/types.js";

function sheetsForZone(zone: string): string[] {
  const key = zone.trim().toLowerCase();
  return getHardCodedZoneSheetMapping()
    .filter(([z]) => z.trim().toLowerCase() === key)
    .map(([, sheet]) => sheet);
}

function rulesFromHardCoded(): ZoneSheetRule[] {
  return getHardCodedZoneSheetMapping().map(([zone, sheetTitle]) => ({
    pattern: zone,
    match: "contains" as const,
    spreadsheetId: "sid",
    sheetTitle,
  }));
}

describe("nuovi agenti — mapping zone (Giovanni attivo, Antonio attivo)", () => {
  it("Morgan riceve ancora Pisanova e Don Bosco", () => {
    expect(sheetsForZone("PISANOVA")).toEqual(["MORGAN"]);
    expect(sheetsForZone("DON BOSCO")).toEqual(["MORGAN"]);
  });

  it("LAZZERI riceve Riglione, Oratoio e Putignano", () => {
    expect(sheetsForZone("RIGLIONE")).toEqual(["LAZZERI"]);
    expect(sheetsForZone("ORATOIO")).toEqual(["LAZZERI"]);
    expect(sheetsForZone("PUTIGNANO")).toEqual(["LAZZERI"]);
  });

  it("Ponsacco va su ANTONIO", () => {
    expect(sheetsForZone("Ponsacco")).toEqual(["ANTONIO", "ANTONIO"]);
  });

  it("zone Vicopisano di Luis vanno su AG-PONTEDERA", () => {
    const exclusive = [
      "Vicopisano",
      "Caprona",
      "Cucigliana",
      "Uliveto Terme",
      "San Giovanni alla Vena",
    ];
    for (const zone of exclusive) {
      expect(sheetsForZone(zone), zone).toEqual(["AG-PONTEDERA"]);
    }
  });

  it("zone Lucca di Giovanni vanno su GIOVANNI", () => {
    const exclusive = [
      "ANTRACCOLI",
      "ARANCIO",
      "PICCIONARA",
      "PICCIORANA",
      "SAN CASCIANO A VICO",
      "SAN CASSIANO A VICO",
      "SAN FILIPPO",
      "SAN MARO",
      "SAN PIETRO A VICO",
    ];
    for (const zone of exclusive) {
      expect(sheetsForZone(zone), zone).toEqual(["GIOVANNI"]);
    }
    expect(sheetsForZone("SAN MARCO")).toEqual(["YASSINE", "GIOVANNI"]);
  });

  it("disambigua SAN MARCO Lucca → GIOVANNI, Pisa → YASSINE", () => {
    const rules = rulesFromHardCoded();
    expect(
      resolveSheetForZone("SAN MARCO", rules, "sid", "Default", { city: "Lucca" }).sheetTitle,
    ).toBe("GIOVANNI");
    expect(
      resolveSheetForZone("SAN MARCO", rules, "sid", "Default", { city: "Pisa" }).sheetTitle,
    ).toBe("YASSINE");
  });

  it.each([
    ["Marina di Pisa", "Pisa", "ANDREA"],
    ["Marina", "Pisa", "ANDREA"],
    ["Tirrenia", "Pisa", "ANDREA"],
    ["Calambrone", "Pisa", "ANDREA"],
    ["San Giusto", "Pisa", "YASSINE"],
    ["San Giusto", "Lucca", "AG-LUCCA"],
  ])("assegna %s (%s) a %s", (zone, city, sheet) => {
    const target = resolveSheetForZone(zone, rulesFromHardCoded(), "sid", "Default", { city });
    expect(target.sheetTitle).toBe(sheet);
  });

  it("disambigua Centro Storico Ponsacco → ANTONIO", () => {
    const rules = rulesFromHardCoded();
    expect(
      resolveSheetForZone("Centro Storico", rules, "sid", "Default", {
        city: "Ponsacco",
      }).sheetTitle,
    ).toBe("ANTONIO");
  });
});

describe("agenti sospesi", () => {
  it("Valentina senza zone; Stefania e Luis sospesi; Giovanni e Antonio attivi", () => {
    const valentinaZones = getHardCodedZoneSheetMapping().filter(
      ([, sheet]) => sheet.trim().toLowerCase() === "valentina",
    );
    expect(valentinaZones).toEqual([]);
    expect(sheetsForZone("CISANELLO")).toEqual(["AG-PISA"]);
    expect(sheetsForZone("PIAGGE")).toEqual(["AG-PISA"]);
    expect(isSuspendedPisaAgentSheet("STEFANIA")).toBe(true);
    expect(isSuspendedPontederaAgentSheet("ANTONIO")).toBe(false);
    expect(isSuspendedPontederaAgentSheet("LUIS")).toBe(true);
    expect(isSuspendedLuccaAgentSheet("GIOVANNI")).toBe(false);
  });
});
