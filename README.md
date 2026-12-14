# Your Desk Buddy

面向 `GD32H77EI_DESK_BUDDY`（主控 `GD32H77EIW`）的桌面陪伴设备应用。应用基于
TuyaOpen AI Chat 组件，使用 360 × 360 Watch UI，提供语音对话、配网、云校时、
OTA、AI 识图、相册、2048、设置、RTC、SC7A20 动作识别和状态栏。

本仓库将原 TuyaOpen `apps/tuya.ai/your_desk_buddy` 应用独立维护。应用源码、板级、
SDK 和平台配置统一以 TuyaOpen submodule `0753e99e0772beaff88aec46a3fd0ab24ca0ab98`
为基线。

## 目录

| 路径 | 用途 |
| --- | --- |
| `src/tuya_main.c` | 应用入口、Tuya IoT、网络和云端事件 |
| `src/desk_buddy_chat.c` | Desk Buddy 聊天入口、音频和事件分发 |
| `src/desk_buddy_mode.c` | Desk Buddy 自定义 HOLD 模式状态机 |
| `src/desk_buddy_ui.c` | UI、编码器、电源和业务状态桥接 |
| `src/desk_buddy_camera.c` | OV5640 预览、拍照和 AI 识图 |
| `src/desk_buddy_motion.c` | SC7A20 动作识别 |
| `src/ui/` | Watch UI 页面、组件、字体和动画资源 |
| `config/GD32H77EI_DESK_BUDDY.config` | H77EI 应用板型配置 |
| `config/GD32H779I_DESK_BUDDY.config` | H779I 应用板型配置 |
| `docs/` | 应用、外设和 Watch UI 说明 |
| `TuyaOpen/` | TuyaOpen submodule，提供 SDK、BSP 和平台配置 |

## 依赖

| 项目 | 固定版本 |
| --- | --- |
| TuyaOpen 分支 | `zss/desk_buddy` |
| TuyaOpen commit | `0753e99e0772beaff88aec46a3fd0ab24ca0ab98` |
| GD32H77X 平台 | 由 TuyaOpen `platform/platform_config.yaml` 固定 |

依赖升级和平台锁定说明见 [docs/DEPENDENCIES_zh.md](docs/DEPENDENCIES_zh.md)。

## 获取代码

```bash
git clone --recurse-submodules \
  https://github.com/tuya/GD32_DeskBuddy.git
cd GD32_DeskBuddy
```

已经克隆但未初始化 submodule 时执行：

```bash
git submodule update --init --recursive
```

## 编译

从仓库根目录初始化 TuyaOpen 环境。首次构建时，TuyaOpen 会按 submodule 内
`platform/platform_config.yaml` 自动准备 GD32H77X 平台仓。

```bash
source TuyaOpen/export.sh
tos.py config choice -c GD32H77EI_DESK_BUDDY.config
tos.py build
```

构建摘要中的板型和芯片应分别为 `GD32H77EI_DESK_BUDDY` 和 `GD32H77EIW`。
产物位于 `dist/your_desk_buddy_<版本>/`。

H779I 板型使用：

```bash
tos.py config choice -c GD32H779I_DESK_BUDDY.config
tos.py build
```

`app_default.config` 和 `include/tuya_config_secrets.h` 是本机构建文件，不纳入版本库。

## 设备授权

设备授权通过 CLI 写入，或在本地创建不入库的
`include/tuya_config_secrets.h`。产品 PID 使用 `CONFIG_TUYA_PRODUCT_ID` 配置。

## 文档

- [依赖与版本锁定](docs/DEPENDENCIES_zh.md)
- [H77EI 构建与适配指南](docs/H77EI_PORT_GUIDE_zh.md)
- [H77E 外设及配置](docs/H77EI_PERIPHERALS_zh.md)
- [Watch UI 页面切换](docs/WATCH_UI_NAVIGATION_zh.md)
