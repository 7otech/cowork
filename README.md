# 七橙科技官网与项目需求管理系统

面向北京七橙科技有限公司的全栈网站，包含软件定制开发官网、项目需求 API、MySQL 数据库和 Vue 管理后台。

## 项目结构

```text
frontend/   React + TypeScript + Vite 企业官网
admin/      Vue 3 + Element Plus + Vite 管理后台
backend/    Rust + Axum + SQLx REST API
deploy/     统一 Nginx 反向代理配置
docker-compose.yml
.env.example
```

官网提交的项目需求通过 Rust API 写入 MySQL。管理后台提供真实统计、最近需求、关键词搜索、状态筛选、分页、需求详情、跟进状态和内部备注管理。

## Docker Compose 一键部署

### 1. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env`，替换所有数据库密码、管理后台密码和 JWT 密钥。这些值没有不安全的默认密码，未配置时 Compose 会拒绝启动。`MYSQL_PASSWORD` 请使用 URL 安全字符。

### 2. 构建并启动

```bash
docker compose up -d --build
```

镜像构建使用阿里云 Debian 软件源与 crates 源，npm 使用阿里巴巴 `registry.npmmirror.com`，加速国内依赖下载。

独立 `nginx` 服务作为统一反向代理：官网静态页面转发至 `frontend`，管理后台页面转发至 `admin`，两个入口的 `/api/*` 请求均直接转发至 `backend:3000`。`frontend` 和 `admin` 仅在 Compose 内网暴露端口，不直接发布到宿主机；外部访问地址保持不变。

### API 访问路径

- 官网使用相对路径 `fetch('/api/project-requests')` 提交需求。
- 管理后台 Axios 使用 `baseURL: '/api'` 调用登录、统计和需求管理接口。
- 浏览器请求 `http://localhost:8080/api/*` 或 `http://localhost:8081/api/*` 时，由统一 `nginx` 服务通过 Docker 内网服务名转发到 `http://backend:3000/api/*`。
- 前端静态资源与 API 共用站点入口，因此生产环境不需要跨域配置。Vite 本地开发服务器仍将 `/api` 直接代理到 `localhost:3000`。

启动后访问：

| 服务 | 地址 |
| --- | --- |
| 企业官网 | http://localhost:8080 |
| 管理后台 | http://localhost:8081 |
| API 健康检查 | http://localhost:3000/health |

管理账号由 `.env` 中的 `ADMIN_USERNAME` 和 `ADMIN_PASSWORD` 决定。

### 3. 运维命令

```bash
# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f backend
docker compose logs -f mysql

# 停止服务（保留数据库）
docker compose down

# 更新并重新构建
docker compose up -d --build

# 备份数据库（密码从环境变量读取，避免进入 shell 历史）
docker compose exec mysql sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > backup.sql
```

MySQL 数据通过 `./data/mysql:/var/lib/mysql` 持久化到项目目录，数据库文件已被 Git 忽略。`docker compose down` 不会删除该目录；请勿直接删除 `data/mysql`，并定期使用备份命令保存业务数据。

生产环境应在官网和管理后台前配置 HTTPS，限制管理后台访问来源，并定期备份数据库。MySQL 和 API 的宿主机端口仅绑定 `127.0.0.1`；公网入口只有官网与管理后台的 Nginx 服务。

## 本地开发

### 数据库与后端

```bash
cp .env.example .env
# 编辑 .env 后启动 MySQL
docker compose up -d mysql

cd backend
cp .env.example .env
# 将 .env 中密码改为与根目录一致
cargo run
```

后端监听 `http://localhost:3000`，启动时自动执行 `backend/migrations/` 中的数据库迁移。

### 官网

```bash
cd frontend
npm install
npm run dev
```

访问 `http://localhost:5173`，Vite 将 `/api` 代理到 Rust 后端。

```bash
npm run build
npm run test:e2e
```

浏览器测试使用本机 Chrome，并通过路由模拟 API。

### Docker 全链路测试

Compose 服务启动后，在根目录执行：

```bash
set -a && source .env && set +a
cd frontend
npm run test:docker
```

测试会真实创建一条带唯一名称的测试需求，验证未授权拦截、MySQL 持久化、管理后台登录、详情查看与状态更新。测试数据会保留在本地数据库中，便于核查。

### 管理后台

```bash
cd admin
npm install
npm run dev
npm run build
```

访问 `http://localhost:5174`，开发代理同样指向 `http://localhost:3000`。

## API

公开接口：

- `POST /api/project-requests`：创建项目需求
- `GET /health`：API 与数据库健康检查

管理接口（除登录外均需 `Authorization: Bearer <token>`）：

- `POST /api/admin/login`
- `GET /api/admin/stats`
- `GET /api/admin/project-requests/recent`
- `GET /api/admin/project-requests?page=1&page_size=10&status=&keyword=`
- `GET /api/admin/project-requests/{id}`
- `PATCH /api/admin/project-requests/{id}`

需求状态：`pending`（待跟进）、`contacted`（已联系）、`completed`（已完成）、`closed`（已关闭）。

## 上线前内容检查

- 补充真实公司联系方式、隐私政策和备案信息。
- 当前业务界面为解决方案示意，不应作为真实客户案例宣传。
- 修改默认端口、数据库密码、后台密码和 JWT 密钥。
- 配置正式域名、HTTPS、数据库备份和日志留存策略。
