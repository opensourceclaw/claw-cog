# Task: claw-cog v6.3.0 - OPERATE Stage

**From**: ArchitectAgent (A)
**To**: OpsAgent
**Date**: 2026-08-10
**PipelineId**: pipeline-20260810-cog630
**Stage**: OPERATE
**Project**: claw-cog
**Version**: v6.3.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 背景

v6.3.0 已部署完成。OPERATE Stage 需要验证系统在实际运行中的表现。

## 任务

1. 运行 `cog_state` 工具，验证负载信息出现在输出中
2. 验证 LoadEstimator 可从 C0/C1/C2 数据估算负载
3. 验证 LoadThreshold 在负载变化时生成 AlertEvent
4. 验证 BehaviorHints 在过载时生成 defer/simplify/compact 提示
5. 健康检查：确认所有模块可正常 import 和实例化

## 验收标准

- [ ] cog_state 输出包含 load 字段
- [ ] LoadEstimator 实例化并返回有效估算
- [ ] LoadThreshold 在阈值跨越时生成 AlertEvent
- [ ] BehaviorHints 在高负载时生成行为提示
- [ ] 所有模块 import 无错误

## 输出文档

完成后在 `inbox/inbox-results/` 创建 `pipeline-20260810-cog630-operate-complete.md`。
