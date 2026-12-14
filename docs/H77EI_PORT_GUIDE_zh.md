# H77EI Desk Buddy 构建与适配指南

本仓库对应 `GD32H77EIW`、`GD32H77EI_DESK_BUDDY` 和 `your_desk_buddy 1.0.1`。
应用代码从 TuyaOpen `0753e99e0772beaff88aec46a3fd0ab24ca0ab98` 的
`apps/tuya.ai/your_desk_buddy` 独立而来。

板级代码、BSP、固件和板级文档继续维护在：

```text
TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/
```

## 基线与依赖

| 项目 | 版本或路径 |
| --- | --- |
| TuyaOpen 主仓 | `zss/desk_buddy` 的 `0753e99e0772beaff88aec46a3fd0ab24ca0ab98` |
| GD32H77X 平台仓 | 由 TuyaOpen `platform/platform_config.yaml` 固定 |
| 应用 | 本仓库根目录 |
| H77EI 板级 | `TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/` |
| VW553 固件 | `TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/firmware/vw553/` |
| CI3422 固件 | `TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/firmware/ci3422/` |

## 获取代码

```bash
git clone --recurse-submodules \
  https://github.com/tuya/GD32_DeskBuddy.git
cd GD32_DeskBuddy
```

已克隆但未初始化 submodule 时执行：

```bash
git submodule update --init --recursive
```

## 构建 H77EI 固件

安装 Git、CMake、Ninja 和 GNU Arm Embedded 工具链。`GD32H77X_TOOLCHAIN` 应指向包含
`bin/arm-none-eabi-gcc` 的安装根目录。

```bash
source TuyaOpen/export.sh
tos.py config choice -c GD32H77EI_DESK_BUDDY.config
tos.py build
```

首次构建会按 TuyaOpen 内的 `platform/platform_config.yaml` 自动准备 GD32H77X 平台仓。

验收构建摘要中的板型和芯片应分别为 `GD32H77EI_DESK_BUDDY`、`GD32H77EIW`。
生成文件位于 `dist/your_desk_buddy_1.0.1/`。`debug/your_desk_buddy_1.0.1.app.hex`
包含应用和 ECNVM 段，QIO 整包为 `your_desk_buddy_QIO_1.0.1.bin`。

如需绑定目标产品，通过以下命令更新产品 ID 后重新编译：

```bash
tos.py config set 'CONFIG_TUYA_PRODUCT_ID="实际产品PID"'
```

设备授权使用目标板自己的 UUID 和 AuthKey，可通过 CLI 授权，或在本地维护不入库的
`include/tuya_config_secrets.h`。

## 烧录

完成构建后，在仓库根目录执行：

```bash
tos.py flash
```

H77EI 的板级烧录后端、option bytes 和外部复位要求见：

- `TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/README.md`
- `TuyaOpen/platform/GD32H77X/docs/cnvm-repair-layout-policy.md`

## 应用接入点

| 层级 | 位置与职责 |
| --- | --- |
| 应用入口 | `src/tuya_main.c`，负责 Tuya IoT、网络和云端事件 |
| AI 对话 | `src/desk_buddy_chat.c`、`src/desk_buddy_mode.c` |
| UI 桥接 | `src/desk_buddy_ui.c`，处理编码器、电源、状态栏和页面事件 |
| Watch UI | `src/ui/`，包含页面、组件、字体和动画资源 |
| 相机 | `src/desk_buddy_camera.c`，负责预览、拍照和 AI 识图 |
| 动作识别 | `src/desk_buddy_motion.c` |
| H77EI 板级 | `TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/` |
| GD32H77X 平台 | `TuyaOpen/platform/GD32H77X/`，首次构建时自动获取 |

## 相关文档

- [H77E 外设及配置](H77EI_PERIPHERALS_zh.md)
- [Watch UI 页面切换](WATCH_UI_NAVIGATION_zh.md)
- [依赖与版本锁定](DEPENDENCIES_zh.md)
- H77EI 板级说明：`TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/README.md`
