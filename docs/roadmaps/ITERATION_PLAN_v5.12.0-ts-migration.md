# claw-cog v5.12.0 迭代计划 - TS 技术栈迁移

**规划时间**: 2026-07-31
**版本**: v5.12.0
**Author**: Friday
**Status**: In Progress

---

## 当前进度

### Phase 1: ESLint 错误修复 ✅

| 任务 | 状态 |
|------|------|
| npm run build | ✅ 通过 |
| npm test | ✅ 191 测试通过 |

### Phase 2: 测试迁移 ✅ (P0)

| 任务 | 状态 |
|------|------|
| test_agent.py → agent.test.ts | ✅ 完成 |
| test_bridge.py → bridge.test.ts | ✅ 完成 |
| 修复 API 不匹配 | ✅ 完成 |

### 测试结果

```
Test Files: 12 passed (12)
Tests: 191 passed (191)
```

---

## 剩余工作

### Phase 2: 测试迁移 (P1-P2)

- test_boundary.py → boundary.test.ts
- test_c1.py → c1.test.ts
- test_reflective.py → reflective.test.ts
- test_indicator_properties.py → indicators.test.ts

### Phase 3: 配置文件清理

- 删除 pyproject.toml
- 删除 .pytest_cache/

### Phase 4: 测试覆盖增强

- 语句覆盖 ≥80%
- 分支覆盖 ≥70%

---

## 验收标准

- [x] npm run build 通过
- [x] npm test 通过 (191 测试)
- [ ] npm run lint 通过
- [ ] Python 测试文件 ≤10 个
- [ ] 语句覆盖 ≥80%
- [ ] 分支覆盖 ≥70%

---

*Last Updated: 2026-07-31 14:45 GMT+8*
