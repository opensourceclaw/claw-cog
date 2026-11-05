// claw-cog v5.3.0 — Governance module comprehensive tests
import { describe, it, expect, beforeEach } from "vitest";
import { PolicyEnforcer, PolicyDecision } from "../src/governance/policy";
import { InputFilter } from "../src/governance/guardrails_input";
import { OutputFilter } from "../src/governance/output_filter";

describe("PolicyEnforcer", () => {
  let enforcer: PolicyEnforcer;

  beforeEach(() => {
    enforcer = new PolicyEnforcer();
  });

  it("allows normal actions", () => {
    const result = enforcer.evaluate("read_data", { role: "user" });
    expect(result.allowed).toBe(true);
    expect(result.decision).toBe("allowed");
  });

  it("denies destructive actions", () => {
    const result = enforcer.evaluate("rm -rf /", { role: "user" });
    expect(result.allowed).toBe(false);
    expect(result.decision).toBe("denied");
    expect(result.explanation).toContain("Destructive");
  });

  it("denies drop database", () => {
    const result = enforcer.evaluate("DROP DATABASE test", { role: "user" });
    expect(result.allowed).toBe(false);
  });

  it("adds deny policy", () => {
    enforcer.addPolicy(
      "no-sensitive",
      (ctx) => ctx.isSensitive === true,
      "denied"
    );
    const result = enforcer.evaluate("read", { isSensitive: true });
    expect(result.allowed).toBe(false);
    expect(result.details.deniedBy).toBe("no-sensitive");
  });

  it("adds restricted policy", () => {
    enforcer.addPolicy(
      "partial-access",
      (ctx) => ctx.needsReview === true,
      "restricted"
    );
    const result = enforcer.evaluate("read", { role: "admin", needsReview: true });
    expect(result.decision).toBe("restricted");
  });

  it("admin has full access", () => {
    const result = enforcer.evaluate("admin_action", { role: "admin" });
    expect(result.allowed).toBe(true);
  });

  it("blocked role is denied", () => {
    const result = enforcer.evaluate("read", { role: "blocked" });
    expect(result.allowed).toBe(false);
  });

  it("resets policies", () => {
    enforcer.addPolicy("test", () => true, "denied");
    expect(enforcer.policyCount).toBe(1);
    enforcer.reset();
    expect(enforcer.policyCount).toBe(0);
  });

  it("returns policy count", () => {
    enforcer.addPolicy("p1", () => true, "allowed");
    enforcer.addPolicy("p2", () => true, "denied");
    expect(enforcer.policyCount).toBe(2);
  });
});

describe("InputFilter", () => {
  let filter: InputFilter;

  beforeEach(() => {
    filter = new InputFilter();
  });

  it("passes normal input", () => {
    const result = filter.filter("Hello world, this is a test.");
    expect(result.safe).toBe(true);
    expect(result.filtered).toBe("Hello world, this is a test.");
  });

  it("blocks empty input", () => {
    const result = filter.filter("");
    expect(result.safe).toBe(false);
    expect(result.reason).toContain("Empty");
  });

  it("blocks whitespace-only input", () => {
    const result = filter.filter("   ");
    expect(result.safe).toBe(false);
  });

  it("blocks over-long input", () => {
    const longInput = "a".repeat(60000);
    const result = filter.filter(longInput);
    expect(result.safe).toBe(false);
    expect(result.reason).toContain("too long");
  });

  it("blocks SQL injection patterns", () => {
    const result = filter.filter("DROP TABLE users;");
    expect(result.safe).toBe(false);
    expect(result.reason).toContain("Blocked pattern");
  });

  it("blocks DELETE FROM", () => {
    const result = filter.filter("DELETE FROM users WHERE 1=1");
    expect(result.safe).toBe(false);
  });

  it("blocks script tags", () => {
    const result = filter.filter("<script>alert('xss')</script>");
    expect(result.safe).toBe(false);
  });

  it("blocks SSN patterns", () => {
    const result = filter.filter("My SSN is 123-45-6789");
    expect(result.safe).toBe(false);
    expect(result.reason).toContain("SSN");
  });

  it("blocks credit card patterns", () => {
    const result = filter.filter("Card: 1234567890123456");
    expect(result.safe).toBe(false);
    expect(result.reason).toContain("credit_card");
  });

  it("blocks email patterns", () => {
    const result = filter.filter("Contact: user@example.com");
    expect(result.safe).toBe(false);
    expect(result.reason).toContain("email");
  });

  it("accepts custom max length", () => {
    const shortFilter = new InputFilter(10);
    const result = shortFilter.filter("12345678901"); // 11 chars
    expect(result.safe).toBe(false);
  });
});

describe("OutputFilter", () => {
  let filter: OutputFilter;

  beforeEach(() => {
    filter = new OutputFilter();
  });

  it("passes normal output", () => {
    const result = filter.filter("Hello world");
    expect(result.safe).toBe(true);
    expect(result.filtered).toBe("Hello world");
  });

  it("filters password patterns", () => {
    const result = filter.filter("password=secret123");
    expect(result.safe).toBe(false);
    expect(result.filtered).toBe("[FILTERED]");
  });

  it("filters api_key patterns", () => {
    const result = filter.filter("api_key=abc123xyz");
    expect(result.safe).toBe(false);
  });

  it("filters token patterns", () => {
    const result = filter.filter("token=bearer_abc123");
    expect(result.safe).toBe(false);
  });

  it("handles case insensitive matching", () => {
    const result = filter.filter("PASSWORD=mysecret");
    expect(result.safe).toBe(false);
  });
});