# Task: claw-cog v6.3.0 - Unit Test SubStage

**From**: ArchitectAgent (A)
**To**: CodeAgent (B)
**Date**: 2026-08-10
**PipelineId**: pipeline-20260810-cog630
**Stage**: CODE
**SubStage**: unit-test
**Project**: claw-cog
**Version**: v6.3.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 背景

Code-review 已通过（见 `inbox/inbox-design-review/pipeline-20260810-cog630-code-review.md`）。

三个新模块 + 三个测试文件已就位。unit-test SubStage 需要确认测试覆盖完整。

## 任务

1. 运行 `npx vitest run` 确认所有测试通过
2. 检查测试覆盖率是否满足要求：
   - LoadEstimator: 全/部分/空数据、分数计算、级别分类、可配置权重
   - LoadThreshold: 级别变更检测、null 返回、previousLevel 追踪、自定义配置
   - BehaviorHints: 空返回、simplify/compact/defer 生成、alert 优先级提升、突发尖峰
3. 如有遗漏的边界用例，补充测试
4. 确认 `npx tsc --noEmit` 零错误

## 验收标准

- [ ] 所有测试通过（23+ 文件，251+ 测试）
- [ ] 构建零错误
- [ ] 无回归

## 输出文档

完成后在 `inbox/inbox-results/` 创建 `pipeline-20260810-cog630-unit-test-complete.md`。
