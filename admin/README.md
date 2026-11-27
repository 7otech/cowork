# 七橙科技管理后台

基于 Vue 3、Vite、TypeScript、vue-router、Axios 与 Element Plus 的项目需求管理应用。

## 本地开发

```bash
npm install
npm run dev
```

开发服务监听 `0.0.0.0:5174`，并将 `/api` 代理到 `http://localhost:3000`。请先启动后端服务。

```bash
npm run build    # 类型检查并生成 dist/
npm run preview  # 预览生产构建
```

## 功能

- 管理员登录、Bearer 令牌本地存储、路由守卫、会话过期与 401 自动退出
- 工作台真实统计和最近 5 条项目需求
- 需求关键词/状态筛选、分页、详情查看、状态及管理员备注编辑
- 桌面与移动端自适应布局，完整的加载、错误和空数据状态

## Docker

```bash
docker build -t qicheng-admin .
docker run --rm -p 8080:80 qicheng-admin
```

镜像使用多阶段构建，由 Nginx 提供 SPA 服务。容器内 `/api/` 请求转发至 `http://backend:3000`，因此运行时应保证后端容器以 `backend` 为服务名并与前端处于同一 Docker 网络。
