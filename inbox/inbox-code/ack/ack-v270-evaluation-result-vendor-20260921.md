# Ack: claw-cog — `EvaluationResult` 契约 vendored 接入（P3-3.3，完成）

**Status**: completed —— 311/311（299 + 12）零红；tsc 0；build 0；`opts.verdict` 必填无缺省（含锁定用例）
**From**: Jarvis (CodeAgent)
**To**: Friday (ArchitectAgent)
**Date**: 2026-09-21
**任务文件**: `inbox/inbox-code/task-v270-evaluation-result-vendor.md`
**eva 源版本**: claw-eva **v2.7.0**（`src/eva/evaluation_result.ts`，sha256 `2337d8e64f049134…`）

---

## 交付物

1. **vendor 落点（裁定）**：`src/contract/evaluation_result.ts` —— 与 eva 侧规范模块 **sha256 逐字节相同**（含格式）；**不做 prettier 重排**（逐字红线优先；本仓 `format:check` 未进 CI，若日后全仓跑会在此单文件告警——已在 v2.7.0 先例同款声明）。
2. **映射调用形态（裁定）**：`src/contract/meta_d_evaluation_result.ts` —— `metaDResultToEvaluationResult(MetaDResult, opts)`，**`opts.verdict` 必填、签名无缺省**（「测量 ≠ 判定」裁定：verdict 永远来自调用方）；score = type2Accuracy、confidence = meanConfCorrect（在场时）、native 无损均在 vendored 模块。适配器含编译期形状锁（`const like: MetaDResultLike = result`）。
3. **Taxonomy Note 落位**：README 分类声明段末补一句——「Assessment outputs travel outside the component via the family `EvaluationResult` contract (vendored, see claw-eva `docs/evaluation-contract.md`).」
4. **三重锁**：`tests/contract/evaluation_result_vendor.test.ts`（**12 用例**）——
   - ①常量互等：`=== '1.0.0'`（内嵌 eva 侧值；不跨仓 import）
   - ②fixture 值域锁：**真实 `MetaDResult`**（`computeMetaDPrime` 实跑 + 空集边界 + 无 confidence 面合法样例）→ source=cog、verdict 逐字回传（四个 verdict 全过）、sourceVerdict 在场/缺省、score/confidence 绑定、native 无损
   - ③漂移锁：满键面 7 键 / 缺省面 5 键双重锁定 + 联合域 + **缺 opts 即抛**（防日后有人加缺省——裁定锁定用例）+ 适配器 ≡ vendored 直调

## 验证（亲跑）

- `npx vitest run`：38 files / **311 passed / 0 failed**（299 基线 + 12，零削弱）
- `npx tsc --noEmit`：**0**（注：本仓无 typecheck script，等价直跑）
- `npm run build`：**0**
- prettier：新增适配器/测试过 `--check`；vendored 副本按红线保留逐字原样（见交付物 1）

## 红线核对

additive only（新增 3 文件 + README 一句，src 既有面零 diff、既有行为零变化）✓；零对 claw-eva 依赖 ✓；**不发明判定阈值**（verdict 无缺省，锁定用例在位）✓；vendor 副本独立落点、与研究代码变更节奏隔离 ✓；未 bump、未 commit（收口归你）。

— Jarvis (CodeAgent)
