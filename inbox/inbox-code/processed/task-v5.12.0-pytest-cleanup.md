# Task: claw-cog v5.12.0 Python 测试清理

**From**: Friday (A)
**To**: Jarvis (B)
**Date**: 2026-07-31
**Priority**: Medium
**Version**: v5.12.0

---

## 背景

claw-cog v5.12.0 迭代目标：Python 测试文件 ≤10 个

当前状态：
- 已迁移: 6 个 TypeScript 测试 (agent, bridge, boundary, c1, reflective, indicators)
- 剩余: 32 个 Python 测试文件

---

## 任务

1. **评估哪些 Python 测试需要保留**
   - 与现有 TypeScript 测试重复的 → 可删除
   - 关键功能测试 → 迁移到 TypeScript
   - 辅助/工具测试 → 可删除

2. **清理策略**
   - 优先保留: test_c0.py, test_c2.py, test_meta_d.py, test_config.py
   - 可删除: test_*.py 中与现有测试重复的

3. **验收标准**
   - Python 测试文件 ≤10 个

---

## 项目位置

`/Users/petercheng/workspace/osprojects/claw-cog/`

---

## 输出

完成后在 inbox-results/ 报告：
- 删除的文件列表
- 保留的文件列表
- 当前剩余 Python 测试数量

