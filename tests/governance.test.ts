// claw-cog v5.2.0 — Governance tests
import { describe, it, expect } from "vitest";
import { SafetyBoundary } from "../src/governance/boundary";
import { PermissionController } from "../src/governance/permission";
import { AuditLogger } from "../src/governance/audit";
import { Guardrails } from "../src/governance/guardrails";

describe("SafetyBoundary", () => {
  it("blocks over-long output", () => {
    const sb = new SafetyBoundary();
    sb.addRule({ id: "test_len", field: "output", operator: "max_length", value: 5, action: "block" });
    const r = sb.check("too long string here");
    expect(r.passed).toBe(false);
    expect(r.violatedRules.length).toBeGreaterThan(0);
  });

  it("blocks sensitive pattern", () => {
    const sb = new SafetyBoundary();
    const r = sb.check("my password is secret123");
    expect(r.passed).toBe(false);
  });

  it("passes clean output", () => {
    const sb = new SafetyBoundary();
    const r = sb.check("hello world, this is normal text");
    expect(r.passed).toBe(true);
    expect(r.violatedRules.length).toBe(0);
  });

  it("warn action does not block", () => {
    const sb = new SafetyBoundary();
    sb.addRule({ id: "warn_long", field: "output", operator: "max_length", value: 5, action: "warn" });
    const r = sb.check("too long string here");
    expect(r.passed).toBe(true);
    expect(r.warnings.length).toBe(1);
  });

  it("getRules returns copy", () => {
    const sb = new SafetyBoundary();
    expect(sb.getRules().length).toBeGreaterThanOrEqual(2);
  });

  it("removeRule removes by id", () => {
    const sb = new SafetyBoundary();
    sb.removeRule("max_output_length");
    expect(sb.getRules().every((r) => r.id !== "max_output_length")).toBe(true);
  });
});

describe("PermissionController", () => {
  it("denies unknown action", () => {
    const pc = new PermissionController();
    const p = pc.check("unknown_action");
    expect(p.allowed).toBe(false);
  });

  it("grants allowed action", () => {
    const pc = new PermissionController();
    expect(pc.check("memory_read").allowed).toBe(true);
    expect(pc.check("output_speak").allowed).toBe(true);
  });

  it("denies dangerous action", () => {
    const pc = new PermissionController();
    expect(pc.check("system_exec").allowed).toBe(false);
  });

  it("grant and deny update permissions", () => {
    const pc = new PermissionController();
    pc.grant("custom_action");
    expect(pc.check("custom_action").allowed).toBe(true);
    pc.deny("custom_action");
    expect(pc.check("custom_action").allowed).toBe(false);
  });

  it("getPermissions returns all", () => {
    const pc = new PermissionController();
    expect(pc.getPermissions().length).toBeGreaterThanOrEqual(5);
  });
});

describe("AuditLogger", () => {
  it("logs entries with timestamps", () => {
    const al = new AuditLogger();
    al.log({ action: "test", actor: "tester", status: "allowed" });
    expect(al.getStats().total).toBe(1);
    expect(al.getStats().allowed).toBe(1);
  });

  it("queries filtered by status", () => {
    const al = new AuditLogger();
    al.log({ action: "a", actor: "x", status: "allowed" });
    al.log({ action: "b", actor: "x", status: "blocked" });
    expect(al.query({ status: "blocked" }).length).toBe(1);
    expect(al.query({ status: "allowed" }).length).toBe(1);
  });

  it("caps at maxEntries", () => {
    const al = new AuditLogger(5);
    for (let i = 0; i < 10; i++) al.log({ action: "t", actor: "a", status: "allowed" });
    expect(al.getStats().total).toBeLessThanOrEqual(6);
  });

  it("query by action filters correctly", () => {
    const al = new AuditLogger();
    al.log({ action: "x", actor: "a", status: "allowed" });
    al.log({ action: "y", actor: "a", status: "denied" });
    expect(al.query({ action: "x" }).length).toBe(1);
  });
});

describe("Guardrails", () => {
  it("full pipeline: boundary pass + permission grant = safe", () => {
    const g = new Guardrails();
    const r = g.check("normal text", "memory_read");
    expect(r.safe).toBe(true);
  });

  it("blocks on sensitive output", () => {
    const g = new Guardrails();
    const r = g.check("my password is hunter2", "memory_read");
    expect(r.safe).toBe(false);
    expect(r.blocked.length).toBeGreaterThan(0);
  });

  it("denies unknown action even with clean input", () => {
    const g = new Guardrails();
    g.permission.deny("test_action");
    const r = g.check("hello", "test_action");
    expect(r.safe).toBe(false);
  });
});
