// claw-cog v5.2.0 — PermissionController
export interface Permission { action: string; allowed: boolean; reason?: string; }
export class PermissionController {
  private permissions: Map<string, boolean> = new Map();
  constructor() {
    this.grant("memory_read"); this.grant("memory_write"); this.grant("consciousness_trigger");
    this.grant("metacognitive_reflect"); this.grant("output_speak");
    this.deny("system_exec"); this.deny("file_delete"); this.deny("network_external");
  }
  grant(action: string): void { this.permissions.set(action, true); }
  deny(action: string): void { this.permissions.set(action, false); }
  check(action: string): Permission {
    const allowed = this.permissions.get(action);
    if (allowed === undefined) return { action, allowed: false, reason: `Unknown action: '${action}' — denied by default` };
    return { action, allowed, reason: allowed ? undefined : `Action '${action}' denied` };
  }
  getPermissions(): Array<{ action: string; allowed: boolean }> { return [...this.permissions.entries()].map(([action, allowed]) => ({ action, allowed })); }
}
