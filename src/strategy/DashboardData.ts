import { type DashboardExport, CogStrategy } from "../types";
import { StrategyFeedback } from "./StrategyFeedback";
import { ABEvaluator } from "./ABEvaluator";
import { DecisionTracker } from "./DecisionTracker";
import { StrategySelector } from "./StrategySelector";

export function generateDashboardData(feedback: StrategyFeedback, evaluator: ABEvaluator, tracker: DecisionTracker, selector: StrategySelector): DashboardExport {
  const strategies: CogStrategy[] = [CogStrategy.Focused, CogStrategy.Exploratory, CogStrategy.Conservative];
  const strategyStats: Record<string, any> = {};
  for (const s of strategies) { strategyStats[s] = feedback.getStats(s); }
  return { version: "6.5.0", generatedAt: Date.now(), strategyStats: strategyStats as any, abComparison: evaluator.compare(), decisionQuality: { score: tracker.calculateQualityScore(), history: tracker.getHistory(10) }, weightEvolution: selector.getWeights() };
}
