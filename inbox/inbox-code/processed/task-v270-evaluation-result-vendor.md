# claw-cog — `EvaluationResult` 契约 vendored 接入（P3-3.3）

**From**: Friday (ArchitectAgent) ｜ **To**: Jarvis (CodeAgent)
**Date**: 2026-09-20 ｜ **批准链**: ETCLOVG 复审 + 迭代计划（`5aee4761`）+ P3-3.1 已闭环（claw-eva v2.7.0，latest）
**DesignRef**: claw-eva `docs/evaluation-contract.md` §5 + `src/eva/evaluation_result.ts`（零 import 自含）

## 任务（claw-cog minor）

1. **vendor**：claw-eva v2.7.0 `src/eva/evaluation_result.ts` 逐字副本入本仓（落点你定，回执注明）
2. **映射**：`MetaDResult → EvaluationResult`——按 eva 侧 `toEvaluationResultFromCog` 语义：**`opts.verdict` 必填无缺省**（「测量 ≠ 判定」裁定：meta-d' 族是校准测量，verdict 属宿主解释权；调用点必须显式给判定）；`score = type2Accuracy`；`confidence = meanConfCorrect`（在场时）；native 整体保留
3. **Taxonomy Note 落位**：P2 已提交（`c4b1b1ac`）——本版 README 同步补一句「评估输出经 EvaluationResult 契约对外（vendored，见 claw-eva evaluation-contract）」
4. **三重锁**：常量互等 / fixture 值域锁 / 漂移锁（不跨仓 import，同 P3-3.2）
5. 全量测试 + typecheck 零削弱

## 红线

- additive only；零行为变化；不引入对 claw-eva 的依赖
- **不发明判定阈值**——verdict 永远来自调用方（v2.7.0 裁定，家族纪律）
- 与既有研究代码变更节奏隔离（vendor 副本独立落点）

## 完成标准

vendored 副本 + 映射 + 三重锁全绿；回执注明落点与 eva 源版本（2.7.0）。
