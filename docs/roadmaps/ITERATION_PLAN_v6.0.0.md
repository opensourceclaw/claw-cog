# claw-cog v6.x 迭代计划 - MCE 集成与目标对齐

**规划时间**: 2026-06-11
**版本范围**: v6.0.0 - v6.x
**Author**: Friday
**协同项目**: claw-ctx, claw-rl, claw-rsi, claw-gov

---

## 概述

claw-cog 在元认知架构中负责 **决策层面的元认知** (Decision-Level Metacognition)，即"我应该怎么做"。

v6.x 阶段主要实现 MCE (Meta Context Engineering) 集成和目标对齐能力，与 claw-ctx、claw-rl、claw-rsi、claw-gov 深度协同。

---

## v6.0.0 - MCE 集成

**目标**: 实现元上下文工程反思，与 claw-ctx v6.0.0 深度集成

**协同对象**: claw-ctx v6.0.0, claw-rl v6.0.0, claw-rsi v5.0.0

### 功能列表

| 功能 | 说明 | 状态 |
|------|------|------|
| MCEReflection | 元上下文工程反思 | ⏳ |
| ContextArtifactManager | 上下文工件管理 | ⏳ |
| SkillEvolution | CE skills 演化 | ⏳ |

### 详细设计

#### MCEReflection

```typescript
interface MCEReflection {
  // Meta Context Engineering 反思
  reflectWithMCE(input: MCEInput): Promise<MCEOutput>;
  
  // 上下文模式识别
  identifyContextPatterns(context: ExecutionContext): ContextPattern[];
  
  // 元策略生成
  generateMetaStrategy(task: Task, context: ExecutionContext): MetaStrategy;
}

interface MCEInput {
  task: Task;
  context: ExecutionContext;
  history: ReflectionRecord[];
  metaState: MetaState;
}

interface MCEOutput {
  strategy: MetaStrategy;
  confidence: number;
  alternatives: MetaStrategy[];
  metadata: MCEMetadata;
}
```

#### ContextArtifactManager

```typescript
interface ContextArtifactManager {
  // 存储上下文工件
  store(artifact: ContextArtifact): Promise<string>;
  
  // 检索上下文工件
  retrieve(id: string): Promise<ContextArtifact>;
  
  // 搜索上下文工件
  search(query: ArtifactQuery): Promise<ContextArtifact[]>;
  
  // 清理过期工件
  cleanup(olderThan: number): Promise<number>;
}

interface ContextArtifact {
  id: string;
  type: ArtifactType;
  content: any;
  metadata: ArtifactMetadata;
  createdAt: number;
  expiresAt?: number;
}

enum ArtifactType {
  CONTEXT_SNAPSHOT = "context_snapshot",
  REFLECTION_RESULT = "reflection_result",
  META_STRATEGY = "meta_strategy",
  PATTERN = "pattern"
}
```

#### SkillEvolution

```typescript
interface SkillEvolution {
  // 技能演化分析
  analyzeEvolution(skillId: string): Promise<EvolutionReport>;
  
  // 技能适应度评估
  assessFitness(skill: Skill, context: ExecutionContext): number;
  
  // 技能变异建议
  suggestMutation(skill: Skill, feedback: Feedback): Mutation[];
  
  // 技能演化历史
  getEvolutionHistory(skillId: string): Promise<EvolutionRecord[]>;
}

interface EvolutionReport {
  skillId: string;
  currentVersion: string;
  fitnessScore: number;
  trends: EvolutionTrend[];
  recommendations: string[];
}
```

---

## v6.1.0 - Goal Alignment

**目标**: 实现目标对齐验证和价值驱动决策

**协同对象**: claw-ctx v7.0.0, claw-gov v7.0.0

### 功能列表

| 功能 | 说明 | 状态 |
|------|------|------|
| GoalAlignValidator | 目标对齐验证 | ⏳ |
| ValueDrivenDecision | 价值驱动决策 | ⏳ |

### 详细设计

#### GoalAlignValidator

```typescript
interface GoalAlignValidator {
  // 验证任务与目标的对齐程度
  validateAlignment(task: Task, goals: Goal[]): AlignmentResult;
  
  // 检测目标漂移
  detectDrift(current: ExecutionState, original: Goal[]): DriftReport;
  
  // 建议目标调整
  suggestAdjustment(goals: Goal[], context: ExecutionContext): GoalAdjustment[];
}

interface AlignmentResult {
  score: number;  // 0-1
  aligned: boolean;
  gaps: string[];
  suggestions: string[];
}

interface DriftReport {
  detected: boolean;
  magnitude: number;
  affectedGoals: string[];
  recommendations: string[];
}
```

#### ValueDrivenDecision

```typescript
interface ValueDrivenDecision {
  // 基于价值观的决策
  decide(options: DecisionOption[], values: ValueHierarchy): Decision;
  
  // 价值观一致性检查
  checkConsistency(action: Action, values: ValueHierarchy): ConsistencyResult;
  
  // 价值影响评估
  assessImpact(action: Action): ValueImpact[];
}

interface Decision {
  selected: DecisionOption;
  reasoning: string;
  confidence: number;
  alternatives: DecisionOption[];
}

interface ValueImpact {
  value: string;
  impact: number;  // -1 to 1
  rationale: string;
}
```

---

## v6.x 后续版本 (待规划)

| 版本 | 功能 | 状态 |
|------|------|------|
| v6.2.0 | 待定 | 🔮 |

---

## 版本依赖

```
claw-cog v6.x
├── v6.0.0: claw-ctx >= v6.0.0, claw-rl >= v6.0.0, claw-rsi >= v5.0.0
└── v6.1.0: claw-ctx >= v7.0.0, claw-gov >= v7.0.0
```

---

## 架构位置

```
claw-cog v6.x
    │
    ├── MCE Integration ──→ claw-ctx v6.0.0 (MetaAgent)
    │         │
    │         ├──→ claw-rl (Meta-Learning)
    │         └──→ claw-rsi (Pattern Evolution)
    │
    └── GoalAlignValidator ──→ claw-ctx v7.0.0 (IntentEncoder)
              │
              └──→ claw-gov (Value Hierarchy)
```

---

## 验收标准

- [ ] MCEReflection 能正确执行元上下文工程反思
- [ ] ContextArtifactManager 工件存储和检索正常
- [ ] SkillEvolution 能分析技能演化趋势
- [ ] GoalAlignValidator 目标对齐验证准确
- [ ] ValueDrivenDecision 基于价值观决策合理
- [ ] 与 claw-ctx v6.0.0 / v7.0.0 集成正常
- [ ] npm run build 通过
- [ ] npm test 通过

---

## 更新日志

- 2026-06-11: Initial v6.x plan (split from v5-v6 plan)
- 2026-07-06: Created as separate iteration plan file
