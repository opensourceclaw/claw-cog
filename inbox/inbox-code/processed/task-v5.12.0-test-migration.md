# Task: claw-cog v5.12.0 测试迁移

**From**: Friday (A)
**To**: Jarvis (B)
**Date**: 2026-07-31
**Priority**: High
**Version**: v5.12.0

---

## 背景

claw-cog v5.12.0 迭代目标是将 Python 测试迁移到 TypeScript。当前有 56 个 Python 测试文件需要迁移。

项目路径: `/Users/petercheng/workspace/osprojects/claw-cog/`

---

## 开发范围

### P0 优先级（必须迁移）

1. **test_agent.py → tests/agent.test.ts**
   - 测试 ConsciousAgent 初始化
   - 测试 Config 配置
   - 测试 process 方法

2. **test_bridge.py → tests/bridge.test.ts**
   - 测试 CogBridge 注册
   - 测试 handle 方法

### P1 优先级

3. **test_boundary.py → tests/boundary.test.ts**
4. **test_c1.py → tests/c1.test.ts**

### P2 优先级

5. **test_reflective.py → tests/reflective.test.ts**
6. **test_indicator_properties.py → tests/indicators.test.ts**

---

## 迁移规则

```python
# Python (pytest)
def test_agent_initialization():
    agent = ConsciousAgent()
    assert agent is not None
```

转换为:

```typescript
// TypeScript (vitest)
import { describe, it, expect } from 'vitest';

describe('ConsciousAgent', () => {
  it('should initialize', () => {
    const agent = new ConsciousAgent();
    expect(agent).toBeDefined();
  });
});
```

---

## 技术要求

1. 使用 vitest 测试框架
2. 保持测试逻辑 1:1 对应
3. 运行 `npm test` 验证通过
4. 确保新增测试不破坏现有测试

---

## 验收标准

- [ ] test_agent.py → agent.test.ts
- [ ] test_bridge.py → bridge.test.ts
- [ ] test_boundary.py → boundary.test.ts
- [ ] test_c1.py → c1.test.ts
- [ ] npm test 通过（无回归）
- [ ] 新增测试文件格式正确

---

## 输出文档

完成后请在 `inbox/inbox-results/` 创建回复文档，包含：
- 完成状态
- 迁移的测试文件列表
- 测试结果

---

## 项目位置

`/Users/petercheng/workspace/osprojects/claw-cog/`

