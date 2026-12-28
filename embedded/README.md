# GD32 Desk Buddy

[中文说明](README_zh.md)

A desktop companion application for `GD32H77EI_DESK_BUDDY` (MCU: `GD32H77EIW`).
It is built on the TuyaOpen AI Chat components and uses a 360 × 360 round
LVGL v9 user interface.

This application comes from TuyaOpen’s `apps/tuya.ai/your_desk_buddy`. See the [application and external storage guide (Chinese)](docs/APPLICATION_zh.md). **Back up photos before flashing the external asset image. It overwrites the album.**

## Main Features

- **Voice chat**: Press and hold to record, recognize speech in the cloud, receive an AI response, and play audio.
- **Device provisioning**: Supports BLE and Wi-Fi provisioning with progress feedback.
- **Cloud time sync**: Synchronizes UTC when online and keeps time through the RTC while offline.
- **OTA updates**: Checks for new versions, shows download and upgrade progress, and restarts after completion.
- **AI vision**: Captures images with the OV5640, uploads them for cloud recognition, and displays the result.
- **Local album**: Saves photos captured on the device and supports page-by-page browsing.
- **2048 game**: Supports touch gestures, restart, and return-to-home actions.
- **System settings**: Adjusts volume, brightness, and encoder sounds; shows version and unbind actions.
- **RTC time**: Keeps time with the PCF8563 and continues running while offline.
- **SC7A20 motion detection**: Detects shake, tilt, lift, and acceleration gestures and drives animations.
- **Status bar**: Displays time, network, battery, and charging status.

## Directory

| Path | Purpose |
| --- | --- |
| `src/tuya_main.c` | Application entry, Tuya IoT, network, and cloud events |
| `src/desk_buddy_chat.c` | Desk Buddy chat entry, audio, and event dispatch |
| `src/desk_buddy_mode.c` | Desk Buddy HOLD mode state machine |
| `src/desk_buddy_ui.c` | UI, encoder, power, and service bridge |
| `src/desk_buddy_camera.c` | OV5640 preview, capture, and AI vision |
| `src/desk_buddy_motion.c` | SC7A20 motion detection |
| `src/ui/` | Application UI pages, components, fonts, and animation assets |
| `config/GD32H77EI_DESK_BUDDY.config` | H77EI application configuration |
| `TuyaOpen/` | TuyaOpen submodule |

## Documentation

- [H77E product manual](../docs/说明书-H77E修订版20261211.pdf)

## User Guide

This guide covers cloning the repository, setting up the toolchain, building the H77EI Desk Buddy firmware, flashing it, and checking the running device.

| Item | Value |
| --- | --- |
| Application | `gd32_desk_buddy 1.0.1` |
| Primary board | `GD32H77EI_DESK_BUDDY` |
| MCU | `GD32H77EIW` |
| TuyaOpen | `82a58a112170e23ce76983e356c074e564aa84bd`, branch `zss/desk_buddy` |
| Supported environments | Linux, Windows 10/11 PowerShell, and Windows CMD; macOS is not supported |
| Flash, UART, and board wiring | Defined by the TuyaOpen board configuration; see the board documentation |

## 1. Hardware and Board Documentation

This application does not define the flash backend, debug UART, baud rate, probe model, or board wiring. Read the board documentation before starting:

- [H77EI board documentation](TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/README.md)
- [VW553 firmware](TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/firmware/vw553/README.md)
- [CI3422 firmware](TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/firmware/ci3422/README.md)

Prepare the board, power supply, required debug/UART tools, wireless module, and voice module according to the board documentation. Make sure all companion firmware versions match the board configuration.

## 2. Clone the Repository

Clone the repository recursively so the application and TuyaOpen submodule use the pinned commit:

```bash
git clone --recurse-submodules \
  https://github.com/tuya/GD32_DeskBuddy.git

cd GD32_DeskBuddy
```

If the repository is already cloned without submodules:

```bash
git submodule update --init --recursive
```

Verify the pinned TuyaOpen commit:

```bash
git submodule status
git -C embedded/TuyaOpen rev-parse HEAD
```

Expected TuyaOpen commit:

```text
82a58a112170e23ce76983e356c074e564aa84bd
```

If HTTPS access is unavailable, use SSH:

```bash
git clone --recurse-submodules \
  git@github.com:tuya/GD32_DeskBuddy.git
```

## 3. Set Up the Build Environment

From the repository root, enter the `embedded/` directory. Run the remaining commands here.

```bash
cd embedded
```

Linux, Windows 10/11 PowerShell, and Windows CMD are supported. macOS is not currently supported.

The first initialization downloads uv, Python, TuyaOpen Python dependencies, and build tools, so network access is required.

### 3.1 Windows PowerShell

Prerequisites:

- PowerShell 5.1 or later;
- Git;
- CMake;
- Ninja;
- GNU Arm Embedded Toolchain 10.3.1;
- Board programmer and USB-to-UART drivers required by the board.

From the `embedded/` directory, set the toolchain path:

```powershell
$env:GD32H77X_TOOLCHAIN = "C:\tools\gcc-arm-none-eabi-10.3-2021.10"
```

If PowerShell blocks local scripts, allow them for the current terminal session:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Initialize TuyaOpen by dot-sourcing the script so its environment remains in the current PowerShell session:

```powershell
. .\TuyaOpen\export.ps1
```

Verify `tos.py`:

```powershell
tos.py --help
```

The environment is session-local. After opening a new PowerShell window, run `. .\TuyaOpen\export.ps1` again.

### 3.2 Windows CMD

If you do not use PowerShell, you can initialize the environment directly from a CMD batch file. The script invokes the built-in Windows PowerShell internally; you do not need to open PowerShell manually.

From the `embedded/` directory, run:

```bat
TuyaOpen\export.bat
```

The batch file initializes the environment, opens a new activated CMD window, and changes to the TuyaOpen directory. In the new window, return to the `embedded/` directory first:

```bat
cd /d "C:\path\to\GD32_DeskBuddy\embedded"
```

Verify the CLI:

```bat
tos.py --help
```

The environment is local to that CMD window. For a later build, run `TuyaOpen\export.bat` again and return to the `embedded/` directory.

### 3.3 Linux

Install the base packages:

```bash
sudo apt update
sudo apt install -y \
  git build-essential cmake ninja-build make \
  python3 python3-venv libusb-1.0-0
```

Set the ARM toolchain:

```bash
export GD32H77X_TOOLCHAIN=/opt/gcc-arm-none-eabi-10.3-2021.10
```

Check the compiler:

```bash
"$GD32H77X_TOOLCHAIN/bin/arm-none-eabi-gcc" --version
```

Configure udev rules and user groups as required by the debug probe and UART tool. Common groups are `dialout` and `plugdev`; the board documentation is authoritative.

Initialize TuyaOpen from the `embedded/` directory:

```bash
source TuyaOpen/export.sh
```

Verify `tos.py`:

```bash
tos.py --help
```

After opening a new terminal, run `source TuyaOpen/export.sh` again.

### 3.4 Environment Notes

- `source TuyaOpen/export.sh`, `. .\TuyaOpen\export.ps1`, and `TuyaOpen\export.bat` initialize only the current terminal session.
- The platform preparation step during the first `tos.py build` installs the tools required by the selected board.
- When TuyaOpen is used as a submodule, `tos.py check` may fail because `.git` is a file rather than a directory. This does not affect normal `config choice` or `build`.

## 4. Build the H77EI Firmware

After environment initialization, Linux, Windows PowerShell, and Windows CMD use the same `tos.py` commands.

### 4.1 Select the H77EI Configuration

```bash
tos.py config choice -c GD32H77EI_DESK_BUDDY.config
```

This generates the ignored local file `app_default.config`.

### 4.2 Set the Product ID

The default product ID is stored in:

```text
config/GD32H77EI_DESK_BUDDY.config
```

To use your own product, set it before building:

```bash
tos.py config set 'CONFIG_TUYA_PRODUCT_ID="your-product-id"'
```

### 4.3 Build

```bash
tos.py build
```

On the first build, TuyaOpen reads `TuyaOpen/platform/platform_config.yaml` and automatically fetches the pinned GD32H77X platform:

```text
46ce131f81e422ba73928967aadd08dd28f56d7c
```

A successful build summary should contain:

```text
Platform  : GD32H77X
Chip      : GD32H77EIW
Board     : GD32H77EI_DESK_BUDDY
Project   : gd32_desk_buddy
Version   : 1.0.1
```

Build output directory:

```text
dist/gd32_desk_buddy_1.0.1/
```

Main artifacts:

| File | Purpose |
| --- | --- |
| `gd32_desk_buddy_QIO_1.0.1.bin` | Full QIO flash package |
| `gd32_desk_buddy_UG_1.0.1.bin` | OTA upgrade package |
| `debug/gd32_desk_buddy_1.0.1.app.hex` | Application and ECNVM debug image |
| `debug/gd32_desk_buddy_1.0.1.elf` | ELF image for debugging |
| `debug/gd32_desk_buddy_1.0.1.map` | Linker map |

### Clean

```bash
tos.py clean
```

## 5. Flash the Firmware

After a successful build, run from the `embedded/` directory:

```bash
tos.py flash
```

The board and platform configuration determine the flash backend, device port, probe selection, reset method, and any additional arguments. The application always uses `tos.py flash`.

If the board requires additional reset, preparation, or production steps, follow the board documentation:

- [H77EI board documentation](TuyaOpen/boards/GD32H77X/GD32H77EI_DESK_BUDDY/README.md)

## 6. Device Authorization

The recommended flow is to flash the firmware first, then write the license through the device CLI.

### 6.1 Runtime Authorization

After flashing and booting the device, open the debug console:

```bash
tos.py monitor
```

Enter:

```text
auth <UUID> <AUTHKEY>
```

Restart the device after successful authorization. Skip this step if the module was factory-programmed with a TuyaOpen license.

### 6.2 Compile-Time License

To embed the license in the firmware, configure it before building and flashing:

```bash
cp include/tuya_config_secrets.h.example \
  include/tuya_config_secrets.h
```

Fill in:

```c
#define TUYA_OPENSDK_UUID    "actual-uuid"
#define TUYA_OPENSDK_AUTHKEY "actual-authkey"
```

Then rebuild and flash:

```bash
tos.py build
tos.py flash
```

The `include/tuya_config_secrets.h` file is ignored and must not be committed.

## 7. Run and Verify

### 7.1 View Runtime Logs

From the `embedded/` directory:

```bash
tos.py monitor
```

`monitor` derives the serial port and log settings from the selected board configuration. If multiple serial ports are detected, specify one explicitly:

```bash
tos.py monitor -p <PORT>
```

Save the log:

```bash
tos.py monitor -l run.log
```

Refer to the H77EI board documentation for the debug UART, pins, and baud rate; these are not duplicated in the application guide.

### 7.2 Check Boot Logs

Expected checkpoints include:

- H77EI/GD32H77X platform startup;
- PSRAM initialization and memory pool information;
- LCD initialization, clear, and backlight startup;
- Touch, encoder, SC7A20, and RTC initialization;
- AT transport link establishment;
- Wi-Fi/network status;
- AI client or Tuya cloud connection status.

If the display works but the cloud connection does not, check the product ID, device license, Wi-Fi provisioning, and VW553 firmware version first.

### 7.3 Device UI

After boot, the device plays the startup animations and enters the application home page.

Main interactions:

- Rotate the encoder to navigate or adjust values;
- Short-press or long-press the encoder for page actions;
- Swipe the touchscreen to change pages;
- Press and hold to talk to the AI assistant;
- Use Settings for provisioning, volume, brightness, version, and OTA;
- Use the camera page for preview, capture, and AI image recognition.


### 7.4 First-Time Provisioning

Follow the on-screen provisioning instructions and use the Tuya Smart app to complete BLE or Wi-Fi provisioning. After provisioning, verify:

- The network icon in the status bar;
- Wi-Fi and MQTT logs over UART;
- AI service connection logs;
- Successful device binding in the cloud.

The product ID, TuyaOpen license, and device binding must all match.

## 8. Troubleshooting

### Empty submodule directory

```bash
git submodule update --init --recursive
```

### The GD32H77X platform cannot be fetched

Check Git, network access, and:

```text
TuyaOpen/platform/platform_config.yaml
```

The platform is cloned to:

```text
TuyaOpen/platform/GD32H77X/
```

### `arm-none-eabi-gcc` is missing

Set the toolchain before sourcing the environment:

```bash
export GD32H77X_TOOLCHAIN=/opt/gcc-arm-none-eabi-10.3-2021.10
```

### `tos.py flash` reports that the device is not responding

- Follow the board documentation for the flash backend, port, reset method, and probe connection;
- Check board power;
- Make sure no other programming or debugging process owns the device.

### No UART output

- Follow the board documentation for the debug UART, pins, and baud rate;
- Verify that the current user can access the serial device;
- Reset the board after flashing;
- Check TX/RX crossover.

### The device cannot connect to Tuya Cloud

- Check `CONFIG_TUYA_PRODUCT_ID`;
- Check UUID and AuthKey;
- Verify the VW553 firmware;
- Check the access point and Internet connectivity;
- Verify that the device is bound to the correct product.
