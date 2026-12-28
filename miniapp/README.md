# Desk Buddy 小程序面板

基于涂鸦 Ray 和 TypeScript，提供音量控制、AI 角色管理、音色选择和声音复刻。

## 本地开发

在本目录执行以下命令。已使用 Node.js 24 和 npm 12 验证构建。

```sh
npm ci
npm run start
```

使用涂鸦小程序开发者工具导入本目录。正式构建运行 `npm run build`，输出到 `dist/tuya`。

## 接入自己的产品

1. 在 `project.tuya.json` 中填写自己的小程序 `appid` 和产品 `projectId`（PID），并在涂鸦开发者平台配置面板与产品的关联。
2. 对照产品功能点检查 `src/devices/schema.ts`。默认音量为 DP 3（`volume_set`），取值 0–100。
3. 角色和语音功能依赖产品的 AI 服务与接口权限。使用已配网的设备验证，云端接口封装见 `src/api/`。

页面入口见 `src/routes.config.ts`，页面代码位于 `src/pages/`，多语言文案位于 `src/i18n/`。
