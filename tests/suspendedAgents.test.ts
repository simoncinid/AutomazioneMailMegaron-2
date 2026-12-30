import { describe, expect, it } from "vitest";
import {
  isSuspendedAgentSheet,
  isSuspendedLuccaAgentSheet,
  isSuspendedPisaAgentSheet,
  isSuspendedPontederaAgentSheet,
  SUSPENDED_LUCCA_AGENT_CODES,
  SUSPENDED_PISA_AGENT_CODES,
  SUSPENDED_PONTEDERA_AGENT_CODES,
} from "../src/config/suspendedAgents.js";

describe("suspendedAgents", () => {
  it("elenca tutti gli agenti in ferie attesi", () => {
    expect([...SUSPENDED_PISA_AGENT_CODES]).toEqual(["stefania", "giuseppe"]);
    expect([...SUSPENDED_PONTEDERA_AGENT_CODES]).toEqual(["luis", "fausto", "elisabetta"]);
    expect([...SUSPENDED_LUCCA_AGENT_CODES]).toEqual(["alfredo"]);
  });

  it("riconosce i tab agente indipendentemente dal case", () => {
    expect(isSuspendedPisaAgentSheet("STEFANIA")).toBe(true);
    expect(isSuspendedPontederaAgentSheet("Elisabetta")).toBe(true);
    expect(isSuspendedPisaAgentSheet("Valentina")).toBe(false);
    expect(isSuspendedPisaAgentSheet("Massimo")).toBe(false);
    expect(isSuspendedAgentSheet("Rebecca")).toBe(false);
    expect(isSuspendedAgentSheet("LUIS")).toBe(true);
    expect(isSuspendedPontederaAgentSheet("LUIS")).toBe(true);
    expect(isSuspendedAgentSheet("MARCO")).toBe(false);
    expect(isSuspendedPontederaAgentSheet("Antonio")).toBe(false);
    expect(isSuspendedLuccaAgentSheet("GIOVANNI")).toBe(false);
    expect(isSuspendedAgentSheet("antonio")).toBe(false);
    expect(isSuspendedAgentSheet("giovanni")).toBe(false);
  });
});
