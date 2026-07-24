# DoH 快速切换（Edge / Chrome 扩展）

管理常用 DoH（安全 DNS）服务器：点击即复制模板地址并自动打开浏览器设置页（Edge：`edge://settings/privacy/security`，Chrome：`chrome://settings/security`），在「使用安全的 DNS」→「选择服务提供商」中粘贴完成切换。

> 说明：Chromium 扩展 API 不开放 DoH 设置，因此无法全自动切换，本扩展采用"复制 + 跳转设置页"的辅助方案。

## 工程结构

```
src/                  # 扩展本体（加载此目录）
├── manifest.json
├── popup/            # 弹窗界面
├── options/          # 服务器管理选项页
├── shared/servers.js # 预设列表与存储读取
└── icons/
scripts/gen_icons.py  # 生成占位图标
scripts/pack.sh       # 打包为 dist/doh-switcher-<版本>.zip
```

## 功能

- 内置阿里、腾讯、360、Cloudflare、Google、Quad9、AdGuard 等预设，可在选项页隐藏
- 选项页可添加/删除自定义服务器（校验 https URL）
- 记录并高亮上次选择（注意：非浏览器实际状态）
- 一键测试各服务器连通性与延迟

## 安装

1. 如缺少图标，运行 `python3 scripts/gen_icons.py`
2. 打开 `edge://extensions`（或 `chrome://extensions`），开启「开发人员模式」
3. 「加载解压缩的扩展」→ 选择 `src/` 目录

## 打包

运行 `./scripts/pack.sh`（Windows 用 `powershell -File scripts\pack.ps1`），生成 `dist/doh-switcher-<版本>.zip`（manifest 在 zip 根目录），可直接上传到 Edge 加载项 / Chrome Web Store 开发者后台。

## 使用

点击工具栏图标 → 点击目标服务器 → 设置页自动打开 → 在「使用安全的 DNS」的自定义提供商输入框粘贴（Ctrl+V）。
