// claw-cog v5.2.0 — AuditLogger
export interface AuditEntry { id: string; timestamp: number; action: string; actor: string; status: "allowed" | "denied" | "blocked"; details?: string; }
export class AuditLogger {
  private entries: AuditEntry[] = [];
  private readonly maxEntries: number;
  constructor(maxEntries = 1000) { this.maxEntries = maxEntries; }
  log(entry: Omit<AuditEntry, "id" | "timestamp">): void {
    this.entries.push({ ...entry, id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, timestamp: Date.now() });
    if (this.entries.length > this.maxEntries) this.entries = this.entries.slice(-this.maxEntries);
  }
  query(filter?: { action?: string; status?: AuditEntry["status"]; since?: number }): AuditEntry[] {
    let results = [...this.entries];
    if (filter?.action) results = results.filter((e) => e.action === filter.action);
    if (filter?.status) results = results.filter((e) => e.status === filter.status);
    if (filter?.since != null) results = results.filter((e) => e.timestamp >= filter.since!);
    return results;
  }
  getStats(): { total: number; allowed: number; denied: number; blocked: number } {
    return { total: this.entries.length, allowed: this.entries.filter((e) => e.status === "allowed").length, denied: this.entries.filter((e) => e.status === "denied").length, blocked: this.entries.filter((e) => e.status === "blocked").length };
  }
}
