/**
 * claw-cog v6.2.0 — StateHistory
 * Tracks cognitive state transitions over time with time-range query and trend export.
 */

import type { CognitiveSnapshot } from "./state-snapshot.js";

export interface HistoryRecord {
  id: string;
  snapshot: CognitiveSnapshot;
  trigger: "manual" | "interval" | "state_change" | "tool";
  timestamp: number;
}

export interface TrendReport {
  timeRange: { from: number; to: number };
  totalSnapshots: number;
  consciousnessDistribution: { C0: number; C1: number; C2: number };
  avgActivation: number;
  avgConfidence: number;
  avgMetaCogConfidence: number;
  avgMetaDPrime: number;
  avgEfficiency: number;
  avgLoad: number;
  loadTrend: "rising" | "falling" | "stable";
  trendDirection: "rising" | "falling" | "stable";
}

const DEFAULT_MAX_SIZE = 10000;
const DEFAULT_MAX_AGE_MS = 86400000; // 24 hours

export class StateHistory {
  private records: HistoryRecord[] = [];
  private maxSize: number;
  private maxAgeMs: number;

  constructor(config?: { maxSize?: number; maxAgeMs?: number }) {
    this.maxSize = config?.maxSize ?? DEFAULT_MAX_SIZE;
    this.maxAgeMs = config?.maxAgeMs ?? DEFAULT_MAX_AGE_MS;
  }

  record(snapshot: CognitiveSnapshot, trigger: HistoryRecord["trigger"]): HistoryRecord {
    const record: HistoryRecord = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      snapshot,
      trigger,
      timestamp: snapshot.timestamp,
    };
    this.records.push(record);
    if (this.records.length > this.maxSize) {
      this.records = this.records.slice(-this.maxSize);
    }
    return record;
  }

  query(options?: { from?: number; to?: number; limit?: number }): HistoryRecord[] {
    let results = [...this.records];
    if (options?.from !== undefined) {
      results = results.filter(r => r.timestamp >= options.from!);
    }
    if (options?.to !== undefined) {
      results = results.filter(r => r.timestamp <= options.to!);
    }
    results.sort((a, b) => b.timestamp - a.timestamp);
    if (options?.limit !== undefined && options.limit > 0) {
      results = results.slice(0, options.limit);
    }
    return results;
  }

  exportTrend(from: number, to: number): TrendReport {
    const windowRecords = this.query({ from, to });
    if (windowRecords.length === 0) {
      return {
        timeRange: { from, to },
        totalSnapshots: 0,
        consciousnessDistribution: { C0: 0, C1: 0, C2: 0 },
        avgActivation: 0, avgConfidence: 0, avgMetaCogConfidence: 0,
        avgMetaDPrime: 0, avgEfficiency: 0, avgLoad: 0, loadTrend: "stable",
        trendDirection: "stable",
      };
    }

    const dist = { C0: 0, C1: 0, C2: 0 };
    let sumActivation = 0, sumConfidence = 0, sumMetaCog = 0, sumMetaD = 0, sumEfficiency = 0, sumLoad = 0, loadCount = 0;
    let metaDCount = 0;

    for (const r of windowRecords) {
      dist[r.snapshot.consciousnessLevel]++;
      sumActivation += r.snapshot.c0.activation;
      sumConfidence += r.snapshot.c1.confidence;
      sumMetaCog += r.snapshot.c2.metacognitiveConfidence;
      if (r.snapshot.metaD) {
        sumMetaD += r.snapshot.metaD.metaDPrime;
        sumEfficiency += r.snapshot.metaD.efficiency;
        metaDCount++;
      }
      if (r.snapshot.load) {
        sumLoad += r.snapshot.load.score;
        loadCount++;
      }
    }

    const n = windowRecords.length;
    const half = Math.floor(n / 2);
    const firstHalfAvg = windowRecords.slice(0, half).reduce((s, r) => s + r.snapshot.c1.confidence, 0) / (half || 1);
    const secondHalfAvg = windowRecords.slice(half).reduce((s, r) => s + r.snapshot.c1.confidence, 0) / (n - half || 1);
    const loadFirstHalf = windowRecords.slice(0, half).reduce((s, r) => s + (r.snapshot.load?.score ?? 0), 0) / (half || 1);
    const loadSecondHalf = windowRecords.slice(half).reduce((s, r) => s + (r.snapshot.load?.score ?? 0), 0) / (n - half || 1);
    const loadTrend = loadSecondHalf - loadFirstHalf > 0.05 ? "rising" : loadSecondHalf - loadFirstHalf < -0.05 ? "falling" : "stable";
    const trend = secondHalfAvg - firstHalfAvg > 0.05 ? "rising" : secondHalfAvg - firstHalfAvg < -0.05 ? "falling" : "stable";

    return {
      timeRange: { from, to },
      totalSnapshots: n,
      consciousnessDistribution: dist,
      avgActivation: Math.round((sumActivation / n) * 1000) / 1000,
      avgConfidence: Math.round((sumConfidence / n) * 1000) / 1000,
      avgMetaCogConfidence: Math.round((sumMetaCog / n) * 1000) / 1000,
      avgMetaDPrime: metaDCount > 0 ? Math.round((sumMetaD / metaDCount) * 1000) / 1000 : 0,
      avgEfficiency: metaDCount > 0 ? Math.round((sumEfficiency / metaDCount) * 1000) / 1000 : 0,
      avgLoad: loadCount > 0 ? Math.round((sumLoad / loadCount) * 1000) / 1000 : 0,
      loadTrend: loadTrend as TrendReport["loadTrend"],
      trendDirection: trend as TrendReport["trendDirection"],
    };
  }

  prune(): number {
    if (this.maxAgeMs <= 0) return 0;
    const cutoff = Date.now() - this.maxAgeMs;
    const before = this.records.length;
    this.records = this.records.filter(r => r.timestamp >= cutoff);
    return before - this.records.length;
  }
}
