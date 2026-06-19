# 账清楚微信小程序

这是从当前 React/Vite 原型迁移出的原生微信小程序版本。

## 启动方式

1. 打开微信开发者工具。
2. 选择「导入项目」。
3. 项目目录选择本目录：`apps/miniprogram`。
4. AppID 可使用测试号或当前 `project.config.json` 中的 AppID。

页面入口为 `pages/index/index`，包含首页、导入教程、导入账单、分类确认、月度报告、我的六个视图。

## 后端接口

小程序默认请求：

```text
http://127.0.0.1:3030/api/v1
```

本地开发已关闭 `urlCheck`，用于连接本机 NestJS 服务。发布前需要把接口换成 HTTPS 域名，并在微信公众平台配置 request/uploadFile 合法域名。
