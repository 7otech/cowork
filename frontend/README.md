# 七橙科技官网

React + TypeScript + Vite 企业官网。

```bash
npm install
npm run dev
npm run build
npm run test:e2e
```

开发服务器端口为 5173，`/api` 转发至 `http://localhost:3000`。项目需求通过 `POST /api/project-requests` 保存到后端数据库，提交失败时保留表单内容。
