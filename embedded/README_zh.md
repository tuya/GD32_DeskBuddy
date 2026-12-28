# GD32 Desk Buddy

[English](README.md)

面向 `GD32H77EI_DESK_BUDDY`（主控 `GD32H77EIW`）的桌面陪伴设备应用，基于
TuyaOpen AI Chat 组件，采用基于 LVGL v9 的 360 × 360 圆形屏界面。

本工程移植自 TuyaOpen 的 `apps/tuya.ai/your_desk_buddy`。详见[相册、产测与外置资源说明](docs/APPLICATION_zh.md)和[界面操作指南](docs/WATCH_UI_NAVIGATION_zh.md)。**重刷外置资源镜像会覆盖相册，请先备份照片。**

## 主要功能

- **语音对话**：按住说话，完成录音、云端识别、AI 回复和语音播放。
- **设备配网**：支持 BLE 和 Wi-Fi 配网，并显示配网进度。
- **云端校时**：联网后同步 UTC，离线时由 RTC 保持时间。
- **OTA 升级**：检查云端新版本，展示下载与升级进度，完成后重启。
- **AI 识图**：使用 OV5640 拍照并上传云端识别，显示结果。
- **本地相册**：保存设备拍摄的照片，支持翻页浏览。
- **2048 游戏**：支持触摸滑动操作、重新开始和返回主页。
- **系统设置**：调整音量、亮度、编码器音效，查看版本和解除绑定。
- **RTC 时间**：使用 PCF8563 保持时间，支持断网继续走时。
- **SC7A20 动作识别**：识别摇晃、倾斜、拿起和加速动作并驱动动画。
- **状态栏**：显示时间、网络、电量和充电状态。

## 目录

| 路径 | 用途 |
| --- | --- |
| `src/tuya_main.c` | 应用入口、Tuya IoT、网络和云端事件 |
| `src/desk_buddy_chat.c` | Desk Buddy 聊天入口、音频和事件分发 |
| `src/desk_buddy_mode.c` | Desk Buddy 自定义 HOLD 模式状态机 |
| `src/desk_buddy_ui.c` | UI、编码器、电源和业务状态桥接 |
| `src/desk_buddy_camera.c` | OV5640 预览、拍照和 AI 识图 |
| `src/desk_buddy_motion.c` | SC7A20 动作识别 |
| `src/ui/` | 应用 UI 页面、组件、字体和动画资源 |
| `config/GD32H77EI_DESK_BUDDY.config` | H77EI 应用配置 |
| `TuyaOpen/` | TuyaOpen submodule |

## 文档

- [H77E 产品说明书](../docs/说明书-H77E修订版20261211.pdf)

## 使用说明

本文说明如何从零拉取本仓库、搭建编译环境、编译 H77EI Desk Buddy 固件、烧录到设备并检查运行状态。

适用对象：

| 项目 | 说明 |
| --- | --- |
| 应用 | `gd32_desk_buddy 1.0.1` |
| 主目标板 | `GD32H77EI_DESK_BUDDY` |
| 主控 | `GD32H77EIW` |
| TuyaOpen | `82a58a112170e23ce76983e356c074e564aa84bd`，分支 `zss/desk_buddy` |
| 支持环境 | Linux、Windows 10/11 PowerShell、Windows CMD；macOS 暂不支持 |
| 烧录、串口与板级接线 | 由 TuyaOpen 板级配置决定，见 H77EI 板级说明 |

## 1. 准备硬件和板级资料

本应用不定义烧录后端、调试串口、波特率、调试器型号或板级接线。开始前先阅读：

- [H77EI 板级说明](TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/README.md)
- [VW553 固件说明](TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/firmware/vw553/README.md)
- [CI3422 固件说明](TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/firmware/ci3422/README.md)

按板级文档准备主板、供电、调试/串口工具、无线模块和语音模块，并确认配套固件版本匹配。

## 2. 拉取代码

推荐递归克隆，确保应用和 TuyaOpen submodule 使用固定提交：

```bash
git clone --recurse-submodules \
  https://github.com/tuya/GD32_DeskBuddy.git

cd GD32_DeskBuddy
```

如果已经克隆但 submodule 未初始化：

```bash
git submodule update --init --recursive
```

检查版本：

```bash
git submodule status
git -C embedded/TuyaOpen rev-parse HEAD
```

TuyaOpen commit 应为：

```text
82a58a112170e23ce76983e356c074e564aa84bd
```

如果公司网络不能直接访问 HTTPS，可改用 SSH：

```bash
git clone --recurse-submodules \
  git@github.com:tuya/GD32_DeskBuddy.git
```

## 3. 搭建编译环境

从仓库根目录进入固件目录。后续命令均在此目录下执行。

```bash
cd embedded
```

当前支持 Linux、Windows 10/11 PowerShell 和 Windows CMD。macOS 暂不支持。

首次初始化会下载 uv、Python、TuyaOpen Python 依赖和构建工具，需要能够访问网络。

### 3.1 Windows PowerShell

前置工具：

- PowerShell 5.1 或更高版本；
- Git；
- CMake；
- Ninja；
- GNU Arm Embedded Toolchain 10.3.1；
- 板级所需的烧录器和 USB 转串口驱动。

在 `embedded/` 目录打开 PowerShell，设置工具链路径：

```powershell
$env:GD32H77X_TOOLCHAIN = "C:\tools\gcc-arm-none-eabi-10.3-2021.10"
```

如果 PowerShell 禁止执行脚本，可为当前终端临时放行：

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

初始化 TuyaOpen 环境。必须使用点号加载，使环境变量保留在当前 PowerShell 会话：

```powershell
. .\TuyaOpen\export.ps1
```

验证 `tos.py`：

```powershell
tos.py --help
```

关闭 PowerShell 后环境变量会失效，下次构建需要重新执行 `. .\TuyaOpen\export.ps1`。

### 3.2 Windows CMD

不使用 PowerShell 时，可以直接通过 CMD 批处理初始化环境。Windows 自带的 PowerShell 会被脚本内部调用，用户无需手工进入 PowerShell。

在 `embedded/` 目录执行：

```bat
TuyaOpen\export.bat
```

批处理会完成环境初始化，打开一个新的已激活 CMD 窗口，并切换到 TuyaOpen 目录。进入新窗口后，先回到 `embedded/` 目录：

```bat
cd /d "C:\path\to\GD32_DeskBuddy\embedded"
```

然后验证：

```bat
tos.py --help
```

关闭该 CMD 窗口后环境失效。下次构建时重新运行 `TuyaOpen\export.bat`，再回到 `embedded/` 目录。

### 3.3 Linux

安装基础工具：

```bash
sudo apt update
sudo apt install -y \
  git build-essential cmake ninja-build make \
  python3 python3-venv libusb-1.0-0
```

设置 ARM 工具链：

```bash
export GD32H77X_TOOLCHAIN=/opt/gcc-arm-none-eabi-10.3-2021.10
```

确认编译器可用：

```bash
"$GD32H77X_TOOLCHAIN/bin/arm-none-eabi-gcc" --version
```

按调试器和串口工具要求配置 udev 及用户组权限。常见用户组为 `dialout` 和
`plugdev`，具体设备要求以板级文档为准。

从 `embedded/` 目录初始化 TuyaOpen 环境：

```bash
source TuyaOpen/export.sh
```

验证 `tos.py`：

```bash
tos.py --help
```

重新打开终端后需要再次执行 `source TuyaOpen/export.sh`。

### 3.4 环境说明

- `source TuyaOpen/export.sh`、`. .\TuyaOpen\export.ps1` 和 `TuyaOpen\export.bat` 只初始化当前终端会话。
- 第一次执行 `tos.py build` 时，平台准备阶段会安装板级构建和烧录所需工具。
- 当前 TuyaOpen 作为 submodule 时，`tos.py check` 可能因 `.git` 是文件而不是目录而
  报告 hooks 路径错误。这不影响正常的 `config choice` 和 `build`。

## 4. 编译 H77EI 固件

环境初始化完成后，Linux、Windows PowerShell 和 Windows CMD 使用相同的 `tos.py` 命令。

### 4.1 选择 H77EI 配置

```bash
tos.py config choice -c GD32H77EI_DESK_BUDDY.config
```

首次选择后会在 `embedded/` 目录生成不入库的 `app_default.config`。

### 4.2 设置产品 ID

默认产品 ID 位于：

```text
config/GD32H77EI_DESK_BUDDY.config
```

如需切换到自己的产品，在编译前执行：

```bash
tos.py config set 'CONFIG_TUYA_PRODUCT_ID="你的产品PID"'
```

### 4.3 开始编译

```bash
tos.py build
```

首次编译时，TuyaOpen 会根据 `TuyaOpen/platform/platform_config.yaml` 自动拉取 GD32H77X 平台仓。当前固定平台提交为：

```text
46ce131f81e422ba73928967aadd08dd28f56d7c
```

成功的构建摘要应包含：

```text
Platform  : GD32H77X
Chip      : GD32H77EIW
Board     : GD32H77EI_DESK_BUDDY
Project   : gd32_desk_buddy
Version   : 1.0.1
```

产物目录：

```text
dist/gd32_desk_buddy_1.0.1/
```

主要文件：

| 文件 | 用途 |
| --- | --- |
| `gd32_desk_buddy_QIO_1.0.1.bin` | 完整 QIO 烧录包 |
| `gd32_desk_buddy_UG_1.0.1.bin` | 升级包 |
| `debug/gd32_desk_buddy_1.0.1.app.hex` | 应用与 ECNVM 调试镜像 |
| `debug/gd32_desk_buddy_1.0.1.elf` | ELF 调试文件 |
| `debug/gd32_desk_buddy_1.0.1.map` | 链接 MAP |

### 清理构建目录

```bash
tos.py clean
```

## 5. 烧录固件

编译完成后，在 `embedded/` 目录执行：

```bash
tos.py flash
```

烧录后端、设备端口、调试器选择、复位方式和额外参数均由当前选择的板级及平台配置决定。应用层统一使用 `tos.py flash`。

如果板级要求额外的复位、烧录前准备或产线参数，请遵循：

- [H77EI 板级说明](TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/README.md)

## 6. 设备授权

推荐先完成固件烧录，再通过设备 CLI 写入授权码。

### 6.1 运行时授权

烧录并启动设备后，通过调试串口运行：

```bash
tos.py monitor
```

在 CLI 中输入：

```text
auth <UUID> <AUTHKEY>
```

授权成功后重启设备。若模组出厂时已经烧录 TuyaOpen 授权码，可以跳过此步骤。

### 6.2 编译时预置授权码

如果需要在固件中预置授权码，应在编译和烧录前完成：

```bash
cp include/tuya_config_secrets.h.example \
  include/tuya_config_secrets.h
```

填写：

```c
#define TUYA_OPENSDK_UUID    "实际UUID"
#define TUYA_OPENSDK_AUTHKEY "实际AuthKey"
```

然后重新编译并烧录：

```bash
tos.py build
tos.py flash
```

`include/tuya_config_secrets.h` 已被忽略，不能提交到仓库。

## 7. 运行和检查

### 7.1 查看运行日志

在 `embedded/` 目录执行：

```bash
tos.py monitor
```

`monitor` 会根据当前板级配置选择串口和日志参数。检测到多个串口时，可以显式指定：

```bash
tos.py monitor -p <PORT>
```

保存日志：

```bash
tos.py monitor -l run.log
```

板级调试串口、引脚和波特率请查阅 H77EI 板级资料，不在应用层重复定义。

### 7.2 检查启动日志

正常情况下应看到类似检查点：

- H77EI/GD32H77X 平台启动日志；
- PSRAM 初始化和内存池信息；
- LCD 初始化、清屏和背光启动；
- 触摸、编码器、SC7A20 和 RTC 初始化；
- AT 传输链路建立；
- Wi-Fi/网络状态；
- AI 客户端或 Tuya 云端连接信息。

如果屏幕正常但云端无连接，优先检查产品 ID、设备授权、Wi-Fi 配网和 VW553 固件版本。

### 7.3 设备界面

设备启动后依次播放启动动画，进入应用主页。主要操作：

- 旋转编码器切换或调整页面；
- 短按和长按编码器触发页面操作；
- 触摸滑动切换页面；
- 按住说话进行 AI 对话；
- 在设置页进行配网、音量、亮度、版本和 OTA 操作；
- 相机页支持预览、拍照和 AI 识图。


### 7.4 首次配网

根据屏幕配网页面提示，用涂鸦智能 App 完成 BLE 或 Wi-Fi 配网。配网完成后检查：

- 状态栏网络图标；
- 串口 Wi-Fi 和 MQTT 日志；
- AI 服务连接日志；
- 设备是否完成云端绑定。

产品 ID、TuyaOpen 授权码和设备绑定关系必须匹配，否则无法完成云端连接。

## 8. 常见问题

### submodule 目录为空

```bash
git submodule update --init --recursive
```

### 首次编译无法拉取 GD32H77X 平台

检查 Git、网络代理和：

```text
TuyaOpen/platform/platform_config.yaml
```

平台会被拉取到：

```text
TuyaOpen/platform/GD32H77X/
```

### 找不到 `arm-none-eabi-gcc`

确认在执行 `source TuyaOpen/export.sh` 前设置：

```bash
export GD32H77X_TOOLCHAIN=/opt/gcc-arm-none-eabi-10.3-2021.10
```

### `tos.py flash` 提示设备无响应

- 根据板级说明检查烧录后端、端口、复位方式和调试器连接；
- 检查目标板供电；
- 确认没有其他烧录或调试进程占用设备。

### 串口没有日志

- 根据板级说明核对调试串口、引脚和波特率；
- 确认当前用户有串口设备访问权限；
- 确认固件烧录后设备已经复位；
- 检查 TX/RX 是否交叉连接。

### 设备无法连接 Tuya 云

- 检查 `CONFIG_TUYA_PRODUCT_ID`；
- 检查 UUID 和 AuthKey；
- 检查 VW553 是否使用匹配固件；
- 检查热点和网络访问；
- 检查设备是否已经绑定到正确的产品。
