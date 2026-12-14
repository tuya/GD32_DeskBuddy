# 依赖与版本锁定

本仓库只维护 Desk Buddy 应用代码和应用文档。TuyaOpen、Desk Buddy 板级代码和
GD32H77X 平台配置由 `TuyaOpen` submodule 提供。

## 固定版本

| 项目 | 来源 | 固定版本 |
| --- | --- | --- |
| TuyaOpen | `https://github.com/tuya/TuyaOpen.git` | `0753e99e0772beaff88aec46a3fd0ab24ca0ab98` |
| TuyaOpen 分支记录 | `zss/desk_buddy` | `.gitmodules` 中的 `branch` |
| GD32H77X 平台 | `https://github.com/tuya/TuyaOpen-GD32H77x.git` | 由 TuyaOpen `platform/platform_config.yaml` 固定 |
| 应用基线 | `apps/tuya.ai/your_desk_buddy` | 与 TuyaOpen commit 相同 |

submodule 的实际版本由父仓库 gitlink 决定。`.gitmodules` 中的 `branch` 只用于说明
后续更新来源，不会让普通 clone 自动跟随分支最新提交。

## 初始化

```bash
git submodule update --init --recursive
```

检查 submodule 是否处于固定提交：

```bash
git submodule status
```

输出开头不应带 `-`、`+` 或 `U`。

## 升级 TuyaOpen

升级必须显式切换 commit，禁止在构建脚本中自动跟随分支：

```bash
git -C TuyaOpen fetch origin zss/desk_buddy
git -C TuyaOpen checkout <新的commit>
git add TuyaOpen
git commit -m "build: upgrade TuyaOpen dependency"
```

升级后应重新执行完整构建和实板验证。若 TuyaOpen 内的
`platform/platform_config.yaml` 同步修改了平台 commit，也必须在同一次依赖升级中
记录和验证。

## GD32H77X 平台

平台仓位于：

```text
TuyaOpen/platform/GD32H77X/
```

该目录由 TuyaOpen 构建工具按 `platform_config.yaml` 自动克隆，不属于本仓库的
submodule，也不应手工提交到应用仓库。
