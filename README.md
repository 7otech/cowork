# 七橙科技企业官网

北京七橙科技有限公司软件定制开发服务官网。使用 React、TypeScript 和 Vite 构建，包含完整响应式布局与浏览器交互测试。

## 本地启动

```bash
npm install
npm run dev
```

默认访问：`http://localhost:5173`

## 构建与预览

```bash
npm run build
npm run preview
```

生产文件生成在 `dist/`，可部署到静态网站托管服务。

## 浏览器测试

测试使用本机 Chrome，首次运行前请确保已安装 Google Chrome。

```bash
npm run test:e2e
```

覆盖桌面端与移动端导航、方案切换、FAQ、需求单生成和下载。测试截图保存在 `artifacts/`。

## 页面内容

- 七阶段交互式产品蓝图
- 六类软件定制开发服务
- 三组典型解决方案示意
- 七步合作流程与公司介绍
- 常见问题折叠面板
- 项目需求单生成、复制与本地下载

## 上线前配置

当前咨询表单仅在浏览器本地整理需求，不会上传或发送信息，也不会保存到服务器。如需在线收集商机，请将 `src/App.tsx` 中的 `generateBrief` 接入经过鉴权与校验的表单 API，并补充隐私政策、公司联系方式与备案信息。

页面中的业务界面均为方案示意，不代表真实客户案例。上线前可根据实际情况替换案例内容。

## 主要文件

- `src/App.tsx`：页面内容与交互
- `src/styles.css`：品牌样式与响应式布局
- `tests/website.spec.ts`：Playwright 浏览器测试
- `public/favicon.svg`：七瓣品牌图标
